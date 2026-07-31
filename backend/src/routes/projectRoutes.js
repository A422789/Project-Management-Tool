import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { createProject } from '../controllers/project/createProjectController.js';
import { getProjects } from '../controllers/project/getProjectsController.js';
import { getProjectById } from '../controllers/project/getProjectByIdController.js';
import { updateProject } from '../controllers/project/updateProjectController.js';
import { deleteProject } from '../controllers/project/deleteProjectController.js';
import { validateRequest } from '../middlewares/validationMiddleware.js';
import { projectSchema, projectUpdateSchema } from '../utils/validationSchemas.js';

const router = Router();

// All project routes are protected
router.use(protect);

// POST   /projects        - Create a new project
router.post('/', validateRequest(projectSchema), createProject);

// GET    /projects        - Get all projects (owned or member of)
router.get('/', getProjects);

// GET    /projects/:id    - Get a single project by ID
router.get('/:id', getProjectById);

// PUT    /projects/:id    - Update a project (owner only)
router.put('/:id', validateRequest(projectUpdateSchema), updateProject);

// DELETE /projects/:id    - Delete a project (owner only)
router.delete('/:id', deleteProject);

export default router;
