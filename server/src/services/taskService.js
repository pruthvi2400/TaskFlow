import { Task } from '../models/Task.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';

const ensureProjectMember = async (projectId, userId) => {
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

export const createTaskService = async (projectId, userId, data) => {
  const project = await ensureProjectMember(projectId, userId);

  let assignedTo = null;
  if (data.assignedTo) {
    const assignee = await User.findById(data.assignedTo);
    if (!assignee) {
      const err = new Error('Assignee not found');
      err.statusCode = 404;
      throw err;
    }
    if (!project.isMember(data.assignedTo)) {
      const err = new Error('Assignee must be a project member');
      err.statusCode = 403;
      throw err;
    }
    assignedTo = data.assignedTo;
  }

  const task = await Task.create({
    title: data.title,
    description: data.description || '',
    project: projectId,
    assignedTo,
    createdBy: userId,
    status: data.status || 'Todo',
    priority: data.priority || 'Medium',
    dueDate: data.dueDate ? new Date(data.dueDate) : null,
  });

  await ActivityLog.create({
    project: projectId,
    task: task._id,
    user: userId,
    action: 'task.created',
    details: { title: task.title, status: task.status },
  });

  return task;
};

export const listProjectTasksService = async (projectId, userId) => {
  await ensureProjectMember(projectId, userId);
  const tasks = await Task.find({ project: projectId }).sort({ createdAt: -1 });
  return tasks;
};

export const getTaskService = async (taskId, projectId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }
  if (task.project.toString() !== projectId) {
    const err = new Error('Task not found in this project');
    err.statusCode = 404;
    throw err;
  }
  await ensureProjectMember(task.project.toString(), userId);
  return task;
};

export const updateTaskService = async (taskId, projectId, userId, data) => {
  const task = await Task.findById(taskId);
  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }
  if (task.project.toString() !== projectId) {
    const err = new Error('Task not found in this project');
    err.statusCode = 404;
    throw err;
  }
  await ensureProjectMember(task.project.toString(), userId);

  const previousStatus = task.status;
  const previousAssignee = task.assignedTo;
  const updatedFields = {};
  let assignmentChanged = false;
  let statusChanged = false;

  if (data.title !== undefined) updatedFields.title = data.title;
  if (data.description !== undefined) updatedFields.description = data.description;
  if (data.priority !== undefined) updatedFields.priority = data.priority;
  if (data.dueDate !== undefined) updatedFields.dueDate = data.dueDate ? new Date(data.dueDate) : null;

  if (data.status !== undefined && data.status !== previousStatus) {
    updatedFields.status = data.status;
    statusChanged = true;
  }

  if (data.assignedTo !== undefined) {
    if (data.assignedTo === null || data.assignedTo === undefined) {
      updatedFields.assignedTo = null;
      if (previousAssignee) assignmentChanged = true;
    } else {
      const assignee = await User.findById(data.assignedTo);
      if (!assignee) {
        const err = new Error('Assignee not found');
        err.statusCode = 404;
        throw err;
      }
      const project = await Project.findById(task.project);
      if (!project.isMember(data.assignedTo)) {
        const err = new Error('Assignee must be a project member');
        err.statusCode = 403;
        throw err;
      }
      updatedFields.assignedTo = data.assignedTo;
      if (previousAssignee?.toString() !== data.assignedTo) assignmentChanged = true;
    }
  }

  const updated = await Task.findByIdAndUpdate(taskId, updatedFields, {
    new: true,
    runValidators: true,
  });

  const logDetails = {};
  if (Object.keys(updatedFields).length > 0) {
    logDetails.changedFields = Object.keys(updatedFields);
  }
  if (statusChanged) {
    logDetails.previousStatus = previousStatus;
    logDetails.newStatus = updated.status;
  }
  if (assignmentChanged) {
    logDetails.previousAssignee = previousAssignee;
    logDetails.newAssignee = updated.assignedTo;
  }

  const action = statusChanged ? 'task.status.changed' : assignmentChanged ? 'task.assigned' : 'task.updated';

  await ActivityLog.create({
    project: task.project.toString(),
    task: taskId,
    user: userId,
    action,
    details: logDetails,
  });

  return updated;
};

export const deleteTaskService = async (taskId, projectId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }
  if (task.project.toString() !== projectId) {
    const err = new Error('Task not found in this project');
    err.statusCode = 404;
    throw err;
  }
  const project = await Project.findById(task.project);
  if (!project) {
    const err = new Error('Project not found');
    err.statusCode = 404;
    throw err;
  }
  if (!project.isOwner(userId)) {
    const err = new Error('Access denied: only project owner can delete tasks');
    err.statusCode = 403;
    throw err;
  }

  await Task.findByIdAndDelete(taskId);

  await ActivityLog.create({
    project: task.project.toString(),
    task: taskId,
    user: userId,
    action: 'task.deleted',
    details: { title: task.title },
  });
};

export const assignTaskService = async (taskId, projectId, userId, assigneeId) => {
  const task = await Task.findById(taskId);
  if (!task) {
    const err = new Error('Task not found');
    err.statusCode = 404;
    throw err;
  }
  if (task.project.toString() !== projectId) {
    const err = new Error('Task not found in this project');
    err.statusCode = 404;
    throw err;
  }
  await ensureProjectMember(task.project.toString(), userId);

  const assignee = await User.findById(assigneeId);
  if (!assignee) {
    const err = new Error('Assignee not found');
    err.statusCode = 404;
    throw err;
  }

  const project = await Project.findById(task.project);
  if (!project.isMember(assigneeId)) {
    const err = new Error('Assignee must be a project member');
    err.statusCode = 403;
    throw err;
  }

  const previousAssignee = task.assignedTo;
  task.assignedTo = assigneeId;
  await task.save();

  await ActivityLog.create({
    project: task.project.toString(),
    task: taskId,
    user: userId,
    action: 'task.assigned',
    details: {
      previousAssignee,
      newAssignee: assigneeId,
    },
  });

  return task;
};
