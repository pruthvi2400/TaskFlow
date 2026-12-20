import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Edit2, Trash2 } from 'lucide-react';

export const ProjectCard = ({ project, onDelete, onUpdate }) => {
  const { user } = useAuth();
  const memberCount = project.members?.length || 0;
  const isOwner = project.owner?.id === user?.id;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 hover:shadow-md transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
          {project.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex items-center gap-2">
          {isOwner && (
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Owner</span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onUpdate(project);
            }}
            className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
            aria-label="Edit project"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(project);
            }}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Delete project"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-emerald-700 transition-colors">{project.name}</h3>
      {project.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{project.description}</p>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>{memberCount} member{memberCount !== 1 ? 's' : ''}</span>
        </div>
        <span className="text-xs font-medium text-gray-400">
          {new Date(project.updatedAt).toLocaleDateString()}
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        <Link
          to={`/projects/${project.id}`}
          className="flex-1 py-2.5 bg-emerald-700 text-white text-center text-sm font-medium rounded-lg hover:bg-emerald-800 transition-colors"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};
