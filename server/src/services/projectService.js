import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { errorHandler } from '../config/errorMiddleware.js';

export const createProjectService = async (ownerId, data) => {
  const project = await Project.create({
    name: data.name,
    description: data.description || '',
    owner: ownerId,
    members: [{ user: ownerId, role: 'owner' }],
  });

  await ActivityLog.create({
    project: project._id,
    user: ownerId,
    action: 'project.created',
    details: { name: project.name },
  });

  return project;
};

export const listProjectsService = async (userId) => {
  const projects = await Project.find({
    $or: [{ owner: userId }, { 'members.user': userId }],
  }).sort({ updatedAt: -1 });
  return projects;
};

export const getProjectService = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    const err = new Error('Project not found');
    err.statusCode = 404;
    throw err;
  }
  if (!project.isMember(userId)) {
    const err = new Error('Access denied: not a project member');
    err.statusCode = 403;
    throw err;
  }
  return project;
};

export const updateProjectService = async (projectId, userId, data) => {
  const project = await Project.findById(projectId);
  if (!project) {
    const err = new Error('Project not found');
    err.statusCode = 404;
    throw err;
  }
  if (!project.isOwner(userId)) {
    const err = new Error('Access denied: only project owner can update');
    err.statusCode = 403;
    throw err;
  }

  const updatedFields = {};
  if (data.name !== undefined) updatedFields.name = data.name;
  if (data.description !== undefined) updatedFields.description = data.description;

  const updated = await Project.findByIdAndUpdate(projectId, updatedFields, {
    new: true,
    runValidators: true,
  });

  await ActivityLog.create({
    project: projectId,
    user: userId,
    action: 'project.updated',
    details: updatedFields,
  });

  return updated;
};

export const deleteProjectService = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    const err = new Error('Project not found');
    err.statusCode = 404;
    throw err;
  }
  if (!project.isOwner(userId)) {
    const err = new Error('Access denied: only project owner can delete');
    err.statusCode = 403;
    throw err;
  }

  await Project.findByIdAndDelete(projectId);

  await ActivityLog.create({
    project: projectId,
    user: userId,
    action: 'project.deleted',
    details: { name: project.name },
  });
};

export const addProjectMemberService = async (projectId, userId, memberUserId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    const err = new Error('Project not found');
    err.statusCode = 404;
    throw err;
  }
  if (!project.isOwner(userId)) {
    const err = new Error('Access denied: only project owner can add members');
    err.statusCode = 403;
    throw err;
  }

  const memberUser = await User.findById(memberUserId);
  if (!memberUser) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const alreadyMember = project.members.some(
    (m) => m.user.toString() === memberUserId.toString()
  );
  if (alreadyMember) {
    const err = new Error('User is already a member');
    err.statusCode = 409;
    throw err;
  }

  project.members.push({ user: memberUserId, role: 'member' });
  await project.save();

  await ActivityLog.create({
    project: projectId,
    user: userId,
    action: 'project.member.added',
    details: { memberUserId },
  });

  return project;
};

export const removeProjectMemberService = async (projectId, userId, memberUserId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    const err = new Error('Project not found');
    err.statusCode = 404;
    throw err;
  }
  if (!project.isOwner(userId)) {
    const err = new Error('Access denied: only project owner can remove members');
    err.statusCode = 403;
    throw err;
  }

  if (project.owner.toString() === memberUserId.toString()) {
    const err = new Error('Cannot remove project owner');
    err.statusCode = 400;
    throw err;
  }

  project.members = project.members.filter(
    (m) => m.user.toString() !== memberUserId.toString()
  );
  await project.save();

  await ActivityLog.create({
    project: projectId,
    user: userId,
    action: 'project.member.removed',
    details: { memberUserId },
  });

  return project;
};
