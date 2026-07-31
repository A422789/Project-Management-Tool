import TaskCard from './TaskCard';

function TasksBoard({ tasks, onEdit, onDelete, onStatusChange, onCommentClick, isProjectOwner }) {
  const columns = [
    {
      id: 'todo',
      title: 'To Do',
      underlineColor: 'border-b-2 border-b-gray-400',
      badgeBg: 'bg-gray-200 text-gray-700'
    },
    {
      id: 'in-progress',
      title: 'In Progress',
      underlineColor: 'border-b-2 border-b-blue-700',
      badgeBg: 'bg-blue-100 text-blue-700'
    },
    {
      id: 'done',
      title: 'Completed',
      underlineColor: 'border-b-2 border-b-green-500',
      badgeBg: 'bg-green-100 text-green-700'
    },
  ];

  const getColTasks = (colId) => tasks.filter((t) => t.status === colId);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-b border-gray-200 bg-transparent">
      {columns.map((col, index) => {
        const colTasks = getColTasks(col.id);
        return (
          <div
            key={col.id}
            className={`p-5 flex flex-col gap-4 min-h-[500px] transition-colors ${index < columns.length - 1 ? 'border-b md:border-b-0 md:border-r border-gray-200' : ''
              }`}
          >
            {/* Column header with colored underline indicator */}
            <div className={`flex justify-between items-center pb-3 ${col.underlineColor}`}>
              <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                {col.title}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${col.badgeBg}`}>
                {colTasks.length}
              </span>
            </div>

            {/* Tasks list */}
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[550px] pr-1 mt-1">
              {colTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <p className="text-[10px] font-medium text-gray-400">No tasks in this list</p>
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    onCommentClick={onCommentClick}
                    isProjectOwner={isProjectOwner}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TasksBoard;
