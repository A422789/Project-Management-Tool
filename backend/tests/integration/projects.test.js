import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../server.js';
import { cleanupDatabase, TEST_PREFIX } from './cleanupHelper.js';
import dotenv from 'dotenv';

dotenv.config();

describe('Projects Integration Tests', () => {
  let ownerToken;
  let nonOwnerToken;
  let ownerId;
  let nonOwnerId;
  let testProjectId;

  const testOwner = {
    username: `${TEST_PREFIX}owner`,
    email: `${TEST_PREFIX}owner@example.com`,
    password: 'ownerpassword123'
  };

  const testNonOwner = {
    username: `${TEST_PREFIX}nonowner`,
    email: `${TEST_PREFIX}nonowner@example.com`,
    password: 'nonownerpassword123'
  };

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }
    await cleanupDatabase();

    // 1. Register and login owner
    const regOwner = await request(app).post('/auth/register').send(testOwner);
    ownerId = regOwner.body.user._id;

    const loginOwner = await request(app).post('/auth/login').send({
      email: testOwner.email,
      password: testOwner.password
    });
    ownerToken = loginOwner.body.accessToken;

    // 2. Register and login non-owner
    const regNonOwner = await request(app).post('/auth/register').send(testNonOwner);
    nonOwnerId = regNonOwner.body.user._id;

    const loginNonOwner = await request(app).post('/auth/login').send({
      email: testNonOwner.email,
      password: testNonOwner.password
    });
    nonOwnerToken = loginNonOwner.body.accessToken;
  });

  afterAll(async () => {
    await cleanupDatabase();
    await mongoose.connection.close();
  });

  describe('POST /projects', () => {
    test('should create a project successfully for logged-in owner', async () => {
      const response = await request(app)
        .post('/projects')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: `${TEST_PREFIX}project_1`,
          description: 'A test project'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(`${TEST_PREFIX}project_1`);
      expect(response.body.data.owner._id).toBe(ownerId);
      
      testProjectId = response.body.data._id; // Store for other tests
    });

    test('should deny project creation if not authenticated', async () => {
      const response = await request(app)
        .post('/projects')
        .send({
          title: 'Unauthorized Project'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /projects', () => {
    test('should fetch projects for the owner', async () => {
      const response = await request(app)
        .get('/projects')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /projects/:id', () => {
    test('should fetch project by ID for owner', async () => {
      const response = await request(app)
        .get(`/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(testProjectId);
    });

    test('should deny access to project details for non-owner/non-member', async () => {
      const response = await request(app)
        .get(`/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /projects/:id', () => {
    test('should update project successfully if owner', async () => {
      const response = await request(app)
        .put(`/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: `${TEST_PREFIX}project_1_updated`,
          description: 'Updated description'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(`${TEST_PREFIX}project_1_updated`);
    });

    test('should deny project update if not the owner', async () => {
      const response = await request(app)
        .put(`/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          title: 'Malicious Update'
        });

      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /projects/:id', () => {
    test('should deny project deletion if not the owner', async () => {
      const response = await request(app)
        .delete(`/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`);

      expect(response.status).toBe(403);
    });

    test('should delete project successfully if owner', async () => {
      const response = await request(app)
        .delete(`/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
