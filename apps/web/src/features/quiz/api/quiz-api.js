import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const getQuiz = (lessonId, signal) => api.get(`/lessons/${lessonId}/quiz`, { signal }).then(unwrap);
export const submitAttempt = (lessonId, answers) => api.post(`/lessons/${lessonId}/attempts`, { answers }).then(unwrap);
export const listAttempts = (lessonId, studentId, signal) => api.get(`/lessons/${lessonId}/attempts${toQuery({ studentId })}`, { signal }).then(unwrap);
export const answerImageUrl = (attemptId, position) => `/api/v1/attempts/${attemptId}/answers/${position}/image`;
export const getAttempt = (id, signal) => api.get(`/attempts/${id}`, { signal }).then(unwrap);
