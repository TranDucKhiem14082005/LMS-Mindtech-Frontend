import { api, unwrap } from '../../../services/api-client.js';

export const getDashboard = (signal) => api.get('/dashboard', { signal }).then(unwrap);
