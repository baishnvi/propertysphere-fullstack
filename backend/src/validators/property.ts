import { z } from 'zod';

export const propertySchema = z.object({
  name: z.string().min(1),
  type: z.enum(['APARTMENT', 'HOUSE', 'COMMERCIAL', 'LAND']),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  country: z.string().default('IN'),
  postalCode: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  description: z.string().optional(),
  amenities: z.array(z.string()).optional(),
});

export const unitSchema = z.object({
  name: z.string().min(1),
  floor: z.number().int().optional(),
  bedrooms: z.number().int().min(0).default(0),
  bathrooms: z.number().int().min(0).default(0),
  areaSqft: z.number().positive().optional(),
  rent: z.number().positive(),
  deposit: z.number().min(0).default(0),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'RESERVED']).optional(),
});

export const listingSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED']).optional(),
  availableFrom: z.string().datetime().optional(),
});