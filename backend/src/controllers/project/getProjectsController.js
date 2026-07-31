import { getProjectsService } from '../../services/project/getProjectsService.js';

export const getProjects = async (req, res, next) => {
  try {
    const projects = await getProjectsService(req.userId);

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    next(error);
  }
};
