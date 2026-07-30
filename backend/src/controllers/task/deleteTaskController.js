import { deleteTaskService } from '../../services/task/deleteTaskService.js';

export const deleteTask = async (req, res) => {
  try {
    await deleteTaskService(req.params.projectId, req.params.taskId, req.userId);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
