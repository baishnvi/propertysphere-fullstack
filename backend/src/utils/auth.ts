import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
export const comparePassword = (p: string, h: string) => bcrypt.compare(p, h);

export interface JwtPayload {
  sub: string;
  role: string;
  type: 'access' | 'refresh';
}

export const signAccessToken = (userId: string, role: string) =>
  jwt.sign({ sub: userId, role, type: 'access' } as JwtPayload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

export const signRefreshToken = (userId: string, role: string) =>
  jwt.sign({ sub: userId, role, type: 'refresh' } as JwtPayload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
  });

export const verifyAccessToken = (t: string) =>
  jwt.verify(t, env.JWT_SECRET) as JwtPayload;

export const verifyRefreshToken = (t: string) =>
  jwt.verify(t, env.JWT_REFRESH_SECRET) as JwtPayload;