import Comment from '../../models/Comment.js';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import { createNotification } from '../notification/createNotificationService.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const createCommentService = async (projectId, taskId, userId, text, req) => {
  // Verify project access (owner or member)
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    throw new ForbiddenError('Project not found or access denied');
  }

  // Verify task belongs to the project
  const task = await Task.findOne({ _id: taskId, project: projectId });

  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const comment = await Comment.create({
    text,
    author: userId,
    task: taskId
  });

  logger.info(`Comment added by User (${userId}) to Task (${taskId}) in Project (${projectId})`);

  // Notify task assignee if someone else commented
  if (task.assignedTo && task.assignedTo.toString() !== userId.toString()) {
    await createNotification(req, {
      recipient: task.assignedTo,
      sender: userId,
      type: 'comment_added',
      project: projectId,
      task: taskId,
      text: `commented on task "${task.title}": "${text.substring(0, 30)}${text.length > 30 ? '...' : ''}"`
    });
  }

  // Notify project owner if someone else commented (and owner is not the assignee who was already notified)
  if (
    project.owner.toString() !== userId.toString() &&
    (!task.assignedTo || task.assignedTo.toString() !== project.owner.toString())
  ) {
    await createNotification(req, {
      recipient: project.owner,
      sender: userId,
      type: 'comment_added',
      project: projectId,
      task: taskId,
      text: `commented on task "${task.title}": "${text.substring(0, 30)}${text.length > 30 ? '...' : ''}"`
    });
  }

  return comment.populate('author', 'username email');
};
