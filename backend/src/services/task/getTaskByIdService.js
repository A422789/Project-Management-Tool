import Task from '../../models/Task.js';
import Project from '../../models/Project.js';

export const getTaskByIdService = async (projectId, taskId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    const error = new Error('Project not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  const task = await Task.findOne({ _id: taskId, project: projectId })
    .populate('assignedTo', 'username email');

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  return task;
};
