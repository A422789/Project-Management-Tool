import { createProjectService } from '../../services/project/createProjectService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const createProject = async (req, res, next) => {
  try {
    const { title, description, members } = req.body;

    if (!title) {
      throw new BadRequestError('Title is required');
    }

    const project = await createProjectService(req.userId, { title, description, members });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};
