import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler';

const leaseSchema = z.object({
  unitId: z.string().uuid(),
  tenantId: z.string().uuid(),
  applicationId: z.string().uuid().optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  rentAmount: z.number().positive(),
  depositAmount: z.number().min(0).default(0),
});

// Rental lifecycle engine: prevent overlapping active leases on a unit
async function assertNoOverlap(unitId: string, start: Date, end: Date, excludeId?: string) {
  const overlapping = await prisma.lease.findFirst({
    where: {
      unitId,
      status: { in: ['DRAFT', 'ACTIVE', 'RENEWED'] },
      id: excludeId ? { not: excludeId } : undefined,
      AND: [{ startDate: { lt: end } }, { endDate: { gt: start } }],
    },
  });
  if (overlapping) throw new HttpError(409, 'Unit already has an overlapping active lease');
}

function generateRentSchedule(leaseId: string, start: Date, end: Date, amount: number) {
  const items: { leaseId: string; dueDate: Date; amount: number }[] = [];
  const cur = new Date(start);
  while (cur < end) {
    items.push({ leaseId, dueDate: new Date(cur), amount });
    cur.setMonth(cur.getMonth() + 1);
  }
  return items;
}

export const listLeases = async (req: Request, res: Response) => {
  const { unitId, tenantId, status } = req.query as any;
  const where: any = {};
  if (unitId) where.unitId = unitId;
  if (tenantId) where.tenantId = tenantId;
  if (status) where.status = status;
  const items = await prisma.lease.findMany({ where, include: { unit: { include: { property: true } }, tenant: { select: { id: true, firstName: true, lastName: true, email: true } }, rentSchedules: true }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const getLease = async (req: Request, res: Response) => {
  const l = await prisma.lease.findUnique({ where: { id: req.params.id }, include: { unit: { include: { property: true } }, tenant: true, rentSchedules: true, payments: true, deposits: true } });
  if (!l) throw new HttpError(404, 'Lease not found');
  res.json(l);
};

export const createLease = async (req: Request, res: Response) => {
  const data = leaseSchema.parse(req.body);
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  if (end <= start) throw new HttpError(400, 'endDate must be after startDate');
  await assertNoOverlap(data.unitId, start, end);
  const lease = await prisma.$transaction(async (tx) => {
    const l = await tx.lease.create({
      data: { unitId: data.unitId, tenantId: data.tenantId, applicationId: data.applicationId, startDate: start, endDate: end, rentAmount: data.rentAmount, depositAmount: data.depositAmount, status: 'DRAFT' },
    });
    const schedules = generateRentSchedule(l.id, start, end, data.rentAmount);
    if (schedules.length) await tx.rentSchedule.createMany({ data: schedules });
    await tx.unit.update({ where: { id: data.unitId }, data: { status: 'RESERVED' } });
    return l;
  });
  res.status(201).json(lease);
};

export const activateLease = async (req: Request, res: Response) => {
  const lease = await prisma.lease.findUnique({ where: { id: req.params.id } });
  if (!lease) throw new HttpError(404, 'Lease not found');
  if (lease.status !== 'DRAFT') throw new HttpError(400, 'Only DRAFT leases can be activated');
  await assertNoOverlap(lease.unitId, lease.startDate, lease.endDate, lease.id);
  const updated = await prisma.$transaction(async (tx) => {
    const l = await tx.lease.update({ where: { id: lease.id }, data: { status: 'ACTIVE', signedAt: new Date() } });
    await tx.unit.update({ where: { id: lease.unitId }, data: { status: 'OCCUPIED' } });
    if (lease.applicationId) await tx.application.update({ where: { id: lease.applicationId }, data: { status: 'APPROVED' } });
    return l;
  });
  res.json(updated);
};

export const terminateLease = async (req: Request, res: Response) => {
  const lease = await prisma.lease.findUnique({ where: { id: req.params.id } });
  if (!lease) throw new HttpError(404, 'Lease not found');
  const updated = await prisma.$transaction(async (tx) => {
    const l = await tx.lease.update({ where: { id: lease.id }, data: { status: 'TERMINATED' } });
    await tx.unit.update({ where: { id: lease.unitId }, data: { status: 'AVAILABLE' } });
    return l;
  });
  res.json(updated);
};

export const renewLease = async (req: Request, res: Response) => {
  const data = z.object({ newEndDate: z.string().datetime(), newRent: z.number().positive().optional() }).parse(req.body);
  const lease = await prisma.lease.findUnique({ where: { id: req.params.id } });
  if (!lease) throw new HttpError(404, 'Lease not found');
  const newEnd = new Date(data.newEndDate);
  await assertNoOverlap(lease.unitId, lease.endDate, newEnd, lease.id);
  const renewed = await prisma.$transaction(async (tx) => {
    await tx.lease.update({ where: { id: lease.id }, data: { status: 'RENEWED' } });
    const l = await tx.lease.create({
      data: { unitId: lease.unitId, tenantId: lease.tenantId, startDate: lease.endDate, endDate: newEnd, rentAmount: data.newRent ?? lease.rentAmount, depositAmount: lease.depositAmount, status: 'ACTIVE', signedAt: new Date() },
    });
    const schedules = generateRentSchedule(l.id, lease.endDate, newEnd, data.newRent ?? lease.rentAmount);
    if (schedules.length) await tx.rentSchedule.createMany({ data: schedules });
    return l;
  });
  res.status(201).json(renewed);
};