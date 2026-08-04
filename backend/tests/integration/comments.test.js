import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../server.js';
import { cleanupDatabase, TEST_PREFIX } from './cleanupHelper.js';
import dotenv from 'dotenv';

dotenv.config();

describe('Comments Integration Tests', () => {
  let ownerToken;
  let nonOwnerToken;
  let ownerId;
  let nonOwnerId;
  let testProjectId;
  let testTaskId;
  let testCommentId;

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
        description: 'Test Project for Comments',
        members: [nonOwnerId]
      });
    testProjectId = projRes.body.data._id;

    // 4. Create a task in the project
    const taskRes = await request(app)
      .post(`/projects/${testProjectId}/tasks`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: `${TEST_PREFIX}task_1`,
        description: 'Test Task for Comments'
      });
    testTaskId = taskRes.body.data._id;
  });

  afterAll(async () => {
    await cleanupDatabase();
    await mongoose.connection.close();
  });

  describe('POST /projects/:projectId/tasks/:taskId/comments', () => {
    test('should allow member to add a comment successfully', async () => {
      const response = await request(app)
        .post(`/projects/${testProjectId}/tasks/${testTaskId}/comments`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          text: `${TEST_PREFIX}comment_1`
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.text).toBe(`${TEST_PREFIX}comment_1`);
      expect(response.body.data.author._id).toBe(nonOwnerId);

      testCommentId = response.body.data._id;
    });

    test('should reject comment with empty text', async () => {
      const response = await request(app)
        .post(`/projects/${testProjectId}/tasks/${testTaskId}/comments`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          text: ''
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /projects/:projectId/tasks/:taskId/comments', () => {
    test('should fetch comments for the task', async () => {
      const response = await request(app)
        .get(`/projects/${testProjectId}/tasks/${testTaskId}/comments`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('PUT /projects/:projectId/tasks/:taskId/comments/:commentId', () => {
    test('should deny comment update to non-author (owner of project is not author)', async () => {
      const response = await request(app)
        .put(`/projects/${testProjectId}/tasks/${testTaskId}/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          text: 'Malicious comment update'
        });

      expect(response.status).toBe(403);
    });

    test('should allow author to update comment', async () => {
      const response = await request(app)
        .put(`/projects/${testProjectId}/tasks/${testTaskId}/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`)
        .send({
          text: `${TEST_PREFIX}comment_1_updated`
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.text).toBe(`${TEST_PREFIX}comment_1_updated`);
    });
  });

  describe('DELETE /projects/:projectId/tasks/:taskId/comments/:commentId', () => {
    test('should deny comment deletion to non-author', async () => {
      const response = await request(app)
        .delete(`/projects/${testProjectId}/tasks/${testTaskId}/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.status).toBe(403);
    });

    test('should allow author to delete comment', async () => {
      const response = await request(app)
        .delete(`/projects/${testProjectId}/tasks/${testTaskId}/comments/${testCommentId}`)
        .set('Authorization', `Bearer ${nonOwnerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
