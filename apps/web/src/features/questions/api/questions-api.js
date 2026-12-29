import { api, unwrap } from '../../../services/api-client.js';

export const listQuestions = (lessonId, signal) => api.get(`/lessons/${lessonId}/questions`, { signal }).then(unwrap);
export const createQuestion = (lessonId, body) => api.post(`/lessons/${lessonId}/questions`, body).then(unwrap);
export const updateQuestion = (id, body) => api.patch(`/questions/${id}`, body);
export const deleteQuestion = (id) => api.delete(`/questions/${id}`);
export const orderQuestions = (lessonId, questionIds) => api.put(`/lessons/${lessonId}/questions/order`, { questionIds });
export const uploadQuestionImage = (id, file, options) => {
  const form = new FormData();
  form.append('file', file);
  return api.upload('PUT', `/questions/${id}/image`, form, options).then(unwrap);
};
export const deleteQuestionImage = (id) => api.delete(`/questions/${id}/image`);
export const questionImageUrl = (id, version) => `/api/v1/questions/${id}/image${version ? `?v=${version}` : ''}`;
