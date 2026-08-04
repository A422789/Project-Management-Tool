import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../server.js';
import { cleanupDatabase, TEST_PREFIX } from '../integration/cleanupHelper.js';
import Notification from '../../src/models/Notification.js';
import Project from '../../src/models/Project.js';
import Task from '../../src/models/Task.js';
import Comment from '../../src/models/Comment.js';
import dotenv from 'dotenv';

dotenv.config();

describe('End-to-End (E2E) Project Collaboration Flow', () => {
  let managerToken;
  let developerToken;
  let managerId;
  let developerId;
  let projectId;
  let taskId;
  let commentId;

  const managerUser = {
    username: `${TEST_PREFIX}e2e_manager`,
    email: `${TEST_PREFIX}e2e_manager@example.com`,
    password: 'managerpassword123'
  };

  const developerUser = {
    username: `${TEST_PREFIX}e2e_developer`,
    email: `${TEST_PREFIX}e2e_developer@example.com`,
    password: 'developerpassword123'
  };

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }
    await cleanupDatabase();
  });

  afterAll(async () => {
    await cleanupDatabase();
    await mongoose.connection.close();
  });

  test('should execute the entire collaboration journey successfully', async () => {
    // -------------------------------------------------------------------------
    // 1. User Registration & Login (Manager & Developer)
    // -------------------------------------------------------------------------
    const regManager = await request(app).post('/auth/register').send(managerUser);
    expect(regManager.status).toBe(201);
    managerId = regManager.body.user._id;

    const regDeveloper = await request(app).post('/auth/register').send(developerUser);
    expect(regDeveloper.status).toBe(201);
    developerId = regDeveloper.body.user._id;

    const loginManager = await request(app).post('/auth/login').send({
      email: managerUser.email,
      password: managerUser.password
    });
    expect(loginManager.status).toBe(200);
    managerToken = loginManager.body.accessToken;

    const loginDeveloper = await request(app).post('/auth/login').send({
      email: developerUser.email,
      password: developerUser.password
    });
    expect(loginDeveloper.status).toBe(200);
    developerToken = loginDeveloper.body.accessToken;

    // -------------------------------------------------------------------------
    // 2. Manager creates a Project, adding Developer as a member
    // -------------------------------------------------------------------------
    const projectRes = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: `${TEST_PREFIX}e2e_project_alpha`,
        description: 'Main project for E2E validation',
        members: [developerId]
      });
    expect(projectRes.status).toBe(201);
    const memberIds = projectRes.body.data.members.map(m => m._id.toString());
    expect(memberIds).toContain(developerId.toString());
    projectId = projectRes.body.data._id;

    // -------------------------------------------------------------------------
    // 3. Manager creates a Task in the project and assigns it to Developer
    // -------------------------------------------------------------------------
    const taskRes = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: `${TEST_PREFIX}e2e_task_feature_x`,
        description: 'Implement core E2E feature X',
        assignedTo: developerId
      });
    expect(taskRes.status).toBe(201);
    taskId = taskRes.body.data._id;

    // Assert: Check task assignment notification for developer
    const devNotifications = await Notification.find({ recipient: developerId, type: 'task_assigned' });
    expect(devNotifications.length).toBeGreaterThan(0);

    // -------------------------------------------------------------------------
    // 4. Developer fetches task list and updates the status of the task to 'in-progress' then 'done'
    // -------------------------------------------------------------------------
    const getTasksRes = await request(app)
      .get(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${developerToken}`);
    expect(getTasksRes.status).toBe(200);
    expect(getTasksRes.body.data.length).toBeGreaterThan(0);

    const updateStatusRes = await request(app)
      .patch(`/projects/${projectId}/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${developerToken}`)
      .send({ status: 'done' });
    expect(updateStatusRes.status).toBe(200);
    expect(updateStatusRes.body.data.status).toBe('done');

    // Assert: Check task status change notification for manager
    const managerNotifications = await Notification.find({ recipient: managerId, type: 'status_changed' });
    expect(managerNotifications.length).toBeGreaterThan(0);

    // -------------------------------------------------------------------------
    // 5. Developer posts a Comment on the task
    // -------------------------------------------------------------------------
    const commentRes = await request(app)
      .post(`/projects/${projectId}/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${developerToken}`)
      .send({ text: 'E2E Task is fully completed and ready for testing.' });
    expect(commentRes.status).toBe(201);
    commentId = commentRes.body.data._id;

    // -------------------------------------------------------------------------
    // 6. Manager views the task comments, approves it, and deletes the Project
    // -------------------------------------------------------------------------
    const getCommentsRes = await request(app)
      .get(`/projects/${projectId}/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(getCommentsRes.status).toBe(200);
    expect(getCommentsRes.body.data.some(c => c._id === commentId)).toBe(true);

    const deleteProjectRes = await request(app)
      .delete(`/projects/${projectId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(deleteProjectRes.status).toBe(200);

    // -------------------------------------------------------------------------
    // 7. Verify Cascade Deletes in Database
    // -------------------------------------------------------------------------
    const projectDb = await Project.findById(projectId);
    expect(projectDb).toBeNull();

    const taskDb = await Task.findById(taskId);
    expect(taskDb).toBeNull();

    const commentDb = await Comment.findById(commentId);
    expect(commentDb).toBeNull();
  });
});
