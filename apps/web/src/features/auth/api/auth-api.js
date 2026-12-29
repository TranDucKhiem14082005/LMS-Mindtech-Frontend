import { api, unwrap } from '../../../services/api-client.js';

export const login = (credentials) => api.post('/auth/login', credentials).then(unwrap);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/me').then(unwrap);
