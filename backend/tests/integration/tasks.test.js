import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../server.js';
import { cleanupDatabase, TEST_PREFIX } from './cleanupHelper.js';
import dotenv from 'dotenv';

dotenv.config();

describe('Tasks Integration Tests', () => {
  let ownerToken;
  let nonOwnerToken;
  let ownerId;
  let nonOwnerId;
  let testProjectId;
  let testTaskId;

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

    // 2. Register and login non-owner/member
    const regNonOwner = await request(app).post('/auth/register').send(testNonOwner);
    nonOwnerId = regNonOwner.body.user._id;
    const loginNonOwner = await request(app).post('/auth/login').send({
      email: testNonOwner.email,
      password: testNonOwner.password
    });
    nonOwnerToken = loginNonOwner.body.accessToken;

    // 3. Create a project with owner, including nonOwner as a member
    const projRes = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: `${TEST_PREFIX}project`,
        description: 'Test Project for Tasks',
        members: [nonOwnerId]
      });
    testProjectId = projRes.body.data._id;
  });

  afterAll(async () => {
    await cleanupDatabase();
    await mongoose.connection.close();
  });

  describe('POST /projects/:projectId/tasks', () => {
    test('should allow owner to create a task successfully', async () => {
      const response = await request(app)
        .post(`/projects/${testProjectId}/tasks`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: `${TEST_PREFIX}task_1`,
          description: 'A test task',
          assignedTo: nonOwnerId
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(`${TEST_PREFIX}task_1`);
      
      testTaskId = response.body.data._id;
    });

    test('should deny task creation to non-owner (member)', async () => {
      const response = await request(app)
        .post(`/projects/${testProjectId}/tasks`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          title: 'Unauthorized Task'
        });

      expect(response.status).toBe(403);
    });
  });

  describe('GET /projects/:projectId/tasks', () => {
    test('should get tasks list for project member', async () => {
      const response = await request(app)
        .get(`/projects/${testProjectId}/tasks`)
        .set('Authorization', `Bearer ${nonOwnerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('GET /projects/:projectId/tasks/:taskId', () => {
    test('should allow member to get single task details', async () => {
      const response = await request(app)
        .get(`/projects/${testProjectId}/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(testTaskId);
    });
  });

  describe('PUT /projects/:projectId/tasks/:taskId', () => {
    test('should deny task updates to non-owner (member)', async () => {
      const response = await request(app)
        .put(`/projects/${testProjectId}/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          title: 'Malicious title update'
        });

      expect(response.status).toBe(403);
    });

    test('should allow owner to update task', async () => {
      const response = await request(app)
        .put(`/projects/${testProjectId}/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: `${TEST_PREFIX}task_1_updated`,
          description: 'Updated description'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(`${TEST_PREFIX}task_1_updated`);
    });
  });

  describe('PATCH /projects/:projectId/tasks/:taskId/status', () => {
    test('should allow member to update task status', async () => {
      const response = await request(app)
        .patch(`/projects/${testProjectId}/tasks/${testTaskId}/status`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          status: 'in-progress'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('in-progress');
    });
  });

  describe('DELETE /projects/:projectId/tasks/:taskId', () => {
    test('should deny task deletion to non-owner', async () => {
      const response = await request(app)
        .delete(`/projects/${testProjectId}/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`);

      expect(response.status).toBe(403);
    });

    test('should allow owner to delete task', async () => {
      const response = await request(app)
        .delete(`/projects/${testProjectId}/tasks/${testTaskId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
