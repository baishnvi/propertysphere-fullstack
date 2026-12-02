import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { listingSchema } from '../validators/property';
import { HttpError } from '../middleware/errorHandler';

export const listListings = async (req: Request, res: Response) => {
  const { status, minPrice, maxPrice, city, page = '1', limit = '20' } = req.query as any;
  const where: any = {};
  if (status) where.status = status;
  if (minPrice || maxPrice) where.price = { gte: minPrice ? Number(minPrice) : undefined, lte: maxPrice ? Number(maxPrice) : undefined };
  if (city) where.unit = { property: { city: { contains: city, mode: 'insensitive' } } };
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    prisma.listing.findMany({ where, skip, take: Number(limit), include: { unit: { include: { property: true } }, broker: { select: { id: true, firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.listing.count({ where }),
  ]);
  res.json({ items, total, page: Number(page), limit: Number(limit) });
};

export const getListing = async (req: Request, res: Response) => {
  const l = await prisma.listing.findUnique({ where: { id: req.params.id }, include: { unit: { include: { property: true } }, inquiries: true, applications: true } });
  if (!l) throw new HttpError(404, 'Listing not found');
  res.json(l);
};

export const createListing = async (req: Request, res: Response) => {
  const data = listingSchema.parse(req.body);
  const authReq = req as any;
  const listing = await prisma.listing.create({
    data: {
      unitId: req.params.unitId,
      brokerId: authReq.user?.id,
      title: data.title,
      description: data.description,
      price: data.price,
      status: (data.status as any) || 'DRAFT',
      availableFrom: data.availableFrom ? new Date(data.availableFrom) : null,
    },
  });
  res.status(201).json(listing);
};

export const updateListing = async (req: Request, res: Response) => {
  const data = listingSchema.partial().parse(req.body);
  const listing = await prisma.listing.update({ where: { id: req.params.id }, data: { ...data, availableFrom: data.availableFrom ? new Date(data.availableFrom) : undefined } as any });
  res.json(listing);
};

export const deleteListing = async (req: Request, res: Response) => {
  await prisma.listing.delete({ where: { id: req.params.id } });
  res.status(204).send();
};