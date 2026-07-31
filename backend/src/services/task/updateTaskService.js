import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import { createNotification } from '../notification/createNotificationService.js';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const updateTaskService = async (projectId, taskId, userId, { title, description, assignedTo }, req) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project not found');
  }

  if (project.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the owner of this project');
  }

  const task = await Task.findOne({ _id: taskId, project: projectId });

  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const previousAssignee = task.assignedTo;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (assignedTo !== undefined) {
    if (assignedTo) {
      const isOwner = project.owner.toString() === assignedTo.toString();
      const isMember = project.members.some((memberId) => memberId.toString() === assignedTo.toString());
      if (!isOwner && !isMember) {
        throw new BadRequestError('Assigned user must be a member or the owner of the project');
      }
    }
    task.assignedTo = assignedTo || null;
  }

  await task.save();

  logger.info(`Task updated: "${task.title}" (${task._id}) in Project (${projectId}) by User (${userId})`);

  // Trigger notification if assignedTo changed and is not null/empty
  if (
    assignedTo !== undefined &&
    assignedTo &&
    (!previousAssignee || previousAssignee.toString() !== assignedTo.toString())
  ) {
    await createNotification(req, {
      recipient: assignedTo,
      sender: userId,
      type: 'task_assigned',
      project: projectId,
      task: task._id,
      text: `assigned you to the task: "${task.title}"`
    });
  }

  return task.populate('assignedTo', 'username email');
};
