import Task from '../../models/Task.js';
import Project from '../../models/Project.js';

export const getTasksService = async (projectId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    const error = new Error('Project not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  const tasks = await Task.find({ project: projectId })
    .populate('assignedTo', 'username email')
    .sort({ createdAt: -1 });

  return tasks;
};
