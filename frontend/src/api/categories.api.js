import api from './axios';
import { compact, unwrap } from './helpers';

export const listCategories = (params, config) => api.get('/categories', { params: compact(params), ...config });

export const createCategory = (payload) => unwrap(api.post('/categories', payload));

export const updateCategory = (id, payload) => unwrap(api.patch(`/categories/${id}`, payload));

export const deleteCategory = (id) => unwrap(api.delete(`/categories/${id}`));