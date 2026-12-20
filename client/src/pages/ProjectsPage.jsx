import { useState } from 'react';
import { useProjects, useDeleteProject, useUpdateProject } from '../hooks/useProjects.js';
import { CreateProjectModal } from '../components/projects/CreateProjectModal.jsx';
import { ProjectCard } from '../components/projects/ProjectCard.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import { SkeletonLoader } from '../components/common/SkeletonLoader.jsx';
import toast from 'react-hot-toast';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';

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

  const updateProject = useUpdateProject({
    onSuccess: () => {
      toast.success('Project updated successfully');
      refetchProjects();
    },
    onError: (error) => {
      const message =
        error.response?.data?.error?.message || 'Failed to update project';
      toast.error(message);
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
          <Button onClick={() => setShowCreateModal(true)}>
            + New Project
          </Button>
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
        {showCreateModal && (
          <CreateProjectModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => refetchProjects()}
          />
        )}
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
          <Button onClick={() => setShowCreateModal(true)}>
            + New Project
          </Button>
        </div>
        <div className="relative">
          <Input
            label="Search projects"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects..."
          />
        </div>
        <EmptyState
          title="No projects found"
          description={searchTerm ? 'Try adjusting your search' : "Create your first project to get started."}
          actionLabel="Create Project"
          icon="📁"
          action={() => setShowCreateModal(true)}
        />
        {showCreateModal && (
          <CreateProjectModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => refetchProjects()}
          />
        )}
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
        <Button onClick={() => setShowCreateModal(true)}>
          + New Project
        </Button>
      </div>

      <div className="relative">
        <Input
          label="Search projects"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search projects..."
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
                updateProject.mutate({
                  projectId: p.id,
                  data: { name: newName.trim() },
                });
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
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative z-50 bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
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
