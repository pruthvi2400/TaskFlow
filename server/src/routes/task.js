import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  createTaskSchema,
  taskIdSchema,
  updateTaskSchema,
  validate,
  validateParams,
} from '../validators/project.js';
import {
  createTaskService,
  listProjectTasksService,
  getTaskService,
  updateTaskService,
  deleteTaskService,
  assignTaskService,
} from '../services/taskService.js';

const router = express.Router({ mergeParams: true });

// All task routes require authentication
router.use(authenticate);

router.post('/', validate(createTaskSchema), async (req, res) => {
  const task = await createTaskService(req.params.projectId, req.user.userId, {
    ...req.body,
    projectId: req.params.projectId,
  });
  return res.status(201).json({
    success: true,
    data: { task },
  });
});

router.get('/', async (req, res) => {
  const tasks = await listProjectTasksService(req.params.projectId, req.user.userId);
  return res.json({
    success: true,
    data: { tasks },
  });
});

router.get('/:taskId', validateParams(taskIdSchema), async (req, res) => {
  const task = await getTaskService(req.params.taskId, req.params.projectId, req.user.userId);
  return res.json({
    success: true,
    data: { task },
  });
});

router.put('/:taskId', validateParams(taskIdSchema), validate(updateTaskSchema), async (req, res) => {
  const task = await updateTaskService(req.params.taskId, req.params.projectId, req.user.userId, req.body);
  return res.json({
    success: true,
    data: { task },
  });
});

router.delete('/:taskId', validateParams(taskIdSchema), async (req, res) => {
  await deleteTaskService(req.params.taskId, req.params.projectId, req.user.userId);
  return res.json({
    success: true,
    message: 'Task deleted successfully',
  });
});

router.post('/:taskId/assign', validateParams(taskIdSchema), async (req, res) => {
  const { assigneeId } = req.body;
  if (!assigneeId) {
    return res.status(400).json({
      success: false,
      error: {
        code: 400,
        message: 'assigneeId is required',
      },
    });
  }
  const task = await assignTaskService(req.params.taskId, req.params.projectId, req.user.userId, assigneeId);
  return res.json({
    success: true,
    data: { task },
  });
});

export default router;
