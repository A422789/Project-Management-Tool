import Task from '../../models/Task.js';
import Project from '../../models/Project.js';

export const deleteTaskService = async (projectId, taskId, userId) => {
  // Only the owner can delete tasks
  const project = await Project.findOne({ _id: projectId, owner: userId });

  if (!project) {
    const error = new Error('Project not found or you are not the owner');
    error.statusCode = 403;
    throw error;
  }

  const task = await Task.findOneAndDelete({ _id: taskId, project: projectId });

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  return task;
};
