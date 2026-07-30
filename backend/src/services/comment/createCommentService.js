import Comment from '../../models/Comment.js';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';

export const createCommentService = async (projectId, taskId, userId, text) => {
  // Verify project access (owner or member)
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  });

  if (!project) {
    const error = new Error('Project not found or access denied');
    error.statusCode = 403;
    throw error;
  }

  // Verify task belongs to the project
  const task = await Task.findOne({ _id: taskId, project: projectId });

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const comment = await Comment.create({
    text,
    author: userId,
    task: taskId
  });

  return comment.populate('author', 'username email');
};
