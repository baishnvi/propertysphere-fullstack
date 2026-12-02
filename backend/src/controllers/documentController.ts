import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';

const docSchema = z.object({
  type: z.enum(['LEASE', 'ID_PROOF', 'INCOME_PROOF', 'INSPECTION', 'OTHER']).default('OTHER'),
  filename: z.string().min(1),
  url: z.string().min(1),
  mimeType: z.string().optional(),
  size: z.number().int().optional(),
});

export const listDocuments = async (req: Request, res: Response) => {
  const { userId, type } = req.query as any;
  const where: any = {};
  if (userId) where.userId = userId;
  if (type) where.type = type;
  const items = await prisma.document.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const createDocument = async (req: Request, res: Response) => {
  const data = docSchema.parse(req.body);
  const authReq = req as any;
  const doc = await prisma.document.create({ data: { ...data, userId: authReq.user.id } });
  res.status(201).json(doc);
};

export const deleteDocument = async (req: Request, res: Response) => {
  await prisma.document.delete({ where: { id: req.params.id } });
  res.status(204).send();
};

// Notifications
export const listNotifications = async (req: Request, res: Response) => {
  const authReq = req as any;
  const items = await prisma.notification.findMany({ where: { userId: authReq.user.id }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const markNotificationRead = async (req: Request, res: Response) => {
  const n = await prisma.notification.update({ where: { id: req.params.id }, data: { read: true } });
  res.json(n);
};