import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import Comment from '../../models/Comment.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const deleteTaskService = async (projectId, taskId, userId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project not found');
  }

  if (project.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the owner of this project');
  }

  const task = await Task.findOneAndDelete({ _id: taskId, project: projectId });

  if (!task) {
    throw new NotFoundError('Task not found');
  }

  // Cascading delete: Delete all comments associated with the deleted task
  const commentsDeleted = await Comment.deleteMany({ task: taskId });

  logger.info(`Task deleted: "${task.title}" (${task._id}) from Project (${projectId}) along with ${commentsDeleted.deletedCount} comments.`);

  return task;
};
