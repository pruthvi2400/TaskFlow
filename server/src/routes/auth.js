import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config/config.js';
import {
  registerSchema,
  loginSchema,
  validate,
} from '../validators/auth.js';
import {
  hashPassword,
  comparePassword,
  createTokenPair,
  revokeRefreshToken,
  verifyRefreshToken,
  detectRefreshTokenReuse,
  hashRefreshToken,
} from '../services/authService.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { User } from '../models/User.js';

const authRouter = express.Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.nodeEnv === 'test' ? 1000 : 20,
  message: {
    success: false,
    error: {
      code: 429,
      message: 'Too many requests, please try again later',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const getTokenFromCookie = (req) => {
  return req.cookies?.refreshToken;
};

const REFRESH_COOKIE_PATH = '/api/v1/auth/refresh';

authRouter.post('/register', authRateLimit, validate(registerSchema), async (req, res) => {
  const { email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({
      success: false,
      error: {
        code: 409,
        message: 'Email already registered',
      },
    });
  }

  const hashedPassword = await hashPassword(password);
  const user = await User.create({ email, password: hashedPassword });

  const { accessToken, refreshToken, expiresAt } = await createTokenPair(
    user._id.toString(),
    req.get('User-Agent') || undefined,
    req.ip
  );

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: REFRESH_COOKIE_PATH,
  });

  return res.status(201).json({
    success: true,
    data: {
      user,
      accessToken,
      refreshTokenExpiresAt: expiresAt,
    },
  });
});

authRouter.post('/login', authRateLimit, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Invalid email or password',
      },
    });
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Invalid email or password',
      },
    });
  }

  const { accessToken, refreshToken, expiresAt } = await createTokenPair(
    user._id.toString(),
    req.get('User-Agent') || undefined,
    req.ip
  );

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: REFRESH_COOKIE_PATH,
  });

  return res.json({
    success: true,
    data: {
      user,
      accessToken,
      refreshTokenExpiresAt: expiresAt,
    },
  });
});

authRouter.post('/logout', authenticate, async (req, res) => {
  const refreshToken = getTokenFromCookie(req);
  if (refreshToken) {
    await revokeRefreshToken(req.user.userId, refreshToken);
  }

  res.clearCookie('refreshToken', {
    path: REFRESH_COOKIE_PATH,
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? 'strict' : 'lax',
  });

  return res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

authRouter.get('/me', authenticate, async (req, res) => {
  const user = await User.findById(req.user.userId).select('-password -refreshTokens');
  if (!user) {
    return res.status(404).json({
      success: false,
      error: {
        code: 404,
        message: 'User not found',
      },
    });
  }

  return res.json({
    success: true,
    data: { user },
  });
});

authRouter.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Refresh token required',
      },
    });
  }

  const tokenHash = hashRefreshToken(refreshToken);

  const user = await User.findOne({
    'refreshTokens.tokenHash': tokenHash,
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Invalid or expired refresh token',
      },
    });
  }

  // Reuse detection: if token was already revoked, revoke all tokens for this user
  const isReused = await detectRefreshTokenReuse(user._id.toString(), refreshToken);
  if (isReused) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Refresh token reuse detected. All sessions revoked.',
      },
    });
  }

  const verification = await verifyRefreshToken(user._id.toString(), refreshToken);
  if (!verification || verification.revoked) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Invalid or expired refresh token',
      },
    });
  }

  await revokeRefreshToken(user._id.toString(), refreshToken);

  const { accessToken: newAccessToken, refreshToken: newRefreshToken, expiresAt } =
    await createTokenPair(user._id.toString(), req.get('User-Agent') || undefined, req.ip);

  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: REFRESH_COOKIE_PATH,
  });

  return res.json({
    success: true,
    data: {
      accessToken: newAccessToken,
      refreshTokenExpiresAt: expiresAt,
    },
  });
});

export default authRouter;
