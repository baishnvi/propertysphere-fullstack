import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { unitSchema } from '../validators/property';
import { HttpError } from '../middleware/errorHandler';

export const listUnits = async (req: Request, res: Response) => {
  const { propertyId, status } = req.query as any;
  const where: any = {};
  if (propertyId) where.propertyId = propertyId;
  if (status) where.status = status;
  const items = await prisma.unit.findMany({ where, include: { property: true }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const getUnit = async (req: Request, res: Response) => {
  const u = await prisma.unit.findUnique({ where: { id: req.params.id }, include: { property: true, leases: true, maintenance: true } });
  if (!u) throw new HttpError(404, 'Unit not found');
  res.json(u);
};

export const createUnit = async (req: Request, res: Response) => {
  const data = unitSchema.parse(req.body);
  const unit = await prisma.unit.create({ data: { ...data, propertyId: req.params.propertyId } });
  res.status(201).json(unit);
};

export const updateUnit = async (req: Request, res: Response) => {
  const data = unitSchema.partial().parse(req.body);
  const unit = await prisma.unit.update({ where: { id: req.params.id }, data });
  res.json(unit);
};

export const deleteUnit = async (req: Request, res: Response) => {
  await prisma.unit.delete({ where: { id: req.params.id } });
  res.status(204).send();
};