import Project from '../../models/Project.js';

export const getProjectByIdService = async (projectId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }]
  })
    .populate('owner', 'username email')
    .populate('members', 'username email');

  if (!project) {
    const error = new Error('Project not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  return project;
};
