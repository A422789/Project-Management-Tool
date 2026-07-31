import Task from '../../models/Task.js';
import Project from '../../models/Project.js';

export const updateTaskService = async (projectId, taskId, userId, { title, description, assignedTo }) => {
  // Only the owner can update tasks
  const project = await Project.findOne({ _id: projectId, owner: userId });

  if (!project) {
    const error = new Error('Project not found or you are not the owner');
    error.statusCode = 403;
    throw error;
  }

  const task = await Task.findOne({ _id: taskId, project: projectId });

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (assignedTo !== undefined) {
    if (assignedTo) {
      const isOwner = project.owner.toString() === assignedTo.toString();
      const isMember = project.members.some((memberId) => memberId.toString() === assignedTo.toString());
      if (!isOwner && !isMember) {
        const error = new Error('Assigned user must be a member or the owner of the project');
        error.statusCode = 400;
        throw error;
      }
    }
    task.assignedTo = assignedTo;
  }

  await task.save();

  return task.populate('assignedTo', 'username email');
};
