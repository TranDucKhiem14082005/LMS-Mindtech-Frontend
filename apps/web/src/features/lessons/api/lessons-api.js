import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listLessons = (courseId, classId, signal) => api.get(`/courses/${courseId}/lessons${toQuery({ classId })}`, { signal }).then(unwrap);
export const createLesson = (courseId, body) => api.post(`/courses/${courseId}/lessons`, body).then(unwrap);
export const orderLessons = (courseId, lessonIds) => api.put(`/courses/${courseId}/lessons/order`, { lessonIds }).then(unwrap);
export const getLesson = (id, signal) => api.get(`/lessons/${id}`, { signal }).then(unwrap);
export const updateLesson = (id, body) => api.patch(`/lessons/${id}`, body).then(unwrap);
export const deleteLesson = (id) => api.delete(`/lessons/${id}`);
export const openLesson = (classId, lessonId) => api.post(`/classes/${classId}/lessons/${lessonId}/open`).then(unwrap);
export const openLessons = (courseId, body) => api.post(`/courses/${courseId}/lessons/open`, body).then(unwrap);
export const closeLesson = (classId, lessonId) => api.post(`/classes/${classId}/lessons/${lessonId}/close`).then(unwrap);
export const getLessonHistory = (id, signal) => api.get(`/lessons/${id}/history`, { signal }).then(unwrap);
export const addVideoLink = (lessonId, { name, externalUrl }) =>
  api.post(`/lessons/${lessonId}/assets`, { type: 'video_link', name, externalUrl }).then(unwrap);
export const uploadAsset = (lessonId, file, options) => {
  const form = new FormData();
  form.append('name', file.name);
  form.append('file', file);
  return api.upload('POST', `/lessons/${lessonId}/assets`, form, options).then(unwrap);
};
export const updateAsset = (id, body) => api.patch(`/assets/${id}`, body).then(unwrap);
export const orderAssets = (lessonId, assetIds) => api.put(`/lessons/${lessonId}/assets/order`, { assetIds });
export const deleteAsset = (id) => api.delete(`/assets/${id}`);
const slidesForm = (files, title) => {
  const form = new FormData();
  if (title) form.append('title', title);
  for (const file of files) form.append('file', file);
  return form;
};
export const createLessonFromFiles = (courseId, files, { title, ...options }) => api.upload('POST', `/courses/${courseId}/lessons/from-slides`, slidesForm(files, title), options).then(unwrap);
export const replaceSlides = (lessonId, files, options) => api.upload('PUT', `/lessons/${lessonId}/slides`, slidesForm(files), options).then(unwrap);
export const retrySlides = (lessonId) => api.post(`/lessons/${lessonId}/slides/retry`).then(unwrap);
export const slideUrl = (lessonId, number) => `/api/v1/lessons/${lessonId}/slides/${number}`;
export const assetUrl = (id) => `/api/v1/assets/${id}/content`;
