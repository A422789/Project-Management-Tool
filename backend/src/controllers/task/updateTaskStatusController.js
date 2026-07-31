import { updateTaskStatusService } from '../../services/task/updateTaskStatusService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      throw new BadRequestError('Status is required');
    }

    const task = await updateTaskStatusService(req.params.projectId, req.params.taskId, req.userId, status, req);

    res.status(200).json({
      success: true,
      message: 'Task status updated successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};
