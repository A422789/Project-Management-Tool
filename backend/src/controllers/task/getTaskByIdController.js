import { getTaskByIdService } from '../../services/task/getTaskByIdService.js';

export const getTaskById = async (req, res) => {
  try {
    const task = await getTaskByIdService(req.params.projectId, req.params.taskId, req.userId);

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
