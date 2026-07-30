import Project from '../../models/Project.js';

export const getProjectsService = async (userId) => {
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }]
  })
    .populate('owner', 'username email')
    .populate('members', 'username email')
    .sort({ createdAt: -1 });

  return projects;
};
