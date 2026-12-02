import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123!', 10);
  const admin = await prisma.user.upsert({ where: { email: 'admin@propertysphere.com' }, update: {}, create: { email: 'admin@propertysphere.com', password, firstName: 'Admin', lastName: 'User', role: 'ADMIN' } });
  const owner = await prisma.user.upsert({ where: { email: 'owner@propertysphere.com' }, update: {}, create: { email: 'owner@propertysphere.com', password, firstName: 'Owner', lastName: 'Demo', role: 'OWNER' } });
  const broker = await prisma.user.upsert({ where: { email: 'broker@propertysphere.com' }, update: {}, create: { email: 'broker@propertysphere.com', password, firstName: 'Broker', lastName: 'Demo', role: 'BROKER' } });
  const tenant = await prisma.user.upsert({ where: { email: 'tenant@propertysphere.com' }, update: {}, create: { email: 'tenant@propertysphere.com', password, firstName: 'Tenant', lastName: 'Demo', role: 'TENANT' } });

  const property = await prisma.property.create({ data: { ownerId: owner.id, name: 'Sunrise Apartments', type: 'APARTMENT', address: '123 Main St', city: 'Bengaluru', state: 'KA', country: 'IN', postalCode: '560001', latitude: 12.9716, longitude: 77.5946, amenities: ['parking', 'gym'] } });
  const unit = await prisma.unit.create({ data: { propertyId: property.id, name: 'A-101', floor: 1, bedrooms: 2, bathrooms: 1, areaSqft: 900, rent: 25000, deposit: 50000, status: 'AVAILABLE' } });
  const listing = await prisma.listing.create({ data: { unitId: unit.id, brokerId: broker.id, title: '2BHK in Sunrise Apartments', price: 25000, status: 'ACTIVE' } });

  await prisma.inquiry.create({ data: { listingId: listing.id, tenantId: tenant.id, name: 'Tenant Demo', email: tenant.email, message: 'Interested', status: 'NEW' } });

  console.log('Seed complete');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());