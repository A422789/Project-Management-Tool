import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTasks } from '../features/tasks/hooks/useTasks';
import { fetchProjectById } from '../services/projectApi';
import { useAuth } from '../features/auth/useAuth';
import TasksBoard from '../features/tasks/components/TasksBoard';
import TaskFormModal from '../features/tasks/components/TaskFormModal';
import ChatBox from '../features/comments/components/ChatBox';

function ProjectDetailPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [projectLoading, setProjectLoading] = useState(true);

  const {
    tasks,
    loading: tasksLoading,
    error,
    loadTasks,
    addTask,
    editTask,
    removeTask,
    changeTaskStatus,
  } = useTasks(projectId);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [activeTaskDiscussion, setActiveTaskDiscussion] = useState(null);

  useEffect(() => {
    const loadProjectDetails = async () => {
      try {
        setProjectLoading(true);
        const res = await fetchProjectById(projectId);
        setProject(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setProjectLoading(false);
      }
    };

    if (projectId) {
      loadProjectDetails();
      loadTasks();
    }
  }, [projectId]);

  const openCreate = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditTarget(task);
    setModalOpen(true);
  };

  const handleSubmit = async (data) => {
    if (editTarget) {
      await editTask(editTarget._id, data);
    } else {
      await addTask(data);
    }
  };

  if (projectLoading) {
    return <div className="text-center py-10 text-xs text-gray-400">Loading project details...</div>;
  }

  if (!project) {
    return (
      <div className="text-center py-10">
        <p className="text-sm text-red-500 font-semibold">Project not found</p>
        <Link to="/projects" className="text-xs text-purple-brand hover:underline mt-2 inline-block">
          Go back to projects
        </Link>
      </div>
    );
  }

  const isProjectOwner = project.owner?._id === user?._id;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Link to="/projects" className="text-xs text-purple-brand hover:underline font-semibold">
              Projects
            </Link>
            <span className="text-gray-300 text-xs">/</span>
            <span className="text-xs text-gray-500 font-medium">{project.title}</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mt-2">{project.title}</h2>
          {project.description && (
            <p className="text-xs text-gray-400 mt-1 max-w-xl">{project.description}</p>
          )}
        </div>

        {isProjectOwner && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-purple-brand to-blue-brand hover:opacity-90 transition-opacity shadow-sm shadow-purple-brand/30 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Task
          </button>
        )}
      </div>

      {error && (
        <div className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Dynamic layout split with Discussion ChatBox */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className={activeTaskDiscussion ? 'lg:col-span-3 space-y-6' : 'lg:col-span-4 space-y-6'}>
          {/* Tasks Grid Board */}
          {tasksLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-50/50 rounded-2xl p-4 h-48 animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : (
            <TasksBoard
              tasks={tasks}
              onEdit={openEdit}
              onDelete={removeTask}
              onStatusChange={changeTaskStatus}
              onCommentClick={(task) => setActiveTaskDiscussion(task)}
              isProjectOwner={isProjectOwner}
            />
          )}
        </div>

        {activeTaskDiscussion && (
          <div className="lg:col-span-1">
            <ChatBox
              projectId={projectId}
              taskId={activeTaskDiscussion._id}
              onClose={() => setActiveTaskDiscussion(null)}
            />
          </div>
        )}
      </div>

      <TaskFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        project={project}
        initialData={editTarget}
      />
    </div>
  );
}

export default ProjectDetailPage;
