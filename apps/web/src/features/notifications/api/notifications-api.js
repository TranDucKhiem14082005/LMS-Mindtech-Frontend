import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listNotifications = (params, signal) => api.get(`/notifications${toQuery(params)}`, { signal });
export const getUnreadCount = (signal) => api.get('/notifications/unread-count', { signal }).then((body) => unwrap(body).count);
export const markRead = (id) => api.post(`/notifications/${id}/read`).then(unwrap);
export const markAllRead = () => api.post('/notifications/read-all');
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);
export const deleteReadNotifications = () => api.delete('/notifications/read');
