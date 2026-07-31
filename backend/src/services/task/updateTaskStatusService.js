import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import { createNotification } from '../notification/createNotificationService.js';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

const VALID_STATUSES = ['todo', 'in-progress', 'done'];

export const updateTaskStatusService = async (projectId, taskId, userId, status, req) => {
  if (!VALID_STATUSES.includes(status)) {
    throw new BadRequestError(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  // Owner or member can update status
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    throw new ForbiddenError('Project not found or access denied');
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, project: projectId },
    { status },
    { new: true }
  ).populate('assignedTo', 'username email');

  if (!task) {
    throw new NotFoundError('Task not found');
  }

  logger.info(`Task status updated: "${task.title}" (${task._id}) inside Project (${projectId}) status set to "${status}" by User (${userId})`);

  // Notify project owner if someone else updated the status
  if (project.owner.toString() !== userId.toString()) {
    await createNotification(req, {
      recipient: project.owner,
      sender: userId,
      type: 'status_changed',
      project: projectId,
      task: task._id,
      text: `updated status of "${task.title}" to "${status}"`
    });
  }

  // Notify assignee if someone else updated the status
  if (
    task.assignedTo &&
    task.assignedTo._id.toString() !== userId.toString() &&
    task.assignedTo._id.toString() !== project.owner.toString()
  ) {
    await createNotification(req, {
      recipient: task.assignedTo._id,
      sender: userId,
      type: 'status_changed',
      project: projectId,
      task: task._id,
      text: `updated status of your task "${task.title}" to "${status}"`
    });
  }

  return task;
};
