import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listCourseStudents = (courseId, params, signal) => api.get(`/courses/${courseId}/students${toQuery(params)}`, { signal });
export const listLessonStudents = (lessonId, params, signal) => api.get(`/lessons/${lessonId}/students${toQuery(params)}`, { signal });
export const exportCourseStudents = (courseId, params) => api.download(`/courses/${courseId}/students/export${toQuery(params)}`);
export const exportLessonStats = (courseId, params = {}) => api.download(`/courses/${courseId}/lesson-stats/export${toQuery(params)}`);
export const getCourseProgress = (courseId, studentId, signal) => api.get(`/courses/${courseId}/progress${toQuery({ studentId })}`, { signal }).then(unwrap);
export const getLessonStats = (courseId, classId, signal) => api.get(`/courses/${courseId}/lesson-stats${toQuery({ classId })}`, { signal }).then(unwrap);
