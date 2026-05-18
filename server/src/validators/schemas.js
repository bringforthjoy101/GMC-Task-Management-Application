const { z } = require('zod');

const signupSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(128),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const subtaskSchema = z.object({
  title: z.string().min(1).max(200),
  done: z.boolean().optional().default(false),
});

const taskCreateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional().default(''),
  status: z.enum(['todo', 'in-progress', 'completed']).optional().default('todo'),
  deadline: z.string().datetime().optional().nullable(),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  tags: z.array(z.string().min(1).max(40)).optional().default([]),
  subtasks: z.array(subtaskSchema).optional().default([]),
});

const taskUpdateSchema = taskCreateSchema.partial();

const taskQuerySchema = z.object({
  status: z.enum(['todo', 'in-progress', 'completed']).optional(),
  q: z.string().optional(),
  sortBy: z.enum(['deadline', 'priority', 'createdAt']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

module.exports = {
  signupSchema,
  loginSchema,
  taskCreateSchema,
  taskUpdateSchema,
  taskQuerySchema,
};
