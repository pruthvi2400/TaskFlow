import api from './axios';

export const projectApi = {
  list: () => api.get('/projects').then((r) => r.data.data.projects),

  create: (data) => api.post('/projects', data).then((r) => r.data.data.project),

  get: (projectId) => api.get(`/projects/${projectId}`).then((r) => r.data.data.project),

  update: (projectId, data) =>
    api.put(`/projects/${projectId}`, data).then((r) => r.data.data.project),

  remove: (projectId) => api.delete(`/projects/${projectId}`).then((r) => r.data),

  addMember: (projectId, userId) =>
    api.post(`/projects/${projectId}/members`, { userId }).then((r) => r.data.data.project),

  removeMember: (projectId, userId) =>
    api.delete(`/projects/${projectId}/members/${userId}`).then((r) => r.data.data.project),

  listTasks: (projectId) =>
    api.get(`/projects/${projectId}/tasks`).then((r) => r.data.data.tasks),

  createTask: (projectId, data) =>
    api.post(`/projects/${projectId}/tasks`, data).then((r) => r.data.data.task),

  getTask: (projectId, taskId) =>
    api.get(`/projects/${projectId}/tasks/${taskId}`).then((r) => r.data.data.task),

  updateTask: (projectId, taskId, data) =>
    api
      .put(`/projects/${projectId}/tasks/${taskId}`, data)
      .then((r) => r.data.data.task),

  deleteTask: (projectId, taskId) =>
    api.delete(`/projects/${projectId}/tasks/${taskId}`).then((r) => r.data),

  assignTask: (projectId, taskId, userId) =>
    api
      .post(`/projects/${projectId}/tasks/${taskId}/assign`, { assigneeId: userId })
      .then((r) => r.data.data.task),
};
