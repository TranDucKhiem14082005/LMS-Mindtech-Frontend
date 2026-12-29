import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listConsultations = (params, signal) => api.get(`/consultation-requests${toQuery(params)}`, { signal });
export const updateConsultation = (id, body) => api.patch(`/consultation-requests/${id}`, body).then(unwrap);
