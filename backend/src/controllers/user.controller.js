import * as userService from '../services/user.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { toPublicUrl, deleteUploadedFile } from '../utils/files.js';
import { clearAuthCookies } from '../utils/cookies.js';

export const updateProfile = async (req, res) => {
  try {
    const user = await userService.updateProfile(req.user.id, req.body, toPublicUrl(req.file));
    sendSuccess(res, { message: 'Profile updated', data: user });
  } catch (error) {
    await deleteUploadedFile(toPublicUrl(req.file));
    throw error;
  }
};

export const changePassword = async (req, res) => {
  await userService.changePassword(req.user.id, req.body);
  clearAuthCookies(res);
  sendSuccess(res, { message: 'Password changed. Please log in again.' });
};