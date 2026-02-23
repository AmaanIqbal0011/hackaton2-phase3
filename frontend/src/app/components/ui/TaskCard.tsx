import React, { useState } from 'react';

interface Todo {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

interface TaskCardProps {
  task: Todo;
  onToggleComplete: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
  onEdit: (task: Todo) => void;
  isCompleted: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onDelete,
  onEdit,
  isCompleted
}) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleToggle = () => {
    onToggleComplete(task.id, task.completed);
  };

  const handleDelete = () => {
    if (showConfirmDelete) {
      onDelete(task.id);
    } else {
      setShowConfirmDelete(true);
      setTimeout(() => setShowConfirmDelete(false), 3000);
    }
  };

  const formattedDate = new Date(task.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      className={`group relative bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
        isCompleted
          ? 'border-gray-100 bg-gray-50/50'
          : 'border-gray-100 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-50'
      }`}
    >
      {/* Top accent bar */}
      <div
        className={`h-1 transition-colors duration-300 ${
          isCompleted
            ? 'bg-gradient-to-r from-green-400 to-emerald-400'
            : 'bg-gradient-to-r from-indigo-500 to-purple-500'
        }`}
      />

      <div className="p-5">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
              isCompleted
                ? 'bg-green-500 border-green-500'
                : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
            }`}
          >
            {isCompleted && (
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3
              className={`font-semibold leading-snug transition-colors duration-200 ${
                isCompleted ? 'line-through text-gray-400' : 'text-gray-900'
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p
                className={`mt-1.5 text-sm leading-relaxed line-clamp-2 ${
                  isCompleted ? 'text-gray-300' : 'text-gray-500'
                }`}
              >
                {task.description}
              </p>
            )}

            {/* Meta row */}
            <div className="mt-3 flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                  isCompleted
                    ? 'bg-green-50 text-green-600'
                    : 'bg-amber-50 text-amber-600'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${
                  isCompleted ? 'bg-green-500' : 'bg-amber-500'
                }`} />
                {isCompleted ? 'Done' : 'In Progress'}
              </span>
              <span className="text-xs text-gray-400">{formattedDate}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
            <button
              onClick={() => onEdit(task)}
              className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title="Edit task"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className={`p-2 rounded-lg transition-colors ${
                showConfirmDelete
                  ? 'text-red-600 bg-red-50'
                  : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
              }`}
              title={showConfirmDelete ? 'Click again to confirm' : 'Delete task'}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
