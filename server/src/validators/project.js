import { z } from 'zod';

const ObjectIdSchema = z
  .string()
  .min(1, 'Invalid ID')
  .refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
    message: 'Invalid MongoDB ObjectId',
  });

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(200, 'Name too long').trim(),
  description: z.string().max(2000, 'Description too long').optional().default(''),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
});

export const addMemberSchema = z.object({
  userId: ObjectIdSchema,
});

export const removeMemberSchema = z.object({
  userId: ObjectIdSchema,
});

export const memberUserIdParamSchema = z.object({
  userId: ObjectIdSchema,
});

export const projectIdSchema = z.object({
  projectId: ObjectIdSchema,
});

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(200, 'Title too long').trim(),
  description: z.string().max(2000, 'Description too long').optional().default(''),
  assignedTo: ObjectIdSchema.optional().nullable(),
  status: z.enum(['Todo', 'In Progress', 'In Review', 'Done']).optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  dueDate: z.string().datetime({ offset: true }).optional().nullable(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  assignedTo: ObjectIdSchema.optional().nullable(),
  status: z.enum(['Todo', 'In Progress', 'In Review', 'Done']).optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  dueDate: z.string().datetime({ offset: true }).optional().nullable(),
});

export const taskIdSchema = z.object({
  taskId: ObjectIdSchema,
});

export const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    const issues = error.issues || [];
    const details = issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    res.status(400).json({
      success: false,
      error: {
        code: 400,
        message: 'Validation error',
        details,
      },
    });
  }
};

export const validateParams = (schema) => (req, res, next) => {
  try {
    schema.parse(req.params);
    next();
  } catch (error) {
    const issues = error.issues || [];
    const details = issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
    res.status(400).json({
      success: false,
      error: {
        code: 400,
        message: 'Validation error',
        details,
      },
    });
  }
};
