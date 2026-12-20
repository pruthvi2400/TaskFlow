import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { config } from '../config/config.js';
import { User } from '../models/User.js';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_DAYS = 7;

export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
};

export const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

export const generateAccessToken = (userId) => {
  return jwt.sign({ sub: userId, type: 'access' }, config.jwtSecret, {
    expiresIn: ACCESS_TOKEN_TTL,
    issuer: 'taskflow',
  });
};

export const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString('hex');
};

export const hashRefreshToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const createAccessToken = (userId) => {
  return generateAccessToken(userId);
};

const findRefreshTokenByHash = (user, tokenHash) => {
  return user.refreshTokens.find((rt) => rt.tokenHash === tokenHash);
};

export const createRefreshToken = async (userId, deviceInfo, ip) => {
  const plainToken = generateRefreshToken();
  const tokenHash = hashRefreshToken(plainToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  user.refreshTokens.push({ tokenHash, expiresAt, revoked: false });
  await user.save();

  return { plainToken, expiresAt };
};

export const verifyRefreshToken = async (userId, plainToken) => {
  const user = await User.findById(userId);
  if (!user) {
    return null;
  }

  const tokenHash = hashRefreshToken(plainToken);
  const existing = findRefreshTokenByHash(user, tokenHash);
  if (!existing) {
    return null;
  }

  if (existing.revoked) {
    return { revoked: true };
  }

  if (existing.expiresAt < new Date()) {
    return null;
  }

  return existing;
};

export const revokeRefreshToken = async (userId, plainToken) => {
  const tokenHash = hashRefreshToken(plainToken);
  const user = await User.findById(userId);
  if (!user) {
    return;
  }
  const token = findRefreshTokenByHash(user, tokenHash);
  if (token) {
    token.revoked = true;
    token.revokedAt = new Date();
    await user.save();
  }
};

export const revokeAllRefreshTokens = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    return;
  }
  user.refreshTokens.forEach((token) => {
    token.revoked = true;
    token.revokedAt = new Date();
  });
  await user.save();
};

export const detectRefreshTokenReuse = async (userId, plainToken) => {
  const tokenHash = hashRefreshToken(plainToken);
  const user = await User.findById(userId);
  if (!user) {
    return false;
  }
  const token = findRefreshTokenByHash(user, tokenHash);
  if (token && token.revoked) {
    await revokeAllRefreshTokens(userId);
    return true;
  }
  return false;
};

export const createTokenPair = async (userId, deviceInfo, ip) => {
  const accessToken = createAccessToken(userId);
  const { plainToken: refreshToken, expiresAt } = await createRefreshToken(
    userId,
    deviceInfo,
    ip
  );
  return { accessToken, refreshToken, expiresAt };
};

export const ACCESS_TOKEN_EXPIRY = ACCESS_TOKEN_TTL;
export const REFRESH_TOKEN_TTL = REFRESH_TOKEN_TTL_DAYS;
