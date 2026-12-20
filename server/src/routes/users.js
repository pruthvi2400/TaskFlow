import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { User } from '../models/User.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

// List all users (excluding sensitive fields) - for member selection
router.get('/', async (_req, res) => {
  const users = await User.find().select('-password -refreshTokens').sort({ createdAt: -1 });
  return res.json({
    success: true,
    data: { users },
  });
});

export default router;
