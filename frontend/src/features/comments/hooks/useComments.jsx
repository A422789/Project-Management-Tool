import { useState, useTransition, useOptimistic } from 'react';
import {
  fetchComments,
  createComment,
  deleteComment,
  updateComment,
} from '../../../services/commentApi.js';
import { useAuth } from '../../auth/useAuth.js';

export function useComments(projectId, taskId) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const [optimisticComments, setOptimisticComments] = useOptimistic(
    comments,
    (state, { type, payload }) => {
      switch (type) {
        case 'add':
          return [...state, payload];
        case 'delete':
          return state.filter((c) => c._id !== payload);
        case 'update':
          return state.map((c) => (c._id === payload._id ? payload : c));
        default:
          return state;
      }
    }
  );

  const loadComments = async () => {
    if (!projectId || !taskId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetchComments(projectId, taskId);
      setComments(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (text) => {
    const optimisticVal = {
      _id: `temp-${Date.now()}`,
      text,
      author: { _id: user?._id, username: user?.username, email: user?.email },
      task: taskId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    startTransition(async () => {
      setOptimisticComments({ type: 'add', payload: optimisticVal });
      try {
        const res = await createComment(projectId, taskId, text);
        setComments((prev) => [...prev, res.data.data]);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to submit comment');
        await loadComments();
      }
    });
  };

  const editComment = async (commentId, text) => {
    const original = comments.find((c) => c._id === commentId);
    const optimisticVal = { ...original, text };

    startTransition(async () => {
      setOptimisticComments({ type: 'update', payload: optimisticVal });
      try {
        const res = await updateComment(projectId, taskId, commentId, text);
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? res.data.data : c))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to edit comment');
        await loadComments();
      }
    });
  };

  const removeComment = async (commentId) => {
    startTransition(async () => {
      setOptimisticComments({ type: 'delete', payload: commentId });
      try {
        await deleteComment(projectId, taskId, commentId);
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete comment');
        await loadComments();
      }
    });
  };

  return {
    comments: optimisticComments,
    loading,
    error,
    isPending,
    loadComments,
    addComment,
    editComment,
    removeComment,
  };
}
