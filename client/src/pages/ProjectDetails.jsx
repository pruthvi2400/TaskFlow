import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useProject,
  useUsers,
  useUpdateProject,
  useDeleteProject,
  useAddMember,
  useRemoveMember,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useAssignTask,
  useTasks,
} from '../hooks/useProjects.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { SkeletonLoader } from '../components/common/SkeletonLoader.jsx';
import { TaskList } from '../components/tasks/TaskList.jsx';
import { TaskFormModal } from '../components/tasks/TaskFormModal.jsx';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button.jsx';
import {
  Edit2,
  Plus,
  Trash2,
  ArrowLeft,
  Users,
  Mail,
  Calendar,
  X,
  List,
} from 'lucide-react';

export const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [showEdit, setShowEdit] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');

  // Task state
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTaskConfirm, setDeleteTaskConfirm] = useState(null);

  const { data: project, isLoading: projectLoading, error: projectError } = useProject(projectId);
  const { data: users, isLoading: usersLoading } = useUsers();
  const {
    data: projectTasks,
    isLoading: tasksLoading,
    error: tasksError,
  } = useTasks(projectId);

  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject({
    onSuccess: () => {
      toast.success('Project deleted successfully');
      navigate('/projects');
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to delete project';
      toast.error(message);
    },
  });
  const addMember = useAddMember();
  const removeMember = useRemoveMember();

  // Task mutations
  const createTask = useCreateTask({
    onSuccess: () => {
      toast.success('Task created successfully');
      setShowTaskForm(false);
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to create task';
      toast.error(message);
    },
  });
  const updateTask = useUpdateTask({
    onSuccess: () => {
      toast.success('Task updated successfully');
      setShowTaskForm(false);
      setEditingTask(null);
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to update task';
      toast.error(message);
    },
  });
  const deleteTask = useDeleteTask({
    onSuccess: () => {
      toast.success('Task deleted successfully');
      setDeleteTaskConfirm(null);
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to delete task';
      toast.error(message);
    },
  });
  const assignTask = useAssignTask({
    onSuccess: () => {
      toast.success('Task assigned successfully');
    },
    onError: (error) => {
      const message = error.response?.data?.error?.message || 'Failed to assign task';
      toast.error(message);
    },
  });

  if (projectLoading || usersLoading || tasksLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Project Details</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 min-h-[300px]">
          <SkeletonLoader className="h-6 w-3/4 mb-4" />
          <SkeletonLoader className="h-4 w-full mb-2" />
          <SkeletonLoader className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (projectError || tasksError) {
    return (
      <ErrorState
        title="Failed to load project"
        message={projectError.message || 'Unknown error'}
        onRetry={() => navigate('/projects')}
      />
    );
  }

  if (!project) {
    return (
      <ErrorState
        title="Project not found"
        message="The requested project does not exist or could not be loaded."
        onRetry={() => navigate('/projects')}
      />
    );
  }

  const tasks = projectTasks || [];
  const isOwner = project.owner === user?.id;
  const ownerMember = project.members?.find((m) => m.role === 'owner');
  const ownerEmail =
    users?.find((u) => u.id === (ownerMember?.user?.id || ownerMember?.user))?.email ||
    'Unknown';
  const memberCount = project.members?.length || 0;

  const handleSave = () => {
    updateProject.mutate(
      { projectId: project.id, data: { name: editName.trim(), description: editDescription.trim() } },
      {
        onSuccess: () => {
          toast.success('Project updated successfully');
          setShowEdit(false);
        },
        onError: (error) => {
          const message = error.response?.data?.error?.message || 'Failed to update project';
          toast.error(message);
        },
      }
    );
  };

  const handleAddMember = () => {
    if (!selectedMemberId) return;
    addMember.mutate(
      { projectId: project.id, userId: selectedMemberId },
      {
        onSuccess: () => {
          toast.success('Member added successfully');
          setSelectedMemberId('');
        },
        onError: (error) => {
          const message = error.response?.data?.error?.message || 'Failed to add member';
          toast.error(message);
        },
      }
    );
  };

  const handleRemoveMember = (userId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    removeMember.mutate(
      { projectId: project.id, userId },
      {
        onSuccess: () => {
          toast.success('Member removed successfully');
        },
        onError: (error) => {
          const message = error.response?.data?.error?.message || 'Failed to remove member';
          toast.error(message);
        },
      }
    );
  };

  const handleDelete = () => {
    setDeleteConfirm(true);
  };

  // Task handlers
  const handleCreateTask = () => {
    setEditingTask(null);
    setShowTaskForm(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleDeleteTask = (task) => {
    setDeleteTaskConfirm(task);
  };

  const handleConfirmDeleteTask = async () => {
    if (!deleteTaskConfirm) return;
    try {
      await deleteTask.mutateAsync({
        projectId: project.id,
        taskId: deleteTaskConfirm.id,
      });
      setDeleteTaskConfirm(null);
    } catch {
      // Error toast handled by useDeleteTask onError
    }
  };

  const handleAssignTask = async (task) => {
    if (assignTask.isPending) return;
    try {
      await assignTask.mutateAsync({
        projectId: project.id,
        taskId: task.id,
        userId: user.id,
      });
    } catch {
      // Error toast handled by useAssignTask onError
    }
  };

  const handleTaskSubmit = async ({ projectId: pid, taskId, data }) => {
    if (taskId) {
      await updateTask.mutateAsync({ projectId: pid, taskId, data });
    } else {
      await createTask.mutateAsync({ projectId: pid, data });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-gray-600">{project.description || 'No description'}</p>
        </div>
        <div className="flex gap-3">
          {isOwner && (
            <Button variant="ghost" size="sm" onClick={() => {
              setEditName(project.name);
              setEditDescription(project.description || '');
              setShowEdit(true);
            }}>
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
          <Button onClick={handleCreateTask}>
            <Plus className="w-4 h-4 mr-2" />
            + Task
          </Button>
          <Button variant="danger" size="sm" onClick={handleDelete}>
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/projects')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-bold text-gray-900">Project Members</h3>
              <span className="text-sm font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full ml-2">
                {memberCount} members
              </span>
            </div>
            {isOwner && (
              <Button variant="ghost" size="sm" onClick={handleCreateTask}>
                <Plus className="w-4 h-4 mr-2" />
                + Add Task
              </Button>
            )}
          </div>

          {memberCount === 0 ? (
            <EmptyState title="No members" icon="👥" />
          ) : (
            <div className="space-y-3">
              {project.members.map((m) => {
                const memberUser = users?.find((u) => u.id === m.user?.id || u.id === m.user);
                return (
                  <div key={m.user?.id || m.user} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-medium text-sm">
                        {memberUser?.email?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{memberUser?.email || 'Unknown user'}</p>
                        <p className="text-xs text-gray-500 capitalize">{m.role}</p>
                      </div>
                    </div>
                    {m.role === 'owner' && (
                      <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Owner</span>
                    )}
                    {isOwner && m.role !== 'owner' && (
                      <button
                        onClick={() => handleRemoveMember(m.user?.id || m.user)}
                        className="text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {isOwner && users && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Add Member
              </h4>
              <div className="flex gap-3">
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                >
                  <option value="">Select a user</option>
                  {users
                    .filter((u) => !project.members.some((m) => (m.user?.id || m.user) === u.id))
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.email}
                      </option>
                    ))}
                </select>
                <Button
                  onClick={handleAddMember}
                  disabled={!selectedMemberId || addMember.isPending}
                  className="px-4 py-2.5 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70"
                >
                  {addMember.isPending ? 'Adding...' : 'Add'}
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-emerald-100 p-6 mt-6 lg:mt-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <List className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-bold text-gray-900">Tasks ({tasks.length})</h3>
            </div>
          </div>
          <TaskList
            tasks={tasks}
            onUpdate={handleEditTask}
            onDelete={handleDeleteTask}
            onAssign={handleAssignTask}
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            Project Info
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="w-24 text-sm font-medium text-gray-500">Owner</span>
              <span className="text-sm text-gray-900">{ownerEmail}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-24 text-sm font-medium text-gray-500">Created</span>
              <span className="text-sm text-gray-900">
                {new Date(project.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-24 text-sm font-medium text-gray-500">Last Updated</span>
              <span className="text-sm text-gray-900">
                {new Date(project.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowEdit(false)} />
          <div className="relative z-50 bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Edit Project</h3>
              <button
                onClick={() => setShowEdit(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3 pt-6">
                <button
                  onClick={() => setShowEdit(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateProject.isPending}
                  className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70"
                >
                  {updateProject.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteConfirm(false)} />
          <div className="relative z-50 bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Project</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{project.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteProject.mutate(project.id);
                  setDeleteConfirm(false);
                }}
                disabled={deleteProject.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-70"
              >
                {deleteProject.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTaskConfirm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteTaskConfirm(null)} />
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
                disabled={deleteTask.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-70"
              >
                {deleteTask.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showTaskForm && (
        <TaskFormModal
          isOpen={showTaskForm}
          onClose={() => setShowTaskForm(false)}
          onSuccess={handleTaskSubmit}
          task={editingTask}
          projectId={project.id}
          members={project.members}
          users={users}
        />
      )}
    </div>
  );
};
