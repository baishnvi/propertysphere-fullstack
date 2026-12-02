import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { propertySchema } from '../validators/property';
import { HttpError } from '../middleware/errorHandler';

export const listProperties = async (req: Request, res: Response) => {
  const { city, type, ownerId, page = '1', limit = '20' } = req.query as any;
  const where: any = {};
  if (city) where.city = { contains: city, mode: 'insensitive' };
  if (type) where.type = type;
  if (ownerId) where.ownerId = ownerId;
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    prisma.property.findMany({ where, skip, take: Number(limit), include: { units: true }, orderBy: { createdAt: 'desc' } }),
    prisma.property.count({ where }),
  ]);
  res.json({ items, total, page: Number(page), limit: Number(limit) });
};

export const getProperty = async (req: Request, res: Response) => {
  const p = await prisma.property.findUnique({ where: { id: req.params.id }, include: { units: { include: { listings: true } } } });
  if (!p) throw new HttpError(404, 'Property not found');
  res.json(p);
};

export const createProperty = async (req: Request, res: Response) => {
  const data = propertySchema.parse(req.body);
  const authReq = req as any;
  const property = await prisma.property.create({ data: { ...data, ownerId: authReq.user.id } });
  res.status(201).json(property);
};

export const updateProperty = async (req: Request, res: Response) => {
  const data = propertySchema.partial().parse(req.body);
  const property = await prisma.property.update({ where: { id: req.params.id }, data });
  res.json(property);
};

export const deleteProperty = async (req: Request, res: Response) => {
  await prisma.property.delete({ where: { id: req.params.id } });
  res.status(204).send();
};