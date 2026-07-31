import Project from '../../models/Project.js';
import Task from '../../models/Task.js';
import Comment from '../../models/Comment.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const deleteProjectService = async (projectId, userId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project not found');
  }

  if (project.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the owner of this project');
  }

  await Project.findByIdAndDelete(projectId);

  // Cascading delete: Find tasks and delete their comments, then delete tasks
  const tasks = await Task.find({ project: projectId });
  const taskIds = tasks.map((t) => t._id);
  
  const commentsDeleted = await Comment.deleteMany({ task: { $in: taskIds } });
  const tasksDeleted = await Task.deleteMany({ project: projectId });

  logger.info(`Project deleted: "${project.title}" (${project._id}) along with ${tasksDeleted.deletedCount} tasks and ${commentsDeleted.deletedCount} comments.`);

  return project;
};
