import api from './axios';
import { unwrap, buildBody } from './helpers';

export const updateProfile = (payload, file) => unwrap(api.patch('/users/me', buildBody(payload, file, 'avatar')));

export const changePassword = (payload) => unwrap(api.patch('/users/me/password', payload));