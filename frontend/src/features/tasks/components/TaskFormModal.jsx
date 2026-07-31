import { useActionState, useEffect, useState } from 'react';
import AssignedToDropdown from './AssignedToDropdown';

function TaskFormModal({ isOpen, onClose, onSubmit, project, initialData = null }) {
  const isEdit = !!initialData;
  const [assignedTo, setAssignedTo] = useState(null);

  // Sync assignedTo on edit modal open
  useEffect(() => {
    if (isOpen) {
      if (isEdit) {
        setAssignedTo(initialData.assignedTo || null);
      } else {
        setAssignedTo(null);
      }
    }
  }, [isOpen, isEdit, initialData]);

  // Combine owner and members as potential assignees
  const potentialAssignees = project
    ? [project.owner, ...(project.members || [])].filter(Boolean)
    : [];

  const [formState, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      const title = formData.get('title')?.trim();
      const description = formData.get('description')?.trim();

      if (!title) {
        return { error: 'Title is required' };
      }

      try {
        await onSubmit({
          title,
          description,
          assignedTo: assignedTo?._id || null,
          assignedToObj: assignedTo, // Pass full object to useTasks optimistic state update
        });
        onClose();
        return { error: '' };
      } catch (err) {
        return { error: err.response?.data?.message || 'Something went wrong' };
      }
    },
    { error: '' }
  );

  if (!isOpen) return null;

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-visible"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div>
              <h2 className="text-sm font-bold text-gray-800">
                {isEdit ? 'Edit Task' : 'New Task'}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {isEdit ? 'Update task details' : 'Create a new task and assign to a member'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <form action={formAction} className="px-6 py-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">
                Title <span className="text-red-400">*</span>
              </label>
              <input
                name="title"
                type="text"
                defaultValue={isEdit ? initialData.title : ''}
                placeholder="e.g. Design Login Page"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-purple-brand focus:ring-2 focus:ring-purple-brand/20 transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Description</label>
              <textarea
                name="description"
                defaultValue={isEdit ? initialData.description : ''}
                placeholder="Task description details..."
                rows={3}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-purple-brand focus:ring-2 focus:ring-purple-brand/20 transition-all resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-600">Assign To</label>
              <AssignedToDropdown
                members={potentialAssignees}
                selected={assignedTo?._id}
                onChange={setAssignedTo}
              />
            </div>

            {formState.error && (
              <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {formState.error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="px-5 py-2 text-xs font-bold text-white rounded-xl bg-gradient-to-r from-purple-brand to-blue-brand hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed shadow-sm shadow-purple-brand/30 cursor-pointer"
              >
                {isPending
                  ? isEdit ? 'Saving...' : 'Creating...'
                  : isEdit ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default TaskFormModal;
