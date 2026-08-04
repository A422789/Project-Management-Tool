import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../server.js';
import { cleanupDatabase, TEST_PREFIX } from './cleanupHelper.js';
import dotenv from 'dotenv';

dotenv.config();

describe('Auth Integration Tests', () => {
  const testUser = {
    username: `${TEST_PREFIX}user`,
    email: `${TEST_PREFIX}user@example.com`,
    password: 'securepassword123'
  };

  beforeAll(async () => {
    jest.setTimeout(30000);
    // If not connected, connect; if connecting, wait for connection to open
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    } else if (mongoose.connection.readyState === 2) {
      await new Promise((resolve) => mongoose.connection.once('open', resolve));
    }
    // Clean up first to ensure clean state
    await cleanupDatabase();
  });

  afterAll(async () => {
    // Final clean up and connection close
    await cleanupDatabase();
    await mongoose.connection.close();
  });

  describe('POST /auth/register', () => {
    test('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send(testUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.user.username).toBe(testUser.username);
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user._id).toBeDefined();
    });

    test('should reject duplicate email registration', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send(testUser);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /auth/login', () => {
    test('should login user with correct credentials and return cookies/tokens', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.accessToken).toBeDefined();
      
      // Verify refresh token is set in cookies
      expect(response.headers['set-cookie']).toBeDefined();
      const hasRefreshTokenCookie = response.headers['set-cookie'].some(cookie => cookie.includes('refreshToken='));
      expect(hasRefreshTokenCookie).toBe(true);
    });

    test('should reject login with wrong password', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /auth/users (Protected Route)', () => {
    test('should deny access if no token is provided', async () => {
      const response = await request(app)
        .get('/auth/users');

      expect(response.status).toBe(401);
    });

    test('should allow access and list users if valid token is provided', async () => {
      // First login to get a token
      const loginRes = await request(app)
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });
      const token = loginRes.body.accessToken;

      const response = await request(app)
        .get('/auth/users')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('POST /auth/refresh', () => {
    test('should refresh access token using a valid refresh token cookie', async () => {
      const loginRes = await request(app)
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });
      const cookies = loginRes.headers['set-cookie'];

      const response = await request(app)
        .post('/auth/refresh')
        .set('Cookie', cookies)
        .send();

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.accessToken).toBeDefined();
    });
  });

  describe('POST /auth/logout', () => {
    test('should blacklist the token and logout successfully', async () => {
      const loginRes = await request(app)
        .post('/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });
      const token = loginRes.body.accessToken;

      const response = await request(app)
        .post('/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .send();

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
