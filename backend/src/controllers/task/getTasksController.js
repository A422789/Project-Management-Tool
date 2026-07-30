import { getTasksService } from '../../services/task/getTasksService.js';

export const getTasks = async (req, res) => {
  try {
    const tasks = await getTasksService(req.params.projectId, req.userId);

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
