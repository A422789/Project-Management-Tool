import { updateCommentService } from '../../services/comment/updateCommentService.js';
import { BadRequestError } from '../../utils/customErrors.js';

export const updateComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text) {
      throw new BadRequestError('Comment text is required');
    }

    const comment = await updateCommentService(req.params.taskId, req.params.commentId, req.userId, text);

    req.io.to(`task-${req.params.taskId}`).emit('commentUpdated', comment);

    res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      data: comment
    });
  } catch (error) {
    next(error);
  }
};
