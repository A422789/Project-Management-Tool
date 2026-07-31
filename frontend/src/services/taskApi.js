import api from './api.js';

export const fetchTasks = (projectId) =>
  api.get(`/projects/${projectId}/tasks`);

export const fetchTaskById = (projectId, taskId) =>
  api.get(`/projects/${projectId}/tasks/${taskId}`);

export const createTask = (projectId, data) =>
  api.post(`/projects/${projectId}/tasks`, data);

export const updateTask = (projectId, taskId, data) =>
  api.put(`/projects/${projectId}/tasks/${taskId}`, data);

export const deleteTask = (projectId, taskId) =>
  api.delete(`/projects/${projectId}/tasks/${taskId}`);

export const updateTaskStatus = (projectId, taskId, status) =>
  api.patch(`/projects/${projectId}/tasks/${taskId}/status`, { status });
