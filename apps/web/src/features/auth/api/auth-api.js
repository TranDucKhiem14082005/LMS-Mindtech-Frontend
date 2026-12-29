import { api, unwrap } from '../../../services/api-client.js';

export const login = (credentials) => api.post('/auth/login', credentials).then(unwrap);
export const register = (body) => api.post('/auth/register', body).then(unwrap);
export const logout = () => api.post('/auth/logout');
export const getSession = () => api.get('/auth/session').then(unwrap);
