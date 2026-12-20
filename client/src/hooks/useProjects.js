import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { projectApi, userApi } from '../api/index.js';

// Query keys
export const projectKeys = {
  all: ['projects'],
  list: () => [...projectKeys.all, 'list'],
  detail: (id) => [...projectKeys.all, 'detail', id],
  tasks: (projectId) => [...projectKeys.detail(projectId), 'tasks'],
  task: (projectId, taskId) => [
    ...projectKeys.detail(projectId),
    'task',
    taskId,
  ],
};

export const userKeys = {
  all: ['users'],
  list: () => [...userKeys.all, 'list'],
};

// --- Queries ---

export const useProjects = () => {
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn: projectApi.list,
    staleTime: 5 * 60 * 1000,
  });
};

export const useProject = (projectId) => {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => projectApi.get(projectId),
    enabled: !!projectId,
  });
};

export const useUsers = () => {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: userApi.list,
    staleTime: 10 * 60 * 1000,
  });
};

// --- Mutations ---

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, data }) => projectApi.update(projectId, data),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
    },
  });
};

export const useAddMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, userId }) => projectApi.addMember(projectId, userId),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
    },
  });
};

export const useRemoveMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, userId }) => projectApi.removeMember(projectId, userId),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.list() });
    },
  });
};

// --- Task Queries ---

export const useTask = (projectId, taskId) => {
  return useQuery({
    queryKey: projectKeys.task(projectId, taskId),
    queryFn: () => projectApi.getTask(projectId, taskId),
    enabled: !!projectId && !!taskId,
  });
};

export const useTasks = (projectId) => {
  return useQuery({
    queryKey: projectKeys.tasks(projectId),
    queryFn: () => projectApi.listTasks(projectId),
    enabled: !!projectId,
  });
};

// --- Task Mutations ---

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, data }) => projectApi.createTask(projectId, data),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.tasks(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, taskId, data }) =>
      projectApi.updateTask(projectId, taskId, data),
    onSuccess: (_, { projectId, taskId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.tasks(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.task(projectId, taskId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
};

export const useDeleteTask = (options = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, taskId }) => projectApi.deleteTask(projectId, taskId),
    onSuccess: (_, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.tasks(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
};

export const useAssignTask = (options = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ projectId, taskId, userId }) =>
      projectApi.assignTask(projectId, taskId, userId),
    onSuccess: (_, { projectId, taskId }) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.tasks(projectId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.task(projectId, taskId) });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      options.onSuccess?.();
    },
    onError: options.onError,
  });
};
