import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useProjects } from '../hooks/useProjects.js';
import { projectApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { SkeletonLoader } from '../components/common/SkeletonLoader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { ErrorState } from '../components/common/ErrorState.jsx';
import {
  LayoutDashboard,
  CheckCircle,
  AlertCircle,
  Clock,
} from 'lucide-react';

const statColors = {
  total: { bg: 'bg-blue-50', border: 'border-blue-100' },
  completed: { bg: 'bg-emerald-50', border: 'border-emerald-100' },
  pending: { bg: 'bg-amber-50', border: 'border-amber-100' },
  overdue: { bg: 'bg-red-50', border: 'border-red-100' },
};

const statIcons = {
  total: LayoutDashboard,
  completed: CheckCircle,
  pending: Clock,
  overdue: AlertCircle,
};

const StatCard = ({ title, value, color, Icon: IconComponent, trend }) => {
  const { bg, border } = statColors[color] || statColors.total;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend !== undefined && (
            <p className={`text-xs font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-600'} mt-1 flex items-center gap-1`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% vs last period
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${bg} ${border}`}>
          <IconComponent className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};

export const Dashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: projects, isLoading: projectsLoading, error: projectsError } = useProjects();

  const [allTasks, setAllTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState(null);

  useEffect(() => {
    if (!projects || projects.length === 0) {
      setAllTasks([]);
      setTasksLoading(false);
      return;
    }

    setTasksLoading(true);
    setTasksError(null);

    const fetchTasks = async () => {
      try {
        const taskPromises = projects.map((p) =>
          projectApi.listTasks?.(p.id) || Promise.resolve([])
        );
        const results = await Promise.all(taskPromises);
        const tasks = results.flat();
        setAllTasks(tasks);
      } catch (err) {
        setTasksError(err.message || 'Failed to load tasks');
      } finally {
        setTasksLoading(false);
      }
    };

    fetchTasks();
  }, [projects]);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const totalProjects = projects?.length || 0;
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === 'Done').length;
  const overdueTasks = allTasks.filter(
    (t) =>
      t.dueDate && new Date(t.dueDate) < todayStart && t.status !== 'Done'
  ).length;

  const recentProjects = (projects || [])
    .slice(0, 5)
    .map((p) => ({
      ...p,
      memberCount: p.members?.length || 0,
    }));

  const upcomingDeadlines = allTasks
    .filter(
      (t) =>
        t.dueDate &&
        new Date(t.dueDate) >= todayStart &&
        new Date(t.dueDate) <= weekFromNow &&
        t.status !== 'Done'
    )
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  if (projectsLoading || tasksLoading) {
    return (
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
              <SkeletonLoader className="h-8 w-3/4 mb-2" />
              <SkeletonLoader className="h-4 w-1/2" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6 min-h-[200px]">
              <SkeletonLoader className="h-20 w-full mb-4" />
              <SkeletonLoader className="h-4 w-full mb-2" />
              <SkeletonLoader className="h-4 w-3/4" />
              <SkeletonLoader className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (projectsError || tasksError) {
    return (
      <ErrorState
        title="Failed to load dashboard"
        message={projectsError || tasksError || 'Unknown error'}
        onRetry={() => {
          queryClient.invalidateQueries({ queryKey: [['projects', 'list']] });
        }}
      />
    );
  }

  if (totalProjects === 0) {
    return (
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        </div>
        <EmptyState
          title="No projects yet"
          description="Create your first project to get started tracking tasks and collaborating with your team."
          actionLabel="Create Project"
          icon="📁"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user?.email?.split('@')[0] || 'User'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="font-medium">Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Projects"
          value={totalProjects}
          color="total"
          Icon={statIcons.total}
        />
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          color="pending"
          Icon={statIcons.pending}
        />
        <StatCard
          title="Completed"
          value={completedTasks}
          color="completed"
          Icon={statIcons.completed}
        />
        <StatCard
          title="Overdue"
          value={overdueTasks}
          color="overdue"
          Icon={statIcons.overdue}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Recent Projects</h3>
            <a
              href="/projects"
              className="text-sm font-medium text-emerald-700 hover:text-emerald-600"
            >
              View all →
            </a>
          </div>
          <div className="space-y-3">
            {recentProjects.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer group"
                onClick={() => {}}
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-medium">
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 group-hover:text-emerald-700 transition-colors">{p.name}</h4>
                  <p className="text-sm text-gray-500">
                    {p.memberCount} member{p.memberCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-xs font-medium text-gray-400">
                  {new Date(p.updatedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-emerald-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Upcoming Deadlines</h3>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-gray-400 text-sm">
              No upcoming deadlines
            </div>
          ) : (
            <ul className="space-y-3">
              {upcomingDeadlines.map((t) => {
                const dueDate = new Date(t.dueDate);
                const isOverdue = dueDate < todayStart && t.status !== 'Done';
                return (
                  <li key={t.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50">
                    <span className="text-xs font-medium px-2 py-1 rounded-full ${
                      t.priority === 'Urgent'
                        ? 'bg-red-100 text-red-700'
                        : t.priority === 'High'
                        ? 'bg-amber-100 text-amber-700'
                        : t.priority === 'Medium'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }">
                      {t.priority}
                    </span>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900">{t.title}</h4>
                      <p className="text-xs text-gray-500">
                        Due {dueDate.toLocaleDateString()}
                        {isOverdue ? ' • Overdue' : ''}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
