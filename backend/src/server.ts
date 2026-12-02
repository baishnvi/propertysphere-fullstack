import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const port = Number(env.PORT);
const server = app.listen(port, () => console.log(`Backend listening on ${port}`));

process.on('SIGTERM', async () => { await prisma.$disconnect(); server.close(); });
process.on('SIGINT', async () => { await prisma.$disconnect(); server.close(); });

export default app;