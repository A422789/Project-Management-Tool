import { deleteCommentService } from '../../services/comment/deleteCommentService.js';

export const deleteComment = async (req, res, next) => {
  try {
    await deleteCommentService(req.params.taskId, req.params.commentId, req.userId);

    req.io.to(`task-${req.params.taskId}`).emit('commentDeleted', req.params.commentId);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
