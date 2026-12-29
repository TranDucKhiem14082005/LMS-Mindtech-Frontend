import { api, unwrap } from '../../../services/api-client.js';

export const listPrograms = (signal) => api.get('/programs', { signal }).then(unwrap);
export const createProgram = (body) => api.post('/programs', body).then(unwrap);
export const updateProgram = (id, body) => api.patch(`/programs/${id}`, body).then(unwrap);
export const deleteProgram = (id) => api.delete(`/programs/${id}`);
export const orderPrograms = (programIds) => api.put('/programs/order', { programIds }).then(unwrap);
export const orderProgramCourses = (programId, courseIds) => api.put(`/programs/${programId}/courses/order`, { courseIds });
