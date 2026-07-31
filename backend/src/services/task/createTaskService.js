import Task from '../../models/Task.js';
import Project from '../../models/Project.js';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const createTaskService = async (projectId, userId, { title, description, assignedTo }) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project not found');
  }

  if (project.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the owner of this project');
  }

  if (assignedTo) {
    const isOwner = project.owner.toString() === assignedTo.toString();
    const isMember = project.members.some((memberId) => memberId.toString() === assignedTo.toString());
    if (!isOwner && !isMember) {
      throw new BadRequestError('Assigned user must be a member or the owner of the project');
    }
  }

  const task = await Task.create({
    title,
    description,
    project: projectId,
    assignedTo: assignedTo || null
  });

  logger.info(`Task created: "${task.title}" (${task._id}) in Project (${projectId}) by User (${userId})`);

  return task.populate('assignedTo', 'username email');
};
