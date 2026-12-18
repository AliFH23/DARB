import api from './axios';
import { unwrap, buildBody } from './helpers';

export const listMyTrucks = (config) => api.get('/trucks/mine', config);

export const createTruck = (payload, file) => unwrap(api.post('/trucks', buildBody(payload, file)));

export const updateTruck = (id, payload, file) => unwrap(api.patch(`/trucks/${id}`, buildBody(payload, file)));

export const deleteTruck = (id) => unwrap(api.delete(`/trucks/${id}`));