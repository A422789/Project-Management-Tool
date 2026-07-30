import { getProjectsService } from '../../services/project/getProjectsService.js';

export const getProjects = async (req, res) => {
  try {
    const projects = await getProjectsService(req.userId);

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
