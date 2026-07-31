import { getCommentsService } from '../../services/comment/getCommentsService.js';

export const getComments = async (req, res, next) => {
  try {
    const comments = await getCommentsService(req.params.projectId, req.params.taskId, req.userId);

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments
    });
  } catch (error) {
    next(error);
  }
};
