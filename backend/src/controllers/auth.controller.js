import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { setAuthCookies, clearAuthCookies, REFRESH_COOKIE } from '../utils/cookies.js';

export const register = async (req, res) => {
  const { user, tokens } = await authService.register(req.body);
  setAuthCookies(res, tokens);
  sendSuccess(res, { statusCode: 201, message: 'Account created successfully', data: user });
};

export const login = async (req, res) => {
  const { user, tokens } = await authService.login(req.body);
  setAuthCookies(res, tokens);
  sendSuccess(res, { message: 'Logged in successfully', data: user });
};

export const refresh = async (req, res) => {
  try {
    const { user, tokens } = await authService.refresh(req.cookies?.[REFRESH_COOKIE]);
    setAuthCookies(res, tokens);
    sendSuccess(res, { message: 'Session refreshed', data: user });
  } catch (error) {
    clearAuthCookies(res);
    throw error;
  }
};

export const logout = async (req, res) => {
  await authService.logout(req.cookies?.[REFRESH_COOKIE]);
  clearAuthCookies(res);
  sendSuccess(res, { message: 'Logged out successfully' });
};

export const me = async (req, res) => {
  const user = await authService.getMe(req.user.id);
  sendSuccess(res, { message: 'Current user fetched', data: user });
};