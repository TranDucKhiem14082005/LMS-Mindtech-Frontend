import { api, unwrap } from '../../../services/api-client.js';

export const listQuestions = (lessonId, signal) => api.get(`/lessons/${lessonId}/questions`, { signal }).then(unwrap);
export const createQuestion = (lessonId, body) => api.post(`/lessons/${lessonId}/questions`, body);
export const updateQuestion = (id, body) => api.patch(`/questions/${id}`, body);
export const deleteQuestion = (id) => api.delete(`/questions/${id}`);
export const orderQuestions = (lessonId, questionIds) => api.put(`/lessons/${lessonId}/questions/order`, { questionIds });
