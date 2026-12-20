import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';
import { errorHandler } from '../config/errorMiddleware.js';

export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: {
        code: 401,
        message: 'Authentication required',
      },
    });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, config.jwtSecret, {
      issuer: 'taskflow',
    });

    if (decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        error: {
          code: 401,
          message: 'Invalid token type',
        },
      });
    }

    req.user = { userId: decoded.sub };
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 401,
          message: 'Access token expired',
        },
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          code: 401,
          message: 'Invalid access token',
        },
      });
    }
    return errorHandler(error, req, res, next);
  }
};

export const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, config.jwtSecret, {
      issuer: 'taskflow',
    });
    req.user = { userId: decoded.sub };
  } catch (_error) {
    req.user = null;
  }
  next();
};
