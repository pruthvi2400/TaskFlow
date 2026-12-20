import { TaskCard } from './TaskCard.jsx';
import { EmptyState } from '../common/EmptyState.jsx';

export const TaskList = ({
  tasks,
  onUpdate,
  onDelete,
  onAssign,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-emerald-100 p-5 min-h-[120px]">
            <div className="h-4 w-3/4 mb-2 bg-emerald-100 animate-pulse rounded" />
            <div className="h-3 w-full mb-2 bg-emerald-100 animate-pulse rounded" />
            <div className="h-3 w-1/2 bg-emerald-100 animate-pulse rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks yet"
        description="Create your first task to get started."
        icon="✅"
      />
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onAssign={onAssign}
        />
      ))}
    </div>
  );
};
