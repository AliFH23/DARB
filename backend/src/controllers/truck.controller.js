import * as truckService from '../services/truck.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { toPublicUrl, deleteUploadedFile } from '../utils/files.js';

const withUploadCleanup = async (req, action) => {
  try {
    return await action();
  } catch (error) {
    await deleteUploadedFile(toPublicUrl(req.file));
    throw error;
  }
};

export const getMyTrucks = async (req, res) => {
  const trucks = await truckService.listMine(req.user.id);
  sendSuccess(res, { message: 'Trucks fetched', data: trucks });
};

export const createTruck = async (req, res) => {
  const truck = await withUploadCleanup(req, () =>
    truckService.create(req.user.id, req.body, toPublicUrl(req.file)),
  );
  sendSuccess(res, { statusCode: 201, message: 'Truck added', data: truck });
};

export const updateTruck = async (req, res) => {
  const truck = await withUploadCleanup(req, () =>
    truckService.update(req.params.id, req.user.id, req.body, toPublicUrl(req.file)),
  );
  sendSuccess(res, { message: 'Truck updated', data: truck });
};

export const deleteTruck = async (req, res) => {
  await truckService.remove(req.params.id, req.user.id);
  sendSuccess(res, { message: 'Truck deleted' });
};