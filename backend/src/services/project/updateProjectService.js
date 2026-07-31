import Project from '../../models/Project.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';

export const updateProjectService = async (projectId, userId, { title, description, members }) => {
  const project = await Project.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project not found');
  }

  if (project.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the owner of this project');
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
