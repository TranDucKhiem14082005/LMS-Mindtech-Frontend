import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const getSubmissionForm = (lessonId, signal) => api.get(`/lessons/${lessonId}/submission-form`, { signal }).then(unwrap);
export const saveSubmissionForm = (lessonId, body) => api.put(`/lessons/${lessonId}/submission-form`, body).then(unwrap);
export const getMySubmission = (lessonId, signal) => api.get(`/lessons/${lessonId}/submission`, { signal }).then(unwrap);
export const saveDraft = (lessonId, answers, options) => api.put(`/lessons/${lessonId}/submission/draft`, { answers }, options);
export const submitWork = (lessonId, answers) => api.post(`/lessons/${lessonId}/submission`, { answers }).then(unwrap);
export const uploadSubmissionFile = (lessonId, itemId, file, options) => {
  const form = new FormData();
  form.append('file', file);
  return api.upload('POST', `/lessons/${lessonId}/submission/items/${itemId}/files`, form, options).then(unwrap);
};
export const deleteSubmissionFile = (id) => api.delete(`/submission-files/${id}`);
export const submissionFileUrl = (id) => `/api/v1/submission-files/${id}/content`;
export const listSubmissions = (params, signal) => api.get(`/submissions${toQuery(params)}`, { signal });
export const listStudentSubmissions = (lessonId, studentId, signal) => api.get(`/lessons/${lessonId}/submissions${toQuery({ studentId })}`, { signal }).then(unwrap);
export const reviewSubmission = (id, body) => api.put(`/submissions/${id}/review`, body).then(unwrap);
