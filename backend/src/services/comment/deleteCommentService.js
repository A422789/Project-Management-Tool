import Comment from '../../models/Comment.js';
import { NotFoundError, ForbiddenError } from '../../utils/customErrors.js';
import logger from '../../utils/logger.js';

export const deleteCommentService = async (taskId, commentId, userId) => {
  const comment = await Comment.findOne({ _id: commentId, task: taskId });

  if (!comment) {
    throw new NotFoundError('Comment not found');
  }

  // Only the author can delete their comment
  if (comment.author.toString() !== userId.toString()) {
    throw new ForbiddenError('You are not the author of this comment');
  }

  await comment.deleteOne();

  logger.info(`Comment deleted: ${commentId} from Task (${taskId}) by User (${userId})`);

  return comment;
};
