import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword, comparePassword } from '../../utils/hash';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { sendVerificationEmail } from '../../services/email.service';
import { SignupInput, LoginInput } from './auth.schema';

import { env } from '../../config/env';

const prisma = new PrismaClient();

export const signup = async (data: SignupInput) => {
  const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
  if (existingUser) {
    throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
  }

  const hashedPassword = await hashPassword(data.password);
  const verificationToken = uuidv4();

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      verificationToken,
      isVerified: env.USE_MOCK_SERVICES, // Auto-verify in mock mode
    },
    select: { id: true, name: true, email: true, role: true },
  });

  await sendVerificationEmail(data.email, verificationToken);

  return user;
};

export const verifyEmail = async (token: string) => {
  const user = await prisma.user.findFirst({ where: { verificationToken: token } });
  if (!user) {
    throw Object.assign(new Error('Invalid or expired verification token'), { statusCode: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true, verificationToken: null },
  });

  return { message: 'Email verified successfully' };
};

export const login = async (data: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  if (!user.isVerified) {
    throw Object.assign(new Error('Please verify your email before logging in'), { statusCode: 403 });
  }

  const isPasswordValid = await comparePassword(data.password, user.password);
  if (!isPasswordValid) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const tokenPayload = { userId: user.id, role: user.role };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Store hashed refresh token in DB
  const hashedRefresh = await hashPassword(refreshToken);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashedRefresh },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const refreshAccessToken = async (token: string) => {
  const payload = verifyRefreshToken(token);

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.refreshToken) {
    throw Object.assign(new Error('Invalid refresh token'), { statusCode: 401 });
  }

  const isValid = await comparePassword(token, user.refreshToken);
  if (!isValid) {
    throw Object.assign(new Error('Invalid refresh token'), { statusCode: 401 });
  }

  const tokenPayload = { userId: user.id, role: user.role };
  const newAccessToken = generateAccessToken(tokenPayload);
  const newRefreshToken = generateRefreshToken(tokenPayload);

  const hashedRefresh = await hashPassword(newRefreshToken);
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashedRefresh },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logout = async (userId: string) => {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });
};
