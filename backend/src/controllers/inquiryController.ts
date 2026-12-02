import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { z } from 'zod';
import { HttpError } from '../middleware/errorHandler';

const inquirySchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  message: z.string().optional(),
});

export const listInquiries = async (req: Request, res: Response) => {
  const { listingId, status } = req.query as any;
  const where: any = {};
  if (listingId) where.listingId = listingId;
  if (status) where.status = status;
  const items = await prisma.inquiry.findMany({ where, include: { listing: true, visits: true }, orderBy: { createdAt: 'desc' } });
  res.json({ items });
};

export const createInquiry = async (req: Request, res: Response) => {
  const data = inquirySchema.parse(req.body);
  const authReq = req as any;
  const inquiry = await prisma.inquiry.create({
    data: { listingId: req.params.listingId, tenantId: authReq.user?.id, ...data, status: 'NEW' },
  });
  res.status(201).json(inquiry);
};

export const updateInquiry = async (req: Request, res: Response) => {
  const data = z.object({ status: z.enum(['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'CLOSED']).optional(), message: z.string().optional() }).parse(req.body);
  const inquiry = await prisma.inquiry.update({ where: { id: req.params.id }, data });
  res.json(inquiry);
};

export const scheduleVisit = async (req: Request, res: Response) => {
  const data = z.object({ scheduledAt: z.string().datetime(), notes: z.string().optional() }).parse(req.body);
  const inquiry = await prisma.inquiry.findUnique({ where: { id: req.params.id } });
  if (!inquiry) throw new HttpError(404, 'Inquiry not found');
  const visit = await prisma.siteVisit.create({
    data: { inquiryId: inquiry.id, listingId: inquiry.listingId, scheduledAt: new Date(data.scheduledAt), notes: data.notes },
  });
  await prisma.inquiry.update({ where: { id: inquiry.id }, data: { status: 'VISIT_SCHEDULED' } });
  res.status(201).json(visit);
};