import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { hashPassword, comparePassword, signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/auth';
import { registerSchema, loginSchema, refreshSchema } from '../validators/auth';
import { HttpError } from '../middleware/errorHandler';

export const register = async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new HttpError(409, 'Email already registered');
  const password = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      role: (data.role as any) || 'TENANT',
    },
  });
  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id, user.role);
  await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });
  res.status(201).json({
    user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    accessToken,
    refreshToken,
  });
};

export const login = async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) throw new HttpError(401, 'Invalid credentials');
  const ok = await comparePassword(data.password, user.password);
  if (!ok) throw new HttpError(401, 'Invalid credentials');
  if (!user.isActive) throw new HttpError(403, 'Account disabled');
  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id, user.role);
  await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });
  res.json({
    user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    accessToken,
    refreshToken,
  });
};

export const refresh = async (req: Request, res: Response) => {
  const data = refreshSchema.parse(req.body);
  const payload = verifyRefreshToken(data.refreshToken);
  if (payload.type !== 'refresh') throw new HttpError(401, 'Invalid token type');
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || user.refreshToken !== data.refreshToken) throw new HttpError(401, 'Invalid refresh token');
  const accessToken = signAccessToken(user.id, user.role);
  const refreshToken = signRefreshToken(user.id, user.role);
  await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });
  res.json({ accessToken, refreshToken });
};

export const logout = async (req: Request, res: Response) => {
  const authReq = req as any;
  if (authReq.user?.id) {
    await prisma.user.update({ where: { id: authReq.user.id }, data: { refreshToken: null } }).catch(() => {});
  }
  res.json({ ok: true });
};

export const me = async (req: Request, res: Response) => {
  const authReq = req as any;
  const user = await prisma.user.findUnique({
    where: { id: authReq.user.id },
    select: { id: true, email: true, firstName: true, lastName: true, phone: true, role: true, createdAt: true },
  });
  res.json(user);
};