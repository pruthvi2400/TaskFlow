import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { config } from '../config/config.js';
import { connectDB, disconnectDB } from '../config/db.js';
import app from '../app.js';
import { User } from '../models/User.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import supertest from 'supertest';

let mongoServer;
let agent;

const signupAndLogin = async (email = 'user1@example.com', password = 'SecurePass123') => {
  await agent.post('/api/v1/auth/register').send({ email, password });
  const res = await agent.post('/api/v1/auth/login').send({ email, password });
  return res.body.data.accessToken;
};

const authHeader = (token) => `Bearer ${token}`;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  config.mongoUri = mongoServer.getUri();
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
  await Project.deleteMany({});
  await Task.deleteMany({});
});

describe('Projects - CRUD', () => {
  let ownerToken;
  let memberToken;
  let ownerId;
  let memberId;

  beforeEach(async () => {
    ownerToken = await signupAndLogin('owner@example.com', 'SecurePass123');
    memberToken = await signupAndLogin('member@example.com', 'SecurePass123');

    const ownerRes = await agent.get('/api/v1/auth/me').set('Authorization', authHeader(ownerToken));
    ownerId = ownerRes.body.data.user.id;

    const memberRes = await agent.get('/api/v1/auth/me').set('Authorization', authHeader(memberToken));
    memberId = memberRes.body.data.user.id;
  });

  it('should create a project', async () => {
    const res = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'TaskFlow Project', description: 'A test project' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.name).toBe('TaskFlow Project');
    expect(res.body.data.project.owner).toBe(ownerId);
    expect(res.body.data.project.members).toHaveLength(1);
  });

  it('should reject project creation without authentication', async () => {
    const res = await agent.post('/api/v1/projects').send({ name: 'No Auth' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject project creation with missing name', async () => {
    const res = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe(400);
  });

  it('should list user projects', async () => {
    await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project A' });
    await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project B' });

    const res = await agent
      .get('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.projects).toHaveLength(2);
  });

  it('should get project details as owner', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Test Project' });
    const projectId = createRes.body.data.project.id;

    const res = await agent
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.name).toBe('Test Project');
  });

  it('should reject accessing project as non-member', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Private Project' });
    const projectId = createRes.body.data.project.id;

    const res = await agent
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(memberToken));

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should reject accessing non-existent project', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await agent
      .get(`/api/v1/projects/${fakeId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should update project as owner', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Original Name' });
    const projectId = createRes.body.data.project.id;

    const res = await agent
      .put(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Updated Name', description: 'Updated desc' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.name).toBe('Updated Name');
    expect(res.body.data.project.description).toBe('Updated desc');
  });

  it('should reject updating project as non-owner', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project' });
    const projectId = createRes.body.data.project.id;

    // Add member as a member first
    await agent
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', authHeader(ownerToken))
      .send({ userId: memberId });

    const res = await agent
      .put(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(memberToken))
      .send({ name: 'Hacked Name' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should delete project as owner', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'To Delete' });
    const projectId = createRes.body.data.project.id;

    const res = await agent
      .delete(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify it's gone
    const getRes = await agent
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(ownerToken));
    expect(getRes.status).toBe(404);
  });

  it('should reject deleting project as non-owner', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project' });
    const projectId = createRes.body.data.project.id;

    await agent
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', authHeader(ownerToken))
      .send({ userId: memberId });

    const res = await agent
      .delete(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(memberToken));

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should add a member to project', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project' });
    const projectId = createRes.body.data.project.id;

    const res = await agent
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', authHeader(ownerToken))
      .send({ userId: memberId });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.members).toHaveLength(2);
  });

  it('should reject adding non-existent user as member', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project' });
    const projectId = createRes.body.data.project.id;

    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await agent
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', authHeader(ownerToken))
      .send({ userId: fakeId });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should remove a member from project', async () => {
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Project' });
    const projectId = createRes.body.data.project.id;

    await agent
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', authHeader(ownerToken))
      .send({ userId: memberId });

    const res = await agent
      .delete(`/api/v1/projects/${projectId}/members/${memberId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.members).toHaveLength(1);
  });
});

