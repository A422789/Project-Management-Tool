import { useState, useTransition, useOptimistic } from 'react';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
} from '../../../services/taskApi.js';

export function useTasks(projectId) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const [optimisticTasks, setOptimisticTasks] = useOptimistic(
    tasks,
    (state, { type, payload }) => {
      switch (type) {
        case 'add':
          return [payload, ...state];
        case 'delete':
          return state.filter((t) => t._id !== payload);
        case 'update':
          return state.map((t) => (t._id === payload._id ? payload : t));
        default:
          return state;
      }
    }
  );

  const loadTasks = async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetchTasks(projectId);
      setTasks(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (data) => {
    const optimisticTask = {
      _id: `temp-${Date.now()}`,
      title: data.title,
      description: data.description,
      status: 'todo',
      project: projectId,
      assignedTo: data.assignedToObj || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    startTransition(async () => {
      setOptimisticTasks({ type: 'add', payload: optimisticTask });
      try {
        const res = await createTask(projectId, data);
        setTasks((prev) => [res.data.data, ...prev]);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to create task');
        await loadTasks();
      }
    });
  };

  const editTask = async (taskId, data) => {
    const originalTask = tasks.find((t) => t._id === taskId);
    const optimisticTask = {
      ...originalTask,
      title: data.title,
      description: data.description,
      assignedTo: data.assignedToObj || null,
    };

    startTransition(async () => {
      setOptimisticTasks({ type: 'update', payload: optimisticTask });
      try {
        const res = await updateTask(projectId, taskId, data);
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? res.data.data : t))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to update task');
        await loadTasks();
      }
    });
  };

  const removeTask = async (taskId) => {
    startTransition(async () => {
      setOptimisticTasks({ type: 'delete', payload: taskId });
      try {
        await deleteTask(projectId, taskId);
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete task');
        await loadTasks();
      }
    });
  };

  const changeTaskStatus = async (taskId, status) => {
    const originalTask = tasks.find((t) => t._id === taskId);
    const optimisticTask = { ...originalTask, status };

    startTransition(async () => {
      setOptimisticTasks({ type: 'update', payload: optimisticTask });
      try {
        const res = await updateTaskStatus(projectId, taskId, status);
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? res.data.data : t))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to change task status');
        await loadTasks();
      }
    });
  };

  return {
    tasks: optimisticTasks,
    loading,
    error,
    isPending,
    loadTasks,
    addTask,
    editTask,
    removeTask,
    changeTaskStatus,
  };
}
