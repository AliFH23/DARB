import api from './axios';
import { compact } from './helpers';

export const listCategories = (params, config) => api.get('/categories', { params: compact(params), ...config });