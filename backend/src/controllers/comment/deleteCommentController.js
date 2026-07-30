import { deleteCommentService } from '../../services/comment/deleteCommentService.js';

export const deleteComment = async (req, res) => {
  try {
    await deleteCommentService(req.params.taskId, req.params.commentId, req.userId);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};
