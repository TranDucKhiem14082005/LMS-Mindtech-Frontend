import { api, toQuery } from '../../../services/api-client.js';

export const listAuditLogs = (params, signal) => api.get(`/audit-logs${toQuery(params)}`, { signal });
