import { useState, useEffect } from 'react';
import { useAuth } from '../../auth/useAuth.js';
import { socket } from '../../../services/socket.js';
import {
  fetchNotifications,
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead,
  clearNotifications as apiClearNotifications
} from '../../../services/notificationApi.js';

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchNotifications();
      setNotifications(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?._id) return;

    loadNotifications();

    // Join user-specific socket room
    socket.emit('joinUser', user._id);

    const handleNotificationAdded = (newNotification) => {
      setNotifications((prev) => [newNotification, ...prev]);
    };

    socket.on('notificationAdded', handleNotificationAdded);

    return () => {
      socket.emit('leaveUser', user._id);
      socket.off('notificationAdded', handleNotificationAdded);
    };
  }, [user?._id]);

  const markAsRead = async (id) => {
    try {
      await apiMarkAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiMarkAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all notifications as read', err);
    }
  };

  const clearNotifications = async () => {
    try {
      await apiClearNotifications();
      setNotifications([]);
    } catch (err) {
      console.error('Failed to clear notifications', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    refresh: loadNotifications
  };
}
