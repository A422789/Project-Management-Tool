import { createTaskService } from '../../services/task/createTaskService.js';
import { createNotification } from '../../services/notification/createNotificationService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo } = req.body;

    if (!title) {
      throw new BadRequestError('Title is required');
    }

    const task = await createTaskService(req.params.projectId, req.userId, { title, description, assignedTo });

    if (task.assignedTo) {
      const recipientId = task.assignedTo._id || task.assignedTo;
      await createNotification(req, {
        recipient: recipientId,
        sender: req.userId,
        type: 'task_assigned',
        project: req.params.projectId,
        task: task._id,
        text: `assigned you to the task: "${task.title}"`
      });
    }

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};
