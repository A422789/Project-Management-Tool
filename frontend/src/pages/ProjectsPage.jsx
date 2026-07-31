import { useState, useEffect } from 'react';
import ProjectGrid from '../features/projects/components/ProjectGrid';
import ProjectFormModal from '../features/projects/components/ProjectFormModal';
import ProjectsEmptyState from '../features/projects/components/ProjectsEmptyState';
import { useProjects } from '../features/projects/hooks/useProjects';

function ProjectsPage() {
  const {
    projects,
    users,
    loading,
    error,
    isPending,
    loadProjects,
    loadUsers,
    addProject,
    editProject,
    removeProject,
  } = useProjects();

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditTarget(project);
    setModalOpen(true);
  };

  const handleSubmit = async (data) => {
    if (editTarget) {
      await editProject(editTarget._id, data);
    } else {
      await addProject(data);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Projects</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {loading ? 'Loading...' : `${projects.length} project${projects.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        <button
          onClick={openCreate}
          disabled={isPending}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-purple-brand to-blue-brand hover:opacity-90 transition-opacity shadow-sm shadow-purple-brand/30 cursor-pointer disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Project
        </button>
      </div>

      {error && (
        <div className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3 animate-pulse">
              <div className="h-3.5 bg-gray-100 rounded-lg w-3/4" />
              <div className="h-2.5 bg-gray-100 rounded-lg w-full" />
              <div className="h-2.5 bg-gray-100 rounded-lg w-2/3" />
              <div className="h-px bg-gray-100 my-2" />
              <div className="h-5 bg-gray-100 rounded-lg w-1/3" />
            </div>
          ))}
        </div>
      )}

      {!loading && projects.length === 0 && !error && (
        <ProjectsEmptyState onCreateClick={openCreate} />
      )}

      {!loading && projects.length > 0 && (
        <ProjectGrid
          projects={projects}
          onEdit={openEdit}
          onDelete={removeProject}
        />
      )}

      <ProjectFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        users={users}
        onLoadUsers={loadUsers}
        initialData={editTarget}
      />
    </div>
  );
}

export default ProjectsPage;
