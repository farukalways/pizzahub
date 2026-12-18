import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

const publicMenuFilter = {
  approvalStatus: "approved",
  isPublished: true,
  isDeleted: { $ne: true },
};

export async function getAllMenuItems() {
  const db = getDB();

  return db
    .collection("menuItems")
    .find(publicMenuFilter)
    .sort({ createdAt: -1 })
    .toArray();
}

export async function getMenuItemById(id) {
  if (!ObjectId.isValid(id)) {
    const err = new Error("Invalid menu item ID.");
    err.status = 400;
    throw err;
  }

  const db = getDB();
  const item = await db.collection("menuItems").findOne({
    _id: new ObjectId(id),
    ...publicMenuFilter,
  });

  if (!item) {
    const err = new Error("Menu item not found.");
    err.status = 404;
    throw err;
  }

  return item;
}
