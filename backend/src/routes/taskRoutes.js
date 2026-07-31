import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { getTasks } from '../controllers/task/getTasksController.js';
import { getTaskById } from '../controllers/task/getTaskByIdController.js';
import { createTask } from '../controllers/task/createTaskController.js';
import { updateTask } from '../controllers/task/updateTaskController.js';
import { deleteTask } from '../controllers/task/deleteTaskController.js';
import { updateTaskStatus } from '../controllers/task/updateTaskStatusController.js';
import { validateRequest } from '../middlewares/validationMiddleware.js';
import { taskSchema, taskUpdateSchema } from '../utils/validationSchemas.js';

// mergeParams: true allows access to :projectId from the parent route
const router = Router({ mergeParams: true });

// All task routes are protected
router.use(protect);

// GET    /projects/:projectId/tasks             - Get all tasks for a project
router.get('/', getTasks);

// GET    /projects/:projectId/tasks/:taskId     - Get a single task
router.get('/:taskId', getTaskById);

// POST   /projects/:projectId/tasks             - Create a task (owner only)
router.post('/', validateRequest(taskSchema), createTask);

// PUT    /projects/:projectId/tasks/:taskId     - Update a task (owner only)
router.put('/:taskId', validateRequest(taskUpdateSchema), updateTask);

// DELETE /projects/:projectId/tasks/:taskId     - Delete a task (owner only)
router.delete('/:taskId', deleteTask);

// PATCH  /projects/:projectId/tasks/:taskId/status - Update status (owner or member)
router.patch('/:taskId/status', updateTaskStatus);

export default router;
