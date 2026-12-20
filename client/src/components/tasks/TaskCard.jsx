import { useAuth } from '../../context/AuthContext.jsx';
import { Edit2, Trash2, User, Calendar } from 'lucide-react';

const priorityStyles = {
  Low: 'bg-blue-100 text-blue-700 border border-blue-200',
  Medium: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  High: 'bg-amber-100 text-amber-700 border border-amber-200',
  Urgent: 'bg-red-100 text-red-700 border border-red-200',
};

const statusStyles = {
  Todo: 'bg-gray-100 text-gray-700 border border-gray-200',
  'In Progress': 'bg-blue-100 text-blue-700 border border-blue-200',
  'In Review': 'bg-amber-100 text-amber-700 border border-amber-200',
  Done: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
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

export const TaskCard = ({ task, onUpdate, onDelete, onAssign, draggable = false, onDragStart }) => {
  const { user } = useAuth();
  const createdById = getUserId(task.createdBy);
  const assignedToId = getUserId(task.assignedTo);
  const assignedToEmail = getUserEmail(task.assignedTo);
  const isOwner = createdById === user?.id;
  const isAssignee = assignedToId === user?.id;
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done';

  return (
    <div
      className="bg-white rounded-xl shadow-sm border border-emerald-100 p-4 hover:shadow-md transition-all duration-200 group"
      {...(draggable && {
        draggable: true,
        onDragStart: (e) => onDragStart && onDragStart(e, task),
      })}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium border ${priorityStyles[task.priority] || priorityStyles.Medium}`}
          >
            {task.priority}
          </span>
          {isOverdue && (
            <span className="px-2 py-0.5 rounded text-xs font-medium border bg-red-100 text-red-700 border-red-200">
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
            <Edit2 className="w-4 h-4" />
          </button>
          {isOwner && (
            <button
              onClick={() => onDelete(task)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              aria-label="Delete task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <h4 className="font-semibold text-gray-900 mb-1 group-hover:text-emerald-700 transition-colors">{task.title}</h4>
      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium border ${statusStyles[task.status] || statusStyles.Todo}`}
          >
            {task.status}
          </span>
          {assignedToId && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-medium border border-emerald-200">
                {getUserInitial(task.assignedTo)}
              </div>
              <span className="text-xs text-gray-600">
                {assignedToEmail || 'Assigned'}
              </span>
            </div>
          )}
        </div>
        {task.dueDate && (
          <span className={`text-xs font-medium flex items-center gap-1 ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
            <Calendar className="w-3 h-3" />
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      {!isAssignee && assignedToId !== user?.id && onAssign && (
        <button
          onClick={() => onAssign(task)}
          className="w-full py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
        >
          <User className="w-4 h-4" />
          Assign to me
        </button>
      )}
    </div>
  );
};
