import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler';

export const listUsers = async (req: Request, res: Response) => {
  const { role } = req.query as any;
  const where: any = {};
  if (role) where.role = role;
  const items = await prisma.user.findMany({ where, select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true, createdAt: true } });
  res.json({ items });
};

export const getUser = async (req: Request, res: Response) => {
  const u = await prisma.user.findUnique({ where: { id: req.params.id }, select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, isActive: true, createdAt: true } });
  if (!u) throw new HttpError(404, 'User not found');
  res.json(u);
};

export const updateUser = async (req: Request, res: Response) => {
  const data = z.object({ firstName: z.string().optional(), lastName: z.string().optional(), phone: z.string().optional(), role: z.enum(['ADMIN', 'OWNER', 'BROKER', 'TENANT', 'FACILITY_MANAGER']).optional(), isActive: z.boolean().optional() }).parse(req.body);
  const u = await prisma.user.update({ where: { id: req.params.id }, data, select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true } });
  res.json(u);
};

export const deleteUser = async (req: Request, res: Response) => {
  await prisma.user.update({ where: { id: req.params.id }, data: { isActive: false } });
  res.status(204).send();
};