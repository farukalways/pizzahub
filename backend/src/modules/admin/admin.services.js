import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

function buildUserIdFilter(userId) {
  const id = String(userId);
  const filters = [{ id }];

  if (ObjectId.isValid(id)) {
    filters.push({ _id: new ObjectId(id) });
  }

  return filters.length === 1 ? filters[0] : { $or: filters };
}

export async function getOverviewStats() {
  const db = getDB();
  const usersCol = db.collection("user");
  const menuItemsCol = db.collection("menuItems");
  const transactionsCol = db.collection("transactions");

  const [
    totalUsers,
    totalVendors,
    totalCustomers,
    totalMenuItems,
    pendingMenuItems,
    totalTransactions,
  ] = await Promise.all([
    usersCol.countDocuments({ isDeleted: { $ne: true } }),
    usersCol.countDocuments({ role: "vendor", isDeleted: { $ne: true } }),
    usersCol.countDocuments({ role: "customer", isDeleted: { $ne: true } }),
    menuItemsCol.countDocuments({ isDeleted: { $ne: true } }),
    menuItemsCol.countDocuments({
      approvalStatus: "pending",
      isDeleted: { $ne: true },
    }),
    transactionsCol.countDocuments(),
  ]);

  return {
    totalUsers,
    totalVendors,
    totalCustomers,
    totalMenuItems,
    pendingMenuItems,
    totalTransactions,
  };
}

export async function listUsers({ search = "", role = "" }) {
  const db = getDB();
  const filter = { isDeleted: { $ne: true } };

  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  return db
    .collection("user")
    .find(filter, { projection: { password: 0, passwordHash: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function setUserBlocked(userId, isBlocked) {
  const db = getDB();
  const blocked = Boolean(isBlocked);

  return db.collection("user").findOneAndUpdate(
    buildUserIdFilter(userId),
    {
      $set: {
        isBlocked: blocked,
        status: blocked ? "blocked" : "active",
        updatedAt: new Date(),
      },
    },
    {
      returnDocument: "after",
      projection: { password: 0, passwordHash: 0 },
    },
  );
}

export async function listMenuItems({ search = "", status = "" }) {
  const db = getDB();
  const match = { isDeleted: { $ne: true } };

  if (status) match.approvalStatus = status;
  if (search) {
    match.$or = [
      { name: { $regex: search, $options: "i" } },
      { title: { $regex: search, $options: "i" } },
      { vendorName: { $regex: search, $options: "i" } },
    ];
  }

  return db
    .collection("menuItems")
    .aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "user",
          let: { vendorId: "$vendorId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $or: [
                    { $eq: ["$_id", "$$vendorId"] },
                    {
                      $eq: [{ $toString: "$_id" }, { $toString: "$$vendorId" }],
                    },
                    { $eq: ["$id", { $toString: "$$vendorId" }] },
                  ],
                },
              },
            },
            { $project: { name: 1, email: 1 } },
          ],
          as: "vendorDoc",
        },
      },
      {
        $addFields: {
          vendor: { $arrayElemAt: ["$vendorDoc", 0] },
        },
      },
      { $project: { vendorDoc: 0 } },
    ])
    .toArray();
}

export async function reviewMenuItem(itemId, approvalStatus) {
  if (!ObjectId.isValid(itemId)) return null;
  const db = getDB();

  return db
    .collection("menuItems")
    .findOneAndUpdate(
      { _id: new ObjectId(itemId) },
      { $set: { approvalStatus, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
}

export async function setMenuItemActive(itemId, isActive) {
  if (!ObjectId.isValid(itemId)) return null;
  const db = getDB();
  const active = Boolean(isActive);

  return db.collection("menuItems").findOneAndUpdate(
    { _id: new ObjectId(itemId) },
    {
      $set: {
        isActive: active,
        isPublished: active,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
}

export async function deleteMenuItem(itemId) {
  if (!ObjectId.isValid(itemId)) return null;
  const db = getDB();

  return db
    .collection("menuItems")
    .findOneAndDelete({ _id: new ObjectId(itemId) });
}

// Read-only: no update/delete service exists for transactions
export async function listTransactions() {
  const db = getDB();

  return db
    .collection("transactions")
    .aggregate([
      { $sort: { transactionDate: -1 } },
      {
        $lookup: {
          from: "user",
          let: { vendorId: "$vendorId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $or: [
                    { $eq: ["$_id", "$$vendorId"] },
                    {
                      $eq: [{ $toString: "$_id" }, { $toString: "$$vendorId" }],
                    },
                    { $eq: ["$id", { $toString: "$$vendorId" }] },
                  ],
                },
              },
            },
            { $project: { name: 1, email: 1 } },
          ],
          as: "vendorDoc",
        },
      },
      {
        $addFields: {
          vendor: { $arrayElemAt: ["$vendorDoc", 0] },
        },
      },
      { $project: { vendorDoc: 0 } },
    ])
    .toArray();
}
