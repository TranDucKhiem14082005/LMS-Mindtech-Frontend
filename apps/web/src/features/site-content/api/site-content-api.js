import { api, unwrap } from '../../../services/api-client.js';

export const listSiteSections = (signal) => api.get('/site-content', { signal }).then(unwrap);
export const saveSiteSection = (key, content) => api.put(`/site-content/${key}`, content).then(unwrap);
export const saveSiteEnglish = (key, texts) => api.put(`/site-content/${key}/translations/en`, texts).then(unwrap);
export const resetSiteSection = (key) => api.delete(`/site-content/${key}`);
export const uploadSiteImage = (file, options) => {
  const form = new FormData();
  form.append('file', file);
  return api.upload('POST', '/site-images', form, options).then(unwrap);
};
