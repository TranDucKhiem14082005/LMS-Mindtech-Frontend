import { api, toQuery, unwrap } from '../../../services/api-client.js';

const fileForm = (file) => {
  const form = new FormData();
  form.append('file', file);
  return form;
};

export const listUsers = (params, signal) => api.get(`/users${toQuery(params)}`, { signal });
export const getUser = (id, signal) => api.get(`/users/${id}`, { signal }).then(unwrap);
export const createUser = (body) => api.post('/users', body).then(unwrap);
export const updateUser = (id, body) => api.patch(`/users/${id}`, body).then(unwrap);
export const resetPassword = (id, password) => api.post(`/users/${id}/reset-password`, { password });
export const uploadAvatar = (id, file, options) => api.upload('PUT', `/users/${id}/avatar`, fileForm(file), options).then(unwrap);
export const deleteAvatar = (id) => api.delete(`/users/${id}/avatar`);
export const deleteUser = (id) => api.delete(`/users/${id}`);
