import { useState, useEffect, useCallback } from 'react';
import { useProjects, useUsers, useCreateTask, useUpdateTask, useDeleteTask, useAssignTask } from '../hooks/useProjects.js';
import { projectApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { TaskCard } from '../components/tasks/TaskCard.jsx';
import { TaskFormModal } from '../components/tasks/TaskFormModal.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { SkeletonLoader } from '../components/common/SkeletonLoader.jsx';
import toast from 'react-hot-toast';
import { Plus, Search, List } from 'lucide-react';

const STATUS_COLUMNS = ['Todo', 'In Progress', 'In Review', 'Done'];

const statusColors = {
  Todo: 'bg-gray-100 text-gray-700 border border-gray-200',
  'In Progress': 'bg-blue-100 text-blue-700 border border-blue-200',
  'In Review': 'bg-amber-100 text-amber-700 border border-amber-200',
  Done: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
};

export const TasksPage = () => {
  const { user } = useAuth();
  const { data: projects, isLoading: projectsLoading, error: projectsError } = useProjects();
  const { data: users } = useUsers();

  const [tasks, setTasks] = useState([]);
  const [allTasksLoading, setAllTasksLoading] = useState(false);
  const [allTasksError, setAllTasksError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const [editingTask, setEditingTask] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [createTaskProjectId, setCreateTaskProjectId] = useState('');
  const [deleteTaskConfirm, setDeleteTaskConfirm] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  let cancelledRef = { current: false };

  const fetchAllTasks = async () => {
    cancelledRef.current = false;
    if (!projects || projects.length === 0) {
      setTasks([]);
      setAllTasksLoading(false);
      return;
    }
    setAllTasksLoading(true);
    setAllTasksError(null);
    try {
      const taskPromises = projects.map(async (p) => {
        const projectTasks = await projectApi.listTasks(p.id);
        return projectTasks.map((t) => ({
          ...t,
          projectId: p.id,
          projectName: p.name,
        }));
      });
      const results = await Promise.all(taskPromises);
      const allTasks = results.flat();
      if (!cancelledRef.current) {
        setTasks(allTasks);
      }
    } catch (err) {
      if (!cancelledRef.current) {
        setAllTasksError(err.message || 'Failed to load tasks');
      }
    } finally {
      if (!cancelledRef.current) {
        setAllTasksLoading(false);
      }
    }
  };

  const updateTask = useUpdateTask({
    onSuccess: () => {
      toast.success('Task updated successfully');
      fetchAllTasks();
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to update task';
      toast.error(message);
    },
  });

  const createTask = useCreateTask({
    onSuccess: () => {
      toast.success('Task created successfully');
      setShowTaskForm(false);
      setEditingTask(null);
      setCreateTaskProjectId('');
      fetchAllTasks();
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to create task';
      toast.error(message);
    },
  });

  const deleteTaskMutation = useDeleteTask({
    onSuccess: () => {
      toast.success('Task deleted successfully');
      setDeleteTaskConfirm(null);
      fetchAllTasks();
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to delete task';
      toast.error(message);
    },
  });

  const assignTask = useAssignTask({
    onSuccess: () => {
      toast.success('Task assigned successfully');
      fetchAllTasks();
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to assign task';
      toast.error(message);
    },
  });

  useEffect(() => {
    cancelledRef.current = false;
    fetchAllTasks();
    return () => {
      cancelledRef.current = true;
    };
  }, [projects]);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const tasksByStatus = STATUS_COLUMNS.reduce((acc, status) => {
    acc[status] = filteredTasks.filter((t) => t.status === status);
    return acc;
  }, {});

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.id);
    e.dataTransfer.setData('oldStatus', task.status);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (status) => {
    setDragOverStatus(status);
  };

  const handleDragLeave = () => {
    setDragOverStatus(null);
  };

  const handleDrop = useCallback(
    async (e, newStatus) => {
      e.preventDefault();
      setDragOverStatus(null);

      const taskId = e.dataTransfer.getData('taskId');
      const oldStatus = e.dataTransfer.getData('oldStatus');

      if (!taskId || oldStatus === newStatus) return;

      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );

      try {
        await updateTask.mutateAsync({
          projectId: task.projectId,
          taskId: task.id,
          data: { status: newStatus },
        });
      } catch {
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, status: oldStatus } : t))
        );
      }
    },
    [tasks, updateTask]
  );

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleCreateNewTask = () => {
    setEditingTask(null);
    setCreateTaskProjectId(projects?.[0]?.id || '');
    setShowTaskForm(true);
  };

  const handleDeleteTask = (task) => {
    setDeleteTaskConfirm(task);
  };

  const handleConfirmDeleteTask = () => {
    if (!deleteTaskConfirm) return;
    deleteTaskMutation.mutate({
      projectId: deleteTaskConfirm.projectId,
      taskId: deleteTaskConfirm.id,
    });
  };

  const handleAssignTask = async (task) => {
    if (assignTask.isPending) return;
    try {
      await assignTask.mutateAsync({
        projectId: task.projectId,
        taskId: task.id,
        userId: user.id,
      });
    } catch {
      // Error toast handled by useAssignTask onError
    }
  };

  const handleTaskSubmit = async ({ projectId, taskId, data }) => {
    const targetProjectId = taskId
      ? projectId
      : createTaskProjectId || projectId;

    if (taskId) {
      await updateTask.mutateAsync({ projectId: targetProjectId, taskId, data });
    } else {
      await createTask.mutateAsync({ projectId: targetProjectId, data });
    }
  };

  if (projectsLoading || allTasksLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">All Tasks</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-emerald-100 p-4 min-h-[200px]">
              <div className="h-5 w-3/4 mb-2">
                <SkeletonLoader className="h-5 w-3/4" />
              </div>
              <div className="h-4 w-full mb-4">
                <SkeletonLoader className="h-4 w-full" />
              </div>
              {[1, 2, 3].map((j) => (
                <div key={j} className="h-3 w-1/2 mb-3">
                  <SkeletonLoader className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (projectsError || allTasksError) {
    return (
      <ErrorState
        title="Failed to load tasks"
        message={projectsError || allTasksError || 'Unknown error'}
        onRetry={() => {
          window.location.reload();
        }}
      />
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">All Tasks</h1>
        </div>
        <EmptyState
          title="No projects yet"
          description="Create a project first to start managing tasks."
          actionLabel="Create Project"
          icon="📁"
        />
      </div>
    );
  }

  const selectedProject = projects?.find((p) => p.id === createTaskProjectId);
  const createTaskMembers = selectedProject?.members || [];

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Done').length;
  const overdueTasks = tasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Tasks</h1>
          <p className="text-gray-600">
            Manage all your tasks across projects
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-center">
          {projects && projects.length > 0 && (
            <div className="relative flex-1 sm:w-64 w-full">
              <div className="flex items-center gap-2">
                <List className="w-4 h-4 text-gray-400" />
                <label className="block text-xs font-medium text-gray-500">
                  Project (for new task)
                </label>
              </div>
              <select
                value={createTaskProjectId}
                onChange={(e) => setCreateTaskProjectId(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
              >
                <option value="">Select a project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button
            onClick={handleCreateNewTask}
            disabled={!createTaskProjectId && projects && projects.length > 0}
            className="px-4 py-2.5 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {showTaskForm ? 'Close' : '+ New Task'}
          </button>
          <div className="relative flex-1 sm:w-64 w-full">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
          >
            <option value="all">All Status</option>
            {STATUS_COLUMNS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
          >
            <option value="all">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATUS_COLUMNS.map((status) => {
          const columnTasks = tasksByStatus[status];
          const isOver = dragOverStatus === status;

          return (
            <div
              key={status}
              className={`flex flex-col h-full min-h-[400px] border rounded-xl shadow-sm transition-all duration-200 ${
                isOver
                  ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                  : 'bg-white border-gray-100'
              }`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
              onDragEnter={() => handleDragEnter(status)}
              onDragLeave={handleDragLeave}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b rounded-t-xl bg-gray-50">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium border ${statusColors[status]}`}
                  >
                    {status}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {columnTasks.length}
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {columnTasks.length === 0 ? (
                  <div className="h-8 flex items-center justify-center text-gray-400 text-xs italic">
                    &nbsp;
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const assignedToId = typeof task.assignedTo === 'string' ? task.assignedTo : task.assignedTo?.id;
                    const assignedToEmail = typeof task.assignedTo === 'string' ? null : task.assignedTo?.email;

                    return (
                      <TaskCard
                        key={task.id}
                        task={{
                          ...task,
                          assignedTo:
                            typeof task.assignedTo === 'object' && task.assignedTo !== null
                              ? task.assignedTo
                              : assignedToId
                              ? { id: assignedToId, email: assignedToEmail }
                              : null,
                        }}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task)}
                        onUpdate={handleEditTask}
                        onDelete={handleDeleteTask}
                        onAssign={handleAssignTask}
                      />
                    );
                  })
                )}
              </div>

              {columnTasks.length > 0 && (
                <div className="px-4 py-2 border-t bg-gray-50 rounded-b-xl">
                  <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                    <span>{columnTasks.length} task{columnTasks.length !== 1 ? 's' : ''}</span>
                    {completedTasks > 0 && status === 'Done' && (
                      <span className="text-emerald-600">{completedTasks} completed</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Total Tasks</h3>
          <p className="text-2xl font-bold text-gray-900">{totalTasks}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Completed</h3>
          <p className="text-2xl font-bold text-emerald-600">{completedTasks}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Overdue</h3>
          <p className="text-2xl font-bold text-red-600">{overdueTasks}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">Projects</h3>
          <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
        </div>
      </div>

      {showTaskForm && (
        <TaskFormModal
          isOpen={showTaskForm}
          onClose={() => setShowTaskForm(false)}
          onSuccess={handleTaskSubmit}
          task={editingTask}
          projectId={editingTask?.projectId || createTaskProjectId}
          members={
            editingTask
              ? projects?.find((p) => p.id === editingTask.projectId)?.members ||
                users
              : createTaskMembers
          }
          users={users}
        />
      )}

      {deleteTaskConfirm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDeleteTaskConfirm(null)}
          />
          <div className="relative z-50 bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Task</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{deleteTaskConfirm.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteTaskConfirm(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeleteTask}
                disabled={deleteTaskMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-70"
              >
                {deleteTaskMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
