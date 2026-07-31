import { updateProjectService } from '../../services/project/updateProjectService.js';

export const updateProject = async (req, res, next) => {
  try {
    const { title, description, members } = req.body;

    const project = await updateProjectService(req.params.id, req.userId, { title, description, members });

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    next(error);
  }
};
