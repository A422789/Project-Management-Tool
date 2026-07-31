import { Router } from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { getComments } from '../controllers/comment/getCommentsController.js';
import { createComment } from '../controllers/comment/createCommentController.js';
import { updateComment } from '../controllers/comment/updateCommentController.js';
import { deleteComment } from '../controllers/comment/deleteCommentController.js';
import { validateRequest } from '../middlewares/validationMiddleware.js';
import { commentSchema } from '../utils/validationSchemas.js';

// mergeParams: true allows access to :projectId and :taskId from parent routes
const router = Router({ mergeParams: true });

// All comment routes are protected
router.use(protect);

// GET    /projects/:projectId/tasks/:taskId/comments             - Get all comments (owner or member)
router.get('/', getComments);

// POST   /projects/:projectId/tasks/:taskId/comments             - Add a comment (owner or member)
router.post('/', validateRequest(commentSchema), createComment);

// PUT    /projects/:projectId/tasks/:taskId/comments/:commentId  - Edit a comment (author only)
router.put('/:commentId', validateRequest(commentSchema), updateComment);

// DELETE /projects/:projectId/tasks/:taskId/comments/:commentId  - Delete a comment (author only)
router.delete('/:commentId', deleteComment);

export default router;
