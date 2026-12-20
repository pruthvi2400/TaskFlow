import { useState } from 'react';
import { useProjects, useDeleteProject } from '../hooks/useProjects.js';
import { CreateProjectModal } from '../components/projects/CreateProjectModal.jsx';
import { ProjectCard } from '../components/projects/ProjectCard.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { SkeletonLoader } from '../components/common/SkeletonLoader.jsx';
import toast from 'react-hot-toast';

export const ProjectsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const {
    data: projects,
    isLoading: projectsLoading,
    error: projectsError,
    refetch: refetchProjects,
  } = useProjects();

  const deleteProject = useDeleteProject({
    onSuccess: () => {
      toast.success('Project deleted successfully');
      refetchProjects();
      setDeleteConfirm(null);
    },
    onError: (error) => {
      const message =
        error.response?.data?.error?.message || 'Failed to delete project';
      toast.error(message);
      setDeleteConfirm(null);
    },
  });

  const filteredProjects = (projects || []).filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (project) => {
    setDeleteConfirm(project);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    deleteProject.mutate(deleteConfirm.id);
  };

  if (projectsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <button
            className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors"
            onClick={() => setShowCreateModal(true)}
          >
            + New Project
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 min-h-[200px]">
              <SkeletonLoader className="h-8 w-3/4 mb-2" />
              <SkeletonLoader className="h-4 w-full mb-4" />
              <SkeletonLoader className="h-4 w-1/2 mb-2" />
              <SkeletonLoader className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (projectsError) {
    return (
      <ErrorState
        title="Failed to load projects"
        message={projectsError.message || 'Unknown error'}
        onRetry={() => refetchProjects()}
      />
    );
  }

  if (filteredProjects.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <button
            className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors"
            onClick={() => setShowCreateModal(true)}
          >
            + New Project
          </button>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
        </div>
        <EmptyState
          title="No projects found"
          description={searchTerm ? 'Try adjusting your search' : "Create your first project to get started."}
          actionLabel="Create Project"
          icon="📁"
          action={() => setShowCreateModal(true)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600">
            Manage your projects and team collaboration
          </p>
        </div>
        <button
          className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-sm font-medium hover:bg-emerald-800 transition-colors"
          onClick={() => setShowCreateModal(true)}
        >
          + New Project
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onDelete={handleDelete}
            onUpdate={(p) => {
              const newName = prompt('Enter new project name:', p.name);
              if (newName && newName.trim()) {
                // Will be handled by edit in project details
              }
            }}
          />
        ))}
      </div>

      {showCreateModal && (
        <CreateProjectModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => refetchProjects()}
        />
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Delete Project
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{deleteConfirm.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={deleteProject.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-70"
              >
                {deleteProject.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
