import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listEnrollments = (params, signal) => api.get(`/enrollments${toQuery(params)}`, { signal });
export const createEnrollment = (body) => api.post('/enrollments', body).then(unwrap);
export const updateEnrollment = (id, status) => api.patch(`/enrollments/${id}`, { status }).then(unwrap);
export const listMyEnrollments = (signal) => api.get('/me/enrollments', { signal }).then(unwrap);
export const requestEnrollment = (courseId) => api.post('/me/enrollments', { courseId }).then(unwrap);
export const deleteEnrollment = (id) => api.delete(`/enrollments/${id}`);
