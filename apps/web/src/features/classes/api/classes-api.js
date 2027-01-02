import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listClasses = (courseId, signal) => api.get(`/courses/${courseId}/classes`, { signal }).then(unwrap);
export const searchClasses = (params, signal) => api.get(`/classes${toQuery(params)}`, { signal });
export const getClass = (id, signal) => api.get(`/classes/${id}`, { signal }).then(unwrap);
export const createClass = (courseId, body) => api.post(`/courses/${courseId}/classes`, body).then(unwrap);
export const updateClass = (id, body) => api.patch(`/classes/${id}`, body).then(unwrap);
export const deleteClass = (id) => api.delete(`/classes/${id}`);
