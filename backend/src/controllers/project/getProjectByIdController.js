import { getProjectByIdService } from '../../services/project/getProjectByIdService.js';

export const getProjectById = async (req, res) => {
  try {
    const project = await getProjectByIdService(req.params.id, req.userId);

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
