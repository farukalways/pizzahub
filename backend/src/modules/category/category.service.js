import { getDB } from "../../config/db.js";

export async function getAllCategories() {
  const db = getDB();

  const categories = await db
    .collection("categories")
    .find({ isDeleted: { $ne: true } })
    .sort({ name: 1 })
    .toArray();

  return categories;
}
