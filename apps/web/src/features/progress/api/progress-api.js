import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listCourseStudents = (courseId, params, signal) => api.get(`/courses/${courseId}/students${toQuery(params)}`, { signal });
export const getCourseProgress = (courseId, studentId, signal) => api.get(`/courses/${courseId}/progress${toQuery({ studentId })}`, { signal }).then(unwrap);
export const getLessonStats = (courseId, signal) => api.get(`/courses/${courseId}/lesson-stats`, { signal }).then(unwrap);
