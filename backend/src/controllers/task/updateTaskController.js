import { updateTaskService } from '../../services/task/updateTaskService.js';

export const updateTask = async (req, res) => {
  try {
    const { title, description, assignedTo } = req.body;

    const task = await updateTaskService(req.params.projectId, req.params.taskId, req.userId, { title, description, assignedTo });

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
