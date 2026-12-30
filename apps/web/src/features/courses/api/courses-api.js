import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listCourses = (params, signal) => api.get(`/courses${toQuery(params)}`, { signal });
export const listPublicCourses = (params, signal) => api.get(`/public/courses${toQuery(params)}`, { signal });
export const getCourse = (id, signal) => api.get(`/courses/${id}`, { signal }).then(unwrap);
export const getPublicCourse = (id, signal) => api.get(`/public/courses/${id}`, { signal }).then(unwrap);
export const createCourse = (body) => api.post('/courses', body).then(unwrap);
export const updateCourse = (id, body) => api.patch(`/courses/${id}`, body).then(unwrap);
export const uploadThumbnail = (id, file, options) => {
  const form = new FormData();
  form.append('file', file);
  return api.upload('PUT', `/courses/${id}/thumbnail`, form, options).then(unwrap);
};
export const listTeachers = (courseId, signal) => api.get(`/courses/${courseId}/teachers`, { signal }).then(unwrap);
export const assignTeacher = (courseId, teacherId) => api.post(`/courses/${courseId}/teachers`, { teacherId });
export const updateTeacher = (courseId, teacherId, body) => api.patch(`/courses/${courseId}/teachers/${teacherId}`, body).then(unwrap);
export const revokeTeacher = (courseId, teacherId) => api.delete(`/courses/${courseId}/teachers/${teacherId}`);
export const deleteThumbnail = (id) => api.delete(`/courses/${id}/thumbnail`);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);
