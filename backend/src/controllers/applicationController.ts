import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler';

const applicationSchema = z.object({
  income: z.number().optional(),
  employer: z.string().optional(),
  notes: z.string().optional(),
});

export const listApplications = async (req: Request, res: Response) => {
  const { listingId, tenantId, status } = req.query as any;
  const where: any = {};
  if (listingId) where.listingId = listingId;
  if (tenantId) where.tenantId = tenantId;
  if (status) where.status = status;
  const items = await prisma.application.findMany({ where, include: { listing: { include: { unit: { include: { property: true } } } }, tenant: { select: { id: true, firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const createApplication = async (req: Request, res: Response) => {
  const data = applicationSchema.parse(req.body);
  const authReq = req as any;
  const listing = await prisma.listing.findUnique({ where: { id: req.params.listingId } });
  if (!listing) throw new HttpError(404, 'Listing not found');
  const app = await prisma.application.create({
    data: { listingId: req.params.listingId, tenantId: authReq.user.id, ...data, status: 'SUBMITTED' },
  });
  res.status(201).json(app);
};

export const updateApplication = async (req: Request, res: Response) => {
  const data = z.object({ status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'WITHDRAWN']).optional(), notes: z.string().optional() }).parse(req.body);
  const app = await prisma.application.update({ where: { id: req.params.id }, data });
  res.json(app);
};