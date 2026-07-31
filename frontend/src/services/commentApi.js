import api from './api.js';

export const fetchComments = (projectId, taskId) =>
  api.get(`/projects/${projectId}/tasks/${taskId}/comments`);

export const createComment = (projectId, taskId, text) =>
  api.post(`/projects/${projectId}/tasks/${taskId}/comments`, { text });

export const deleteComment = (projectId, taskId, commentId) =>
  api.delete(`/projects/${projectId}/tasks/${taskId}/comments/${commentId}`);

export const updateComment = (projectId, taskId, commentId, text) =>
  api.put(`/projects/${projectId}/tasks/${taskId}/comments/${commentId}`, { text });
