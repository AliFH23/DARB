import api from './axios';

export const loginRequest = (credentials) =>
  api.post('/auth/login', credentials).then((response) => response.data.data);

export const registerRequest = (payload) =>
  api.post('/auth/register', payload).then((response) => response.data.data);

export const logoutRequest = () => api.post('/auth/logout');

export const fetchCurrentUser = () => api.get('/auth/me').then((response) => response.data.data);