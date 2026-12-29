import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listEnrollments = (params, signal) => api.get(`/enrollments${toQuery(params)}`, { signal });
export const createEnrollment = (body) => api.post('/enrollments', body).then(unwrap);
// body: { status, classId? } để đổi trạng thái, hoặc { classId } để xếp, đổi, bỏ lớp (null).
export const updateEnrollment = (id, body) => api.patch(`/enrollments/${id}`, body).then(unwrap);
export const transferEnrollment = (id, body) => api.post(`/enrollments/${id}/transfer`, body).then(unwrap);
export const listMyEnrollments = (signal) => api.get('/me/enrollments', { signal }).then(unwrap);
export const requestEnrollment = (courseId) => api.post('/me/enrollments', { courseId }).then(unwrap);
export const deleteEnrollment = (id) => api.delete(`/enrollments/${id}`);
