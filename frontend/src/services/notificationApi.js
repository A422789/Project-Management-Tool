import api from './api.js';

export const fetchNotifications = async () => {
  return api.get('/notifications');
};

export const markAsRead = async (id) => {
  return api.put(`/notifications/${id}/read`);
};

export const markAllAsRead = async () => {
  return api.put('/notifications/read-all');
};

export const clearNotifications = async () => {
  return api.delete('/notifications');
};
