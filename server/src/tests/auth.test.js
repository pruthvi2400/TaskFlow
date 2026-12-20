import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { config } from '../config/config.js';
import { connectDB, disconnectDB } from '../config/db.js';
import app from '../app.js';
import { User } from '../models/User.js';
import supertest from 'supertest';

let mongoServer;
let agent;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  config.mongoUri = uri;
  await connectDB();
  agent = supertest(app);
});

afterAll(async () => {
  await disconnectDB();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await User.deleteMany({});
});

const registerUser = (overrides = {}) =>
  agent.post('/api/v1/auth/register').send({
    email: 'test@example.com',
    password: 'SecurePass123',
    ...overrides,
  });

const loginUser = (overrides = {}) =>
  agent.post('/api/v1/auth/login').send({
    email: 'test@example.com',
    password: 'SecurePass123',
    ...overrides,
  });

describe('Auth - Registration', () => {
  it('should register a new user successfully', async () => {
    const res = await registerUser();
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshTokenExpiresAt).toBeDefined();
  });

  it('should reject duplicate email registration', async () => {
    await registerUser();
    const res = await registerUser();
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(409);
  });

  it('should reject invalid email', async () => {
    const res = await registerUser({ email: 'not-an-email' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(400);
  });

  it('should reject short password', async () => {
    const res = await registerUser({ password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(400);
  });
});

describe('Auth - Login', () => {
  beforeEach(async () => {
    await registerUser();
  });

  it('should login with valid credentials', async () => {
    const res = await loginUser();
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
    const refreshCookie = res.headers['set-cookie'].find((c) =>
      c.startsWith('refreshToken=')
    );
    expect(refreshCookie).toBeDefined();
    expect(refreshCookie).toContain('HttpOnly');
  });

  it('should reject wrong password', async () => {
    const res = await loginUser({ password: 'WrongPass123' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(401);
  });

  it('should reject unknown email', async () => {
    const res = await loginUser({ email: 'unknown@example.com' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(401);
  });
});

describe('Auth - Protected Routes', () => {
  let accessToken;

  beforeEach(async () => {
    await registerUser();
    const res = await loginUser();
    accessToken = res.body.data.accessToken;
  });

  it('should get current user with valid access token', async () => {
    const res = await agent
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('should reject missing access token', async () => {
    const res = await agent.get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(401);
  });

  it('should reject invalid access token', async () => {
    const res = await agent
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(401);
  });
});

describe('Auth - Logout', () => {
  let accessToken;
  let refreshTokenCookie;

  beforeEach(async () => {
    await registerUser();
    const res = await loginUser();
    accessToken = res.body.data.accessToken;
    refreshTokenCookie = res.headers['set-cookie'].find((c) =>
      c.startsWith('refreshToken=')
    );
  });

  it('should logout and clear refresh token cookie', async () => {
    const res = await agent
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('Cookie', refreshTokenCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const clearedCookie = res.headers['set-cookie'].find((c) =>
      c.startsWith('refreshToken=')
    );
    expect(clearedCookie).toBeDefined();
    expect(clearedCookie).toContain('Expires=Thu, 01 Jan 1970');
  });

  it('should reject logout without authentication', async () => {
    const res = await agent.post('/api/v1/auth/logout');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

describe('Auth - Refresh Token Rotation', () => {
  let accessToken;
  let refreshTokenCookie;

  beforeEach(async () => {
    await registerUser();
    const res = await loginUser();
    accessToken = res.body.data.accessToken;
    refreshTokenCookie = res.headers['set-cookie'].find((c) =>
      c.startsWith('refreshToken=')
    );
  });

  it('should rotate refresh token and return new access token', async () => {
    const res = await agent
      .post('/api/v1/auth/refresh')
      .set('Cookie', refreshTokenCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    const newCookie = res.headers['set-cookie'].find((c) =>
      c.startsWith('refreshToken=')
    );
    expect(newCookie).toBeDefined();
    expect(newCookie).not.toBe(refreshTokenCookie);
  });

  it('should reject refresh without cookie', async () => {
    const res = await agent.post('/api/v1/auth/refresh');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(401);
  });
});
