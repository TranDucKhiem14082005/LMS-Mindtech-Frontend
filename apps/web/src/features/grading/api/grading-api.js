import { api, toQuery, unwrap } from '../../../services/api-client.js';

export const listEssays = (params, signal) => api.get(`/essays${toQuery(params)}`, { signal });
export const gradeEssay = ({ attemptId, position }, body) => api.put(`/attempts/${attemptId}/answers/${position}/grade`, body).then(unwrap);
