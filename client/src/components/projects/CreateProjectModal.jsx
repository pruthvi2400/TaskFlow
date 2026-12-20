import { useState } from 'react';
import { useCreateProject } from '../../hooks/useProjects.js';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';
import { Input } from '../ui/Input.jsx';

export const CreateProjectModal = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  const createProject = useCreateProject();

  const isLoading = createProject.isPending;

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = 'Project name is required';
    else if (name.length > 200) newErrors.name = 'Name too long';
    if (description.length > 2000) newErrors.description = 'Description too long';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    createProject.mutate(
      { name: name.trim(), description: description.trim() },
      {
        onSuccess: () => {
          toast.success('Project created successfully');
          setName('');
          setDescription('');
          onClose();
          onSuccess?.();
        },
        onError: (error) => {
          const message =
            error.response?.data?.error?.message || 'Failed to create project';
          toast.error(message);
        },
      }
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <div className="relative z-50 bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Create Project</h3>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Project Name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              placeholder="Enter project name"
              disabled={isLoading}
            />
            {errors.name && <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>}

            <Input
              label="Description"
              as="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              placeholder="Project description (optional)"
              rows={3}
              disabled={isLoading}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-600">{errors.description}</p>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-70"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-2.5 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creating...' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
