import Comment from '../../models/Comment.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const updateCommentService = async (taskId, commentId, userId, text) => {
  const comment = await Comment.findOne({ _id: commentId, task: taskId });

  if (!comment) {
    throw new NotFoundError('Comment not found');
  }

  // Only the author can edit their comment
  if (comment.author.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the author of this comment');
  }

  comment.text = text;
  await comment.save();

  logger.info(`Comment updated: ${commentId} on Task (${taskId}) by User (${userId})`);

  return comment.populate('author', 'username email');
};
