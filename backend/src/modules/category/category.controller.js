import { getAllCategories } from "./category.service.js";

export async function handleGetAllCategories(req, res, next) {
  try {
    const categories = await getAllCategories();
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}
