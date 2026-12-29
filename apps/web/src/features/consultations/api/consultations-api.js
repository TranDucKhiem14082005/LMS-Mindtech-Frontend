import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listConsultations = (params, signal) => api.get(`/consultation-requests${toQuery(params)}`, { signal });
export const updateConsultation = (id, body) => api.patch(`/consultation-requests/${id}`, body).then(unwrap);
export const createConsultation = (body) => api.post('/consultation-requests', body).then(unwrap);
export const deleteConsultation = (id) => api.delete(`/consultation-requests/${id}`);
