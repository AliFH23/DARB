import * as categoryService from '../services/category.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getCategories = async (req, res) => {
  const { items, meta } = await categoryService.findAll(req.query);
  sendSuccess(res, { message: 'Categories fetched', data: items, meta });
};

export const getCategory = async (req, res) => {
  const category = await categoryService.findById(req.params.id);
  sendSuccess(res, { message: 'Category fetched', data: category });
};

export const createCategory = async (req, res) => {
  const category = await categoryService.create(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Category created', data: category });
};

export const updateCategory = async (req, res) => {
  const category = await categoryService.update(req.params.id, req.body);
  sendSuccess(res, { message: 'Category updated', data: category });
};

export const deleteCategory = async (req, res) => {
  await categoryService.remove(req.params.id);
  sendSuccess(res, { message: 'Category deleted' });
};