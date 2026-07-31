import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';

function ProjectCard({ project, onEdit, onDelete }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isOwner = project.owner?._id === user?._id;
  const memberCount = project.members?.length ?? 0;

  const ownerInitials = project.owner?.username
    ?.split('_')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (confirmDelete) {
      onDelete(project._id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    onEdit(project);
  };

  const handleCardClick = () => {
    navigate(`/projects/${project._id}`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      onClick={handleCardClick}
      className="relative bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-purple-brand/30 transition-all duration-200 p-5 flex flex-col gap-4 group cursor-pointer"
    >
      {/* Owner badge */}
      {isOwner && (
        <span className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-brand/10 text-purple-brand border border-purple-brand/20">
          Owner
        </span>
      )}

      {/* Header */}
      <div className="pr-16">
        <h3 className="text-sm font-bold text-gray-800 leading-snug truncate">
          {project.title}
        </h3>
        {project.description && (
          <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
            {project.description}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto">
        {/* Owner + members */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-brand to-blue-brand flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
            {ownerInitials}
          </div>
          <span className="text-xs text-gray-500">
            {project.owner?.username}
          </span>
          {memberCount > 0 && (
            <span className="text-xs text-gray-400 border-l border-gray-200 pl-2">
              +{memberCount} member{memberCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Actions — only for owner */}
        {isOwner && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleEditClick}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-brand hover:bg-blue-brand/10 transition-colors duration-150 cursor-pointer"
              title="Edit project"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </motion.button>

            <AnimatePresence mode="wait">
              <motion.button
                key={confirmDelete ? 'confirm' : 'delete'}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleDeleteClick}
                className={`h-7 flex items-center justify-center rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer px-2 gap-1 ${
                  confirmDelete
                    ? 'bg-red-500 text-white'
                    : 'text-gray-400 hover:text-red-500 hover:bg-red-50 w-7'
                }`}
                title={confirmDelete ? 'Click again to confirm' : 'Delete project'}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
                {confirmDelete && 'Confirm'}
              </motion.button>
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default ProjectCard;
