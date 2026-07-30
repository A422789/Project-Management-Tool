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

  const task = await Task.create({
    title,
    description,
    project: projectId,
    assignedTo: assignedTo || null
  });

  return task.populate('assignedTo', 'username email');
};
