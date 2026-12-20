import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export const ProjectCard = ({ project, onDelete, onUpdate }) => {
  const { user } = useAuth();
  const memberCount = project.members?.length || 0;
  const isOwner = project.owner?.id === user?.id;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
          {project.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex items-center gap-2">
          {isOwner && (
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Owner</span>
          )}
          <button
            onClick={() => onUpdate(project)}
            className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
            aria-label="Edit project"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(project)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Delete project"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-1">{project.name}</h3>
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

      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
          style={{ width: '0%' }}
        />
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
