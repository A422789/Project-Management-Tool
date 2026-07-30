import Comment from '../../models/Comment.js';

export const deleteCommentService = async (taskId, commentId, userId) => {
  const comment = await Comment.findOne({ _id: commentId, task: taskId });

  if (!comment) {
    const error = new Error('Comment not found');
    error.statusCode = 404;
    throw error;
  }

  // Only the author can delete their comment
  if (comment.author.toString() !== userId) {
    const error = new Error('You are not the author of this comment');
    error.statusCode = 403;
    throw error;
  }

  await comment.deleteOne();

  return comment;
};
