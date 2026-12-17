import {
  getVendorOverviewStats,
  createMenuItem,
  getMyMenuItems,
  updateMenuItem,
  deleteMenuItem,
} from "./vendor.service.js";

export async function handleGetVendorOverview(req, res, next) {
  try {
    const sessionUser = req.user || req.session?.user;
    if (!sessionUser?.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const overview = await getVendorOverviewStats(sessionUser);
    return res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (error) {
    next(error);
  }
}

export async function handleGetMyMenuItems(req, res, next) {
  try {
    const items = await getMyMenuItems(req.user.id);
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

export async function handleCreateMenuItem(req, res) {
  try {
    const item = await createMenuItem(req.user.id, req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Failed to create menu item.",
    });
  }
}

export async function handleUpdateMenuItem(req, res, next) {
  try {
    const updated = await updateMenuItem(req.user.id, req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Failed to update menu item.",
    });
  }
}

export async function handleDeleteMenuItem(req, res, next) {
  try {
    const result = await deleteMenuItem(req.user.id, req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Failed to delete menu item.",
    });
  }
}
