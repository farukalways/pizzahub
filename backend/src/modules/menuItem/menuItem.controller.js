import { getAllMenuItems, getMenuItemById } from "./menuItem.service.js";

export async function handleGetAllMenuItems(req, res, next) {
  try {
    const items = await getAllMenuItems();
    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
}

export async function handleGetMenuItemById(req, res, next) {
  try {
    const item = await getMenuItemById(req.params.id);
    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
}
