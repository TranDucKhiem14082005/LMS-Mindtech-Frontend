import { api, unwrap } from '../../../services/api-client.js';

export const updateProfile = (body) => api.patch('/me', body).then(unwrap);
export const updateSettings = (body) => api.patch('/me/settings', body).then(unwrap);
export const changePassword = (body) => api.post('/me/change-password', body);
export const logoutOthers = () => api.post('/me/logout-others').then(unwrap);
export const deleteMyAvatar = () => api.delete('/me/avatar');
export const uploadMyAvatar = (file, options) => {
  const form = new FormData();
  form.append('file', file);
  return api.upload('PUT', '/me/avatar', form, options).then(unwrap);
};
