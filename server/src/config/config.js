import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];
const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

// Validate PORT as a positive integer; default to 5000 if not provided.
const portStr = process.env.PORT || '5000';
const port = Number(portStr);
if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error(`Invalid PORT environment variable: "${portStr}". Must be an integer between 1 and 65535.`);
}

// Validate JWT_SECRET minimum length of 32 characters.
if (process.env.JWT_SECRET.length < 32) {
  throw new Error(`JWT_SECRET must be at least 32 characters long. Current length: ${process.env.JWT_SECRET.length}`);
}

export const config = {
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  clientUrl: process.env.CLIENT_URL,
  isProduction: process.env.NODE_ENV === 'production',
};

export default config;