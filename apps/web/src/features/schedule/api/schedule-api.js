import { api, unwrap } from '../../../services/api-client.js';

export const getCalendar = ({ from, to, classId }, signal) =>
  api.get(`/calendar?${new URLSearchParams({ from, to, ...(classId && { classId }) })}`, { signal }).then(unwrap);
export const getSchedule = (classId, signal) => api.get(`/classes/${classId}/schedule`, { signal }).then(unwrap);
export const saveSchedule = (classId, slots) => api.put(`/classes/${classId}/schedule`, { slots }).then(unwrap);
export const createChange = (classId, body) => api.post(`/classes/${classId}/session-changes`, body).then(unwrap);
export const updateExtra = (classId, changeId, body) => api.put(`/classes/${classId}/session-changes/${changeId}`, body);
export const deleteChange = (classId, changeId) => api.delete(`/classes/${classId}/session-changes/${changeId}`);