describe('Tasks - CRUD', () => {
  let ownerToken;
  let memberToken;
  let ownerId;
  let memberId;
  let projectId;

  beforeEach(async () => {
    ownerToken = await signupAndLogin('owner@example.com', 'SecurePass123');
    memberToken = await signupAndLogin('member@example.com', 'SecurePass123');

    const ownerRes = await agent.get('/api/v1/auth/me').set('Authorization', authHeader(ownerToken));
    ownerId = ownerRes.body.data.user.id;

    const memberRes = await agent.get('/api/v1/auth/me').set('Authorization', authHeader(memberToken));
    memberId = memberRes.body.data.user.id;

    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Task Project' });
    projectId = createRes.body.data.project.id;

    // Add member to project
    await agent
      .post(`/api/v1/projects/${projectId}/members`)
      .set('Authorization', authHeader(ownerToken))
      .send({ userId: memberId });
  });

  it('should create a task', async () => {
    const res = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Task 1', description: 'First task' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task.title).toBe('Task 1');
    expect(res.body.data.task.status).toBe('Todo');
    expect(res.body.data.task.priority).toBe('Medium');
  });

  it('should reject creating task as non-member', async () => {
    const nonMemberToken = await signupAndLogin('outsider@example.com', 'SecurePass123');
    const res = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(nonMemberToken))
      .send({ title: 'Hack Task' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should list project tasks', async () => {
    await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Task A' });
    await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Task B' });

    const res = await agent
      .get(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks).toHaveLength(2);
  });

  it('should get task details', async () => {
    const createRes = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Detail Task' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .get(`/api/v1/projects/${projectId}/tasks/${taskId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task.title).toBe('Detail Task');
  });

  it('should reject accessing task from another project', async () => {
    const otherProject = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Other Project' });
    const otherProjectId = otherProject.body.data.project.id;

    const createRes = await agent
      .post(`/api/v1/projects/${otherProjectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Other Task' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .get(`/api/v1/projects/${projectId}/tasks/${taskId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should update task status and priority', async () => {
    const createRes = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Update Task', status: 'Todo', priority: 'Low' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .put(`/api/v1/projects/${projectId}/tasks/${taskId}`)
      .set('Authorization', authHeader(ownerToken))
      .send({ status: 'In Progress', priority: 'High' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task.status).toBe('In Progress');
    expect(res.body.data.task.priority).toBe('High');
  });

  it('should assign task to project member', async () => {
    const createRes = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Assign Task' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .post(`/api/v1/projects/${projectId}/tasks/${taskId}/assign`)
      .set('Authorization', authHeader(ownerToken))
      .send({ assigneeId: memberId });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task.assignedTo).toBe(memberId);
  });

  it('should reject assigning task to non-member', async () => {
    const nonMemberToken = await signupAndLogin('outsider@example.com', 'SecurePass123');
    const nonMemberRes = await agent
      .get('/api/v1/auth/me')
      .set('Authorization', authHeader(nonMemberToken));
    const nonMemberId = nonMemberRes.body.data.user.id;

    const createRes = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Assign Task' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .post(`/api/v1/projects/${projectId}/tasks/${taskId}/assign`)
      .set('Authorization', authHeader(ownerToken))
      .send({ assigneeId: nonMemberId });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should delete task as project owner', async () => {
    const createRes = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Delete Task' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .delete(`/api/v1/projects/${projectId}/tasks/${taskId}`)
      .set('Authorization', authHeader(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject deleting task as non-owner', async () => {
    const createRes = await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Delete Task' });
    const taskId = createRes.body.data.task.id;

    const res = await agent
      .delete(`/api/v1/projects/${projectId}/tasks/${taskId}`)
      .set('Authorization', authHeader(memberToken));

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });
});

describe('Activity Logging', () => {
  let ownerToken;
  let projectId;

  beforeEach(async () => {
    ownerToken = await signupAndLogin('owner@example.com', 'SecurePass123');
    const createRes = await agent
      .post('/api/v1/projects')
      .set('Authorization', authHeader(ownerToken))
      .send({ name: 'Activity Project' });
    projectId = createRes.body.data.project.id;
  });

  it('should log project creation', async () => {
    const { ActivityLog } = await import('../models/ActivityLog.js');
    const logs = await ActivityLog.find({ project: projectId, action: 'project.created' });
    expect(logs).toHaveLength(1);
    expect(logs[0].details.name).toBe('Activity Project');
  });

  it('should log task creation', async () => {
    const { ActivityLog } = await import('../models/ActivityLog.js');
    await agent
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(ownerToken))
      .send({ title: 'Logged Task' });

    const task = await (await import('../models/Task.js')).default.findOne({ title: 'Logged Task' });
    const logs = await ActivityLog.find({ project: projectId, task: task.id, action: 'task.created' });
    expect(logs).toHaveLength(1);
  });
});
