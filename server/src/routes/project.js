import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  createProjectSchema,
  updateProjectSchema,
  addMemberSchema,
  removeMemberSchema,
  projectIdSchema,
  memberUserIdParamSchema,
  validate,
  validateParams,
} from '../validators/project.js';
import {
  createProjectService,
  listProjectsService,
  getProjectService,
  updateProjectService,
  deleteProjectService,
  addProjectMemberService,
  removeProjectMemberService,
} from '../services/projectService.js';
import taskRouter from './task.js';

const router = express.Router();

// All project routes require authentication
router.use(authenticate);

router.post('/', validate(createProjectSchema), async (req, res) => {
  const project = await createProjectService(req.user.userId, req.body);
  return res.status(201).json({
    success: true,
    data: { project },
  });
});

router.get('/', async (req, res) => {
  const projects = await listProjectsService(req.user.userId);
  return res.json({
    success: true,
    data: { projects },
  });
});

router.get('/:projectId', validateParams(projectIdSchema), async (req, res) => {
  const project = await getProjectService(req.params.projectId, req.user.userId);
  return res.json({
    success: true,
    data: { project },
  });
});

router.put('/:projectId', validateParams(projectIdSchema), validate(updateProjectSchema), async (req, res) => {
  const project = await updateProjectService(req.params.projectId, req.user.userId, req.body);
  return res.json({
    success: true,
    data: { project },
  });
});

router.delete('/:projectId', validateParams(projectIdSchema), async (req, res) => {
  await deleteProjectService(req.params.projectId, req.user.userId);
  return res.json({
    success: true,
    message: 'Project deleted successfully',
  });
});

router.post('/:projectId/members', validateParams(projectIdSchema), validate(addMemberSchema), async (req, res) => {
  const project = await addProjectMemberService(req.params.projectId, req.user.userId, req.body.userId);
  return res.json({
    success: true,
    data: { project },
  });
});

router.delete('/:projectId/members/:userId', validateParams(projectIdSchema), validateParams(memberUserIdParamSchema), async (req, res) => {
  const project = await removeProjectMemberService(req.params.projectId, req.user.userId, req.params.userId);
  return res.json({
    success: true,
    data: { project },
  });
});

// Nested task routes under /:projectId/tasks
router.use('/:projectId/tasks', validateParams(projectIdSchema), taskRouter);

export default router;
