import { deleteProjectService } from '../../services/project/deleteProjectService.js';

export const deleteProject = async (req, res) => {
  try {
    await deleteProjectService(req.params.id, req.userId);

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
