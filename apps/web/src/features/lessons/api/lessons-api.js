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
const filesForm = (files, values = {}) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(values)) form.append(name, value);
  for (const file of files) form.append('file', file);
  return form;
};
export const createLessonFromFiles = (courseId, files, { name: title, ...options }) => api.upload('POST', `/courses/${courseId}/lessons/from-slides`, filesForm(files, { title }), options).then(unwrap);
export const addDeck = (lessonId, section, files, { name, ...options }) => api.upload('POST', `/lessons/${lessonId}/slide-decks`, filesForm(files, { section, name }), options).then(unwrap);
export const replaceDeck = (id, files, options) => api.upload('PUT', `/slide-decks/${id}/files`, filesForm(files), options).then(unwrap);
export const renameDeck = (id, name) => api.patch(`/slide-decks/${id}`, { name }).then(unwrap);
export const retryDeck = (id) => api.post(`/slide-decks/${id}/retry`).then(unwrap);
export const deleteDeck = (id) => api.delete(`/slide-decks/${id}`);
export const orderDecks = (lessonId, section, deckIds) => api.put(`/lessons/${lessonId}/slide-decks/order`, { section, deckIds });
export const slideUrl = (deckId, number) => `/api/v1/slide-decks/${deckId}/slides/${number}`;
export const deckPdfUrl = (deckId, isDownload) => `/api/v1/slide-decks/${deckId}/pdf${isDownload ? '?download=1' : ''}`;
export const assetUrl = (id) => `/api/v1/assets/${id}/content`;
