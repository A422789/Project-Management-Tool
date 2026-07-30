import Project from '../../models/Project.js';

export const deleteProjectService = async (projectId, userId) => {
  const project = await Project.findOneAndDelete({ _id: projectId, owner: userId });

  if (!project) {
    const error = new Error('Project not found or you are not the owner');
    error.statusCode = 404;
    throw error;
  }

  return project;
};
