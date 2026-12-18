import {
  getOverviewStats,
  listUsers,
  setUserBlocked,
  listMenuItems,
  reviewMenuItem,
  setMenuItemActive,
  deleteMenuItem,
  listTransactions,
} from "./admin.services.js";

export async function overview(req, res) {
  try {
    const stats = await getOverviewStats();
    res.json(stats);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to load overview", error: err.message });
  }
}

export async function getUsers(req, res) {
  try {
    const users = await listUsers({
      search: req.query.search || "",
      role: req.query.role || "",
    });
    res.json(users);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch users", error: err.message });
  }
}

export async function toggleBlockUser(req, res) {
  try {
    const { isBlocked } = req.body;
    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({ message: "isBlocked must be a boolean" });
    }

    const updated = await setUserBlocked(req.params.id, isBlocked);
    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(updated);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update block status", error: err.message });
  }
}

export async function getMenuItems(req, res) {
  try {
    const items = await listMenuItems({
      search: req.query.search || "",
      status: req.query.status || "",
    });
    res.json(items);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch menu items", error: err.message });
  }
}

export async function adminReviewMenuItem(req, res) {
  try {
    const { approvalStatus } = req.body;
    if (!["approved", "rejected"].includes(approvalStatus)) {
      return res.status(400).json({ message: "Invalid approvalStatus" });
    }

    const updated = await reviewMenuItem(req.params.id, approvalStatus);
    if (!updated) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.json(updated);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to review menu item", error: err.message });
  }
}

export async function updateMenuItemStatus(req, res) {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be a boolean" });
    }

    const updated = await setMenuItemActive(req.params.id, isActive);
    if (!updated) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.json(updated);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to update item status", error: err.message });
  }
}

export async function removeMenuItem(req, res) {
  try {
    const deleted = await deleteMenuItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.json({ message: "Menu item deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete menu item", error: err.message });
  }
}

export async function getTransactions(req, res) {
  try {
    const transactions = await listTransactions();
    res.json(transactions);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch transactions", error: err.message });
  }
}
