import Project from '../../models/Project.js';

export const createProjectService = async (userId, { title, description, members = [] }) => {
  const project = await Project.create({
    title,
    description,
    owner: userId,
    members
  });

  return project.populate([
    { path: 'owner', select: 'username email' },
    { path: 'members', select: 'username email' }
  ]);
};
