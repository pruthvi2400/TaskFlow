import { useState } from 'react';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { Input } from '../ui/Input.jsx';

export const TaskFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  task,
  projectId,
  members,
  users,
}) => {
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium',
    status: task?.status || 'Todo',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    assignedTo:
      typeof task?.assignedTo === 'string'
        ? task.assignedTo
        : task?.assignedTo?.id || '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Task title is required';
    else if (formData.title.length > 200) newErrors.title = 'Title too long';
    if (formData.description.length > 2000)
      newErrors.description = 'Description too long';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const getUserEmail = (userId) => {
    if (!userId) return null;
    const user = users?.find((u) => u.id === userId);
    return user ? user.email : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate
        ? new Date(formData.dueDate).toISOString()
        : null,
      assignedTo: formData.assignedTo || null,
    };

    try {
      if (task) {
        await onSuccess({
          projectId,
          taskId: task.id,
          data: payload,
        });
      } else {
        await onSuccess({ projectId, data: payload });
      }
      setFormData({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Todo',
        dueDate: '',
        assignedTo: '',
      });
      onClose();
    } catch (error) {
      const message =
        error.response?.data?.error?.message || 'Failed to save task';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const availableMembers = members?.filter(
    (m) => m.user?.id || m.user
  ) || [];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-50 bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">
            {task ? 'Edit Task' : 'Create Task'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Title"
            type="text"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            error={errors.title}
            placeholder="Enter task title"
          />

          <Input
            label="Description"
            as="textarea"
            name="description"
            value={formData.description}
            onChange={handleChange}
            error={errors.description}
            placeholder="Task description (optional)"
            rows={3}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Priority"
              as="select"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </Input>
            <Input
              label="Status"
              as="select"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="In Review">In Review</option>
              <option value="Done">Done</option>
            </Input>
          </div>

          <Input
            label="Due Date"
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
          />

          {availableMembers.length > 0 && (
            <Input
              label="Assignee"
              as="select"
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
            >
              <option value="">Unassigned</option>
              {availableMembers.map((m) => {
                const memberId = m.user?.id || m.user;
                const memberEmail = getUserEmail(memberId) || 'Unknown';
                return (
                  <option key={memberId} value={memberId}>
                    {memberEmail}
                  </option>
                );
              })}
            </Input>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-70"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? task ? 'Saving...' : 'Creating...'
                : task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
