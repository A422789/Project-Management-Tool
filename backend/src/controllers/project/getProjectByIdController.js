import { getProjectByIdService } from '../../services/project/getProjectByIdService.js';

export const getProjectById = async (req, res, next) => {
  try {
    const project = await getProjectByIdService(req.params.id, req.userId);

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
};
