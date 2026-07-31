import { useState, useTransition, useOptimistic } from 'react';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  fetchUsers,
} from '../../../services/projectApi.js';
import { useAuth } from '../../auth/hooks/useAuth.jsx';

export function useProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPending, startTransition] = useTransition();

  const [optimisticProjects, setOptimisticProjects] = useOptimistic(
    projects,
    (state, { type, payload }) => {
      switch (type) {
        case 'add':
          return [payload, ...state];
        case 'delete':
          return state.filter((p) => p._id !== payload);
        case 'update':
          return state.map((p) => (p._id === payload._id ? payload : p));
        default:
          return state;
      }
    }
  );

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchProjects();
      setProjects(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await fetchUsers();
      setUsers(res.data.data);
    } catch {
      // silently fail
    }
  };

  const addProject = async (data) => {
    const optimisticProject = {
      _id: `temp-${Date.now()}`,
      title: data.title,
      description: data.description,
      owner: { _id: user?._id, username: user?.username, email: user?.email },
      members: users.filter((u) => data.members.includes(u._id)),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    startTransition(async () => {
      setOptimisticProjects({ type: 'add', payload: optimisticProject });
      try {
        const res = await createProject(data);
        setProjects((prev) => [res.data.data, ...prev]);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to add project');
        // Refresh to get clean state
        await loadProjects();
      }
    });
  };

  const editProject = async (id, data) => {
    const originalProject = projects.find((p) => p._id === id);
    const optimisticProject = {
      ...originalProject,
      title: data.title,
      description: data.description,
      members: users.filter((u) => data.members.includes(u._id)),
    };

    startTransition(async () => {
      setOptimisticProjects({ type: 'update', payload: optimisticProject });
      try {
        const res = await updateProject(id, data);
        setProjects((prev) =>
          prev.map((p) => (p._id === id ? res.data.data : p))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to update project');
        await loadProjects();
      }
    });
  };

  const removeProject = async (id) => {
    startTransition(async () => {
      setOptimisticProjects({ type: 'delete', payload: id });
      try {
        await deleteProject(id);
        setProjects((prev) => prev.filter((p) => p._id !== id));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete project');
        await loadProjects();
      }
    });
  };

  return {
    projects: optimisticProjects,
    users,
    loading,
    error,
    isPending,
    loadProjects,
    loadUsers,
    addProject,
    editProject,
    removeProject,
  };
}
