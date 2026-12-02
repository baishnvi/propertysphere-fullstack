import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler';

const maintenanceSchema = z.object({
  unitId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
});

export const listMaintenance = async (req: Request, res: Response) => {
  const { unitId, status, assigneeId } = req.query as any;
  const where: any = {};
  if (unitId) where.unitId = unitId;
  if (status) where.status = status;
  if (assigneeId) where.assigneeId = assigneeId;
  const items = await prisma.maintenanceRequest.findMany({ where, include: { unit: { include: { property: true } }, tenant: { select: { id: true, firstName: true, lastName: true } }, assignee: { select: { id: true, firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const createMaintenance = async (req: Request, res: Response) => {
  const data = maintenanceSchema.parse(req.body);
  const authReq = req as any;
  const mr = await prisma.maintenanceRequest.create({ data: { ...data, tenantId: authReq.user.id, status: 'OPEN' } });
  res.status(201).json(mr);
};

export const updateMaintenance = async (req: Request, res: Response) => {
  const data = z.object({
    status: z.enum(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
    assigneeId: z.string().uuid().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    cost: z.number().optional(),
    description: z.string().optional(),
  }).parse(req.body);
  const mr = await prisma.maintenanceRequest.update({ where: { id: req.params.id }, data });
  res.json(mr);
};