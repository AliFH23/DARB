import * as categoryService from '../services/category.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getCategories = async (req, res) => {
  const categories = await categoryService.findAll();
  sendSuccess(res, { message: 'Categories fetched', data: categories });
};

export const getCategory = async (req, res) => {
  const category = await categoryService.findById(req.params.id);
  sendSuccess(res, { message: 'Category fetched', data: category });
};