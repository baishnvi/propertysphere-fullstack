import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler';

const paymentSchema = z.object({
  leaseId: z.string().uuid().optional(),
  rentScheduleId: z.string().uuid().optional(),
  tenantId: z.string().uuid(),
  amount: z.number().positive(),
  type: z.enum(['RENT', 'DEPOSIT', 'MAINTENANCE', 'LATE_FEE']),
  method: z.string().optional(),
  reference: z.string().optional(),
});

export const listPayments = async (req: Request, res: Response) => {
  const { tenantId, leaseId, status } = req.query as any;
  const where: any = {};
  if (tenantId) where.tenantId = tenantId;
  if (leaseId) where.leaseId = leaseId;
  if (status) where.status = status;
  const items = await prisma.payment.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const createPayment = async (req: Request, res: Response) => {
  const data = paymentSchema.parse(req.body);
  const payment = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.create({ data: { ...data, status: 'PENDING' } });
    if (data.rentScheduleId) {
      await tx.rentSchedule.update({ where: { id: data.rentScheduleId }, data: { paid: true } });
      await tx.payment.update({ where: { id: p.id }, data: { status: 'PAID', paidAt: new Date() } });
    }
    return p;
  });
  res.status(201).json(payment);
};

export const updatePayment = async (req: Request, res: Response) => {
  const data = z.object({ status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'FAILED', 'REFUNDED']).optional(), reference: z.string().optional() }).parse(req.body);
  const payment = await prisma.payment.update({ where: { id: req.params.id }, data: { ...data, paidAt: data.status === 'PAID' ? new Date() : undefined } });
  res.json(payment);
};

// Deposit handling
export const createDeposit = async (req: Request, res: Response) => {
  const data = z.object({ leaseId: z.string().uuid(), amount: z.number().positive() }).parse(req.body);
  const deposit = await prisma.deposit.create({ data });
  res.status(201).json(deposit);
};

export const refundDeposit = async (req: Request, res: Response) => {
  const deposit = await prisma.deposit.findUnique({ where: { id: req.params.id } });
  if (!deposit) throw new HttpError(404, 'Deposit not found');
  if (deposit.refunded) throw new HttpError(400, 'Already refunded');
  const updated = await prisma.deposit.update({ where: { id: deposit.id }, data: { refunded: true, refundedAt: new Date(), held: false } });
  res.json(updated);
};