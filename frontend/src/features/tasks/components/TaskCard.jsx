import { useState } from 'react';
import { useAuth } from '../../auth/useAuth';

function TaskCard({ task, onEdit, onDelete, onStatusChange, onCommentClick, isProjectOwner }) {
  const { user } = useAuth();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDeleteClick = () => {
    if (confirmDelete) {
      onDelete(task._id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  const handleStatusClick = (nextStatus) => {
    onStatusChange(task._id, nextStatus);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-all duration-200 flex flex-col gap-3 group relative">
      <div className="flex justify-between items-start gap-2">
        <h4 className="text-xs font-bold text-gray-800 leading-snug break-words">
          {task.title}
        </h4>
        
        {isProjectOwner && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={() => onEdit(task)}
              className="w-6 h-6 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-brand hover:bg-blue-brand/10 transition-colors duration-150 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
            <button
              onClick={handleDeleteClick}
              className={`h-6 flex items-center justify-center rounded-lg text-[10px] font-semibold transition-all duration-150 cursor-pointer px-1.5 ${
                confirmDelete ? 'bg-red-500 text-white' : 'text-gray-400 hover:text-red-500 hover:bg-red-50 w-6'
              }`}
            >
              {confirmDelete ? 'Confirm' : (
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                </svg>
              )}
            </button>
          </div>
        )}
      </div>

      {task.description && (
        <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between mt-1 pt-2 border-t border-gray-50">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 text-[9px] font-bold">
            {task.assignedTo ? task.assignedTo.username[0].toUpperCase() : '?'}
          </div>
          <span className="text-[10px] text-gray-400 truncate max-w-[80px]">
            {task.assignedTo ? task.assignedTo.username : 'Unassigned'}
          </span>
        </div>

        <div className="flex gap-2.5 items-center">
          <button
            onClick={() => onCommentClick && onCommentClick(task)}
            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-purple-brand cursor-pointer"
            title="Discussion"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </button>

          <div className="flex gap-1">
            {task.status !== 'todo' && (
              <button
                onClick={() => handleStatusClick('todo')}
                className="text-[9px] font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 px-1.5 py-0.5 rounded cursor-pointer"
              >
                Todo
              </button>
            )}
            {task.status !== 'in-progress' && (
              <button
                onClick={() => handleStatusClick('in-progress')}
                className="text-[9px] font-bold text-blue-500 bg-blue-50 hover:bg-blue-100 px-1.5 py-0.5 rounded cursor-pointer"
              >
                Progress
              </button>
            )}
            {task.status !== 'done' && (
              <button
                onClick={() => handleStatusClick('done')}
                className="text-[9px] font-bold text-green-500 bg-green-50 hover:bg-green-100 px-1.5 py-0.5 rounded cursor-pointer"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskCard;
