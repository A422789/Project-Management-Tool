import { createCommentService } from '../../services/comment/createCommentService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const createComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text) {
      throw new BadRequestError('Comment text is required');
    }

    const comment = await createCommentService(req.params.projectId, req.params.taskId, req.userId, text, req);

    req.io.to(`task-${req.params.taskId}`).emit('commentAdded', comment);

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: comment
    });
  } catch (error) {
    next(error);
  }
};
