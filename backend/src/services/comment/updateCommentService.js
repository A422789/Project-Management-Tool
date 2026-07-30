import Comment from '../../models/Comment.js';

export const updateCommentService = async (taskId, commentId, userId, text) => {
  const comment = await Comment.findOne({ _id: commentId, task: taskId });

  if (!comment) {
    const error = new Error('Comment not found');
    error.statusCode = 404;
    throw error;
  }

  // Only the author can edit their comment
  if (comment.author.toString() !== userId) {
    const error = new Error('You are not the author of this comment');
    error.statusCode = 403;
    throw error;
  }

  comment.text = text;
  await comment.save();

  return comment.populate('author', 'username email');
};
