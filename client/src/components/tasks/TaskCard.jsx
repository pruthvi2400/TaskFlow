import { useAuth } from '../../context/AuthContext.jsx';

const priorityStyles = {
  Low: 'bg-blue-100 text-blue-700',
  Medium: 'bg-emerald-100 text-emerald-700',
  High: 'bg-amber-100 text-amber-700',
  Urgent: 'bg-red-100 text-red-700',
};

const statusStyles = {
  Todo: 'bg-gray-100 text-gray-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'In Review': 'bg-amber-100 text-amber-700',
  Done: 'bg-emerald-100 text-emerald-700',
};

const getUserId = (ref) => {
  if (!ref) return null;
  return typeof ref === 'string' ? ref : ref.id || ref._id || null;
};

const getUserEmail = (ref) => {
  if (!ref) return null;
  return typeof ref === 'string' ? null : ref.email || null;
};

const getUserInitial = (ref) => {
  const email = getUserEmail(ref);
  return email ? email.charAt(0).toUpperCase() : 'U';
};

export const TaskCard = ({ task, onUpdate, onDelete, onAssign }) => {
  const { user } = useAuth();
  const createdById = getUserId(task.createdBy);
  const assignedToId = getUserId(task.assignedTo);
  const assignedToEmail = getUserEmail(task.assignedTo);
  const isOwner = createdById === user?.id;
  const isAssignee = assignedToId === user?.id;
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium ${
              priorityStyles[task.priority] || priorityStyles.Medium
            }`}
          >
            {task.priority}
          </span>
          {isOverdue && (
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
              Overdue
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onUpdate(task)}
            className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
            aria-label="Edit task"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          {isOwner && (
            <button
              onClick={() => onDelete(task)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              aria-label="Delete task"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      <h4 className="font-semibold text-gray-900 mb-1">{task.title}</h4>
      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium ${
              statusStyles[task.status] || statusStyles.Todo
            }`}
          >
            {task.status}
          </span>
          {assignedToId && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-medium">
                {getUserInitial(task.assignedTo)}
              </div>
              <span className="text-xs text-gray-600">
                {assignedToEmail || 'Assigned'}
              </span>
            </div>
          )}
        </div>
        {task.dueDate && (
          <span className={`text-xs font-medium ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      {!isAssignee && assignedToId !== user?.id && onAssign && (
        <button
          onClick={() => onAssign(task)}
          className="w-full py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70"
        >
          Assign to me
        </button>
      )}
    </div>
  );
};
