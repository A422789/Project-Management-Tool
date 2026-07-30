import Task from '../../models/Task.js';
import Project from '../../models/Project.js';

const VALID_STATUSES = ['todo', 'in-progress', 'done'];

export const updateTaskStatusService = async (projectId, taskId, userId, status) => {
  if (!VALID_STATUSES.includes(status)) {
    const error = new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  // Owner or member can update status
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    const error = new Error('Project not found or access denied');
    error.statusCode = 403;
    throw error;
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, project: projectId },
    { status },
    { new: true }
  ).populate('assignedTo', 'username email');

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  return task;
};
