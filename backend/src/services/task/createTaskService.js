import Task from '../../models/Task.js';
import Project from '../../models/Project.js';

export const createTaskService = async (projectId, userId, { title, description, assignedTo }) => {
  // Only the owner can create tasks
  const project = await Project.findOne({ _id: projectId, owner: userId });

  if (!project) {
    const error = new Error('Project not found or you are not the owner');
    error.statusCode = 403;
    throw error;
  }

  if (assignedTo) {
    const isOwner = project.owner.toString() === assignedTo.toString();
    const isMember = project.members.some((memberId) => memberId.toString() === assignedTo.toString());
    if (!isOwner && !isMember) {
      const error = new Error('Assigned user must be a member or the owner of the project');
      error.statusCode = 400;
      throw error;
    }
  }

  const task = await Task.create({
    title,
    description,
    project: projectId,
    assignedTo: assignedTo || null
  });

  return task.populate('assignedTo', 'username email');
};
