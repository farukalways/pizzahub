import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

export async function getAllMenuItems() {
  const db = getDB();

  const items = await db
    .collection("menuItems")
    .find({
      approvalStatus: "approved",
      isDeleted: false,
      isPublished: true,
    })
    .sort({ createdAt: -1 })
    .toArray();

  return items;
}

export async function getMenuItemById(id) {
  if (!ObjectId.isValid(id)) {
    throw { status: 400, message: "Invalid menu item ID." };
  }

  const db = getDB();
  const item = await db.collection("menuItems").findOne({
    _id: new ObjectId(id),
    isDeleted: { $ne: true },
  });

  if (!item) {
    throw { status: 404, message: "Menu item not found." };
  }

  return item;
}
