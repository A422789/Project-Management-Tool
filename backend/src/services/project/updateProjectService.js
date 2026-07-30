import Project from '../../models/Project.js';

export const updateProjectService = async (projectId, userId, { title, description, members }) => {
  const project = await Project.findOne({ _id: projectId, owner: userId });

  if (!project) {
    const error = new Error('Project not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }

  if (title !== undefined) project.title = title;
  if (description !== undefined) project.description = description;
  if (members !== undefined) project.members = members;

  await project.save();

  return project.populate([
    { path: 'owner', select: 'username email' },
    { path: 'members', select: 'username email' }
  ]);
};
