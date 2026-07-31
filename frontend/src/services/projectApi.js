import api from './api.js';

export const fetchProjects = () =>
  api.get('/projects');

export const fetchProjectById = (id) =>
  api.get(`/projects/${id}`);

export const createProject = (data) =>
  api.post('/projects', data);

export const updateProject = (id, data) =>
  api.put(`/projects/${id}`, data);

export const deleteProject = (id) =>
  api.delete(`/projects/${id}`);

export const fetchUsers = () =>
  api.get('/auth/users');
