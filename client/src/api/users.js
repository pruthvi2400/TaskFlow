import api from './axios';

export const userApi = {
  list: () => api.get('/users').then((r) => r.data.data.users),
};
