import { deleteProjectService } from '../../services/project/deleteProjectService.js';

export const deleteProject = async (req, res, next) => {
  try {
    await deleteProjectService(req.params.id, req.userId);

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
