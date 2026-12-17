import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

function toSlug(text = "pizza-item") {
  const base = String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "pizza-item"}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function normalizePriceList(items, fallbackLabel, fallbackPrice) {
  if (!Array.isArray(items) || items.length === 0) {
    return fallbackLabel
      ? [{ label: fallbackLabel, price: Number(fallbackPrice) }]
      : [];
  }
  return items
    .filter(
      (row) =>
        row &&
        String(row.label || row.name || "").trim() &&
        Number(row.price) >= 0,
    )
    .map((row) => ({
      ...(row.label !== undefined
        ? { label: String(row.label).trim() }
        : { name: String(row.name).trim() }),
      price: Number(row.price),
    }));
}

export async function getVendorProfileByUserId(userId) {
  const db = getDB();
  let vendor = await db.collection("vendors").findOne({
    userId: String(userId),
    isDeleted: { $ne: true },
  });

  if (!vendor) {
    // Fallback যদি কোনো পুরোনো ভেন্ডর রেকর্ড না থাকে
    const newVendor = {
      userId: String(userId),
      kitchenName: "PizzaHub Kitchen",
      plan: "free",
      status: "active",
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const insertRes = await db.collection("vendors").insertOne(newVendor);
    vendor = { _id: insertRes.insertedId, ...newVendor };
  }

  return vendor;
}

export async function createMenuItem(userId, payload) {
  const db = getDB();
  const vendor = await getVendorProfileByUserId(userId);
  const vendorId = String(vendor._id);
  const plan = (vendor.plan || "free").toLowerCase();

  const {
    name,
    categoryId,
    description,
    price,
    area,
    city,
    imageUrl,
    sizes,
    addons,
    isSpicy,
    isVegetarian,
    isAvailable,
  } = payload;

  if (!name || !String(name).trim()) {
    throw { status: 400, message: "Item Name is required." };
  }
  if (!categoryId) {
    throw { status: 400, message: "Category is required." };
  }
  if (!description || !String(description).trim()) {
    throw { status: 400, message: "Description is required." };
  }
  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice <= 0) {
    throw { status: 400, message: "Valid Price greater than 0 is required." };
  }
  if (!area || !String(area).trim() || !city || !String(city).trim()) {
    throw { status: 400, message: "Location (area and city) is required." };
  }
  if (!imageUrl || !String(imageUrl).trim()) {
    throw { status: 400, message: "Item Image is required." };
  }

  const shouldBeAvailable =
    isAvailable === undefined ? true : Boolean(isAvailable);

  // Free plan: max 3 active items
  if (plan !== "premium" && shouldBeAvailable) {
    const currentActiveCount = await db.collection("menuItems").countDocuments({
      $or: [{ vendorId }, { userId: String(userId) }],
      isDeleted: { $ne: true },
      isAvailable: true,
      approvalStatus: { $ne: "rejected" },
    });

    if (currentActiveCount >= 3) {
      throw {
        status: 403,
        message:
          "Free plan allows maximum 3 active menu items. Upgrade to Premium for unlimited active items.",
      };
    }
  }

  let categoryDoc = null;
  if (ObjectId.isValid(categoryId)) {
    categoryDoc = await db
      .collection("categories")
      .findOne({ _id: new ObjectId(categoryId) });
  }
  if (!categoryDoc) {
    categoryDoc = await db.collection("categories").findOne({
      $or: [{ id: String(categoryId) }, { slug: String(categoryId) }],
    });
  }

  if (!categoryDoc) {
    throw { status: 400, message: "Selected category was not found." };
  }

  const now = new Date();
  const normalizedSizes = normalizePriceList(
    sizes,
    "Regular (8 inch)",
    numericPrice,
  );
  const normalizedAddons = normalizePriceList(addons, null, 0);

  const doc = {
    vendorId,
    userId: String(userId),
    vendorName: vendor.kitchenName || vendor.ownerName || "PizzaHub Vendor",
    categoryId: String(categoryDoc._id || categoryDoc.id),
    categoryName: categoryDoc.name,
    categorySlug: categoryDoc.slug,
    name: String(name).trim(),
    slug: toSlug(name),
    description: String(description).trim(),
    location: {
      area: String(area).trim(),
      city: String(city).trim(),
    },
    imageUrl: String(imageUrl).trim(),
    basePrice: numericPrice,
    sizes: normalizedSizes,
    isSpicy: Boolean(isSpicy),
    isVegetarian: Boolean(isVegetarian),
    addons: normalizedAddons,
    totalSold: 0,
    approvalStatus: "pending", // Default Pending until admin approves
    isAvailable: shouldBeAvailable,
    isPublished: false, // Approved না হওয়া পর্যন্ত publish হবে না
    isDeleted: false,
    rating: {
      average: 0,
      totalReviews: 0,
    },
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection("menuItems").insertOne(doc);
  return { _id: result.insertedId, ...doc };
}

export async function getMyMenuItems(userId) {
  const db = getDB();
  const vendor = await getVendorProfileByUserId(userId);
  const vendorId = String(vendor._id);

  return db
    .collection("menuItems")
    .find({
      $or: [{ vendorId }, { userId: String(userId) }],
      isDeleted: { $ne: true },
    })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function updateMenuItem(userId, itemId, payload) {
  if (!ObjectId.isValid(itemId)) {
    throw { status: 400, message: "Invalid menu item ID." };
  }

  const db = getDB();
  const vendor = await getVendorProfileByUserId(userId);
  const vendorId = String(vendor._id);
  const plan = (vendor.plan || "free").toLowerCase();

  const existing = await db.collection("menuItems").findOne({
    _id: new ObjectId(itemId),
    $or: [{ vendorId }, { userId: String(userId) }],
    isDeleted: { $ne: true },
  });

  if (!existing) {
    throw { status: 404, message: "Menu item not found or not owned by you." };
  }

  const nextAvailable =
    payload.isAvailable !== undefined
      ? Boolean(payload.isAvailable)
      : existing.isAvailable;

  // আগে unavailable ছিল, এখন available করতে চাইলে Free প্ল্যান লিমিট চেক করুন
  if (!existing.isAvailable && nextAvailable && plan !== "premium") {
    const activeCount = await db.collection("menuItems").countDocuments({
      $or: [{ vendorId }, { userId: String(userId) }],
      _id: { $ne: new ObjectId(itemId) },
      isDeleted: { $ne: true },
      isAvailable: true,
      approvalStatus: { $ne: "rejected" },
    });

    if (activeCount >= 3) {
      throw {
        status: 403,
        message:
          "Free plan allows maximum 3 active menu items. Upgrade to Premium for unlimited active items.",
      };
    }
  }

  const updateFields = {
    updatedAt: new Date(),
  };

  if (payload.name !== undefined) {
    if (!String(payload.name).trim()) {
      throw { status: 400, message: "Item Name cannot be empty." };
    }
    updateFields.name = String(payload.name).trim();
  }
  if (payload.description !== undefined) {
    updateFields.description = String(payload.description).trim();
  }
  if (payload.price !== undefined || payload.basePrice !== undefined) {
    const val = Number(payload.price ?? payload.basePrice);
    if (Number.isNaN(val) || val <= 0) {
      throw { status: 400, message: "Price must be greater than 0." };
    }
    updateFields.basePrice = val;
  }
  if (payload.area !== undefined || payload.city !== undefined) {
    updateFields.location = {
      area:
        payload.area !== undefined
          ? String(payload.area).trim()
          : existing.location?.area || "",
      city:
        payload.city !== undefined
          ? String(payload.city).trim()
          : existing.location?.city || "",
    };
  }
  if (payload.imageUrl !== undefined && String(payload.imageUrl).trim()) {
    updateFields.imageUrl = String(payload.imageUrl).trim();
  }
  if (payload.sizes !== undefined) {
    updateFields.sizes = payload.sizes;
  }
  if (payload.addons !== undefined) {
    updateFields.addons = payload.addons;
  }
  if (payload.isSpicy !== undefined) {
    updateFields.isSpicy = Boolean(payload.isSpicy);
  }
  if (payload.isVegetarian !== undefined) {
    updateFields.isVegetarian = Boolean(payload.isVegetarian);
  }

  updateFields.isAvailable = nextAvailable;

  // Rejected আইটেম কখনোই publish হবে না
  const approvalStatus = existing.approvalStatus || "pending";
  updateFields.isPublished =
    approvalStatus === "approved" && nextAvailable && !existing.isDeleted;

  await db
    .collection("menuItems")
    .updateOne({ _id: new ObjectId(itemId) }, { $set: updateFields });

  return db.collection("menuItems").findOne({ _id: new ObjectId(itemId) });
}

export async function deleteMenuItem(userId, itemId) {
  if (!ObjectId.isValid(itemId)) {
    throw { status: 400, message: "Invalid menu item ID." };
  }

  const db = getDB();
  const vendor = await getVendorProfileByUserId(userId);
  const vendorId = String(vendor._id);

  const result = await db.collection("menuItems").updateOne(
    {
      _id: new ObjectId(itemId),
      $or: [{ vendorId }, { userId: String(userId) }],
      isDeleted: { $ne: true },
    },
    {
      $set: {
        isDeleted: true,
        isAvailable: false,
        isPublished: false,
        updatedAt: new Date(),
      },
    },
  );

  if (result.matchedCount === 0) {
    throw { status: 404, message: "Menu item not found or not owned by you." };
  }

  return { deleted: true, id: itemId };
}

// second

export async function getVendorOverviewStats(sessionUser) {
  const db = getDB();
  const userIdStr = String(sessionUser.id);

  // ভেন্ডর প্রোফাইল খুঁজে বের করা (userId অথবা _id দিয়ে)
  const vendorDoc = await db.collection("vendors").findOne({
    $or: [
      { userId: userIdStr },
      ...(ObjectId.isValid(userIdStr)
        ? [{ _id: new ObjectId(userIdStr) }]
        : []),
    ],
  });

  const ownerIds = new Set([userIdStr]);
  if (vendorDoc?._id) ownerIds.add(String(vendorDoc._id));
  if (vendorDoc?.userId) ownerIds.add(String(vendorDoc.userId));
  const idList = Array.from(ownerIds);

  const menuFilter = {
    $and: [
      {
        $or: [
          { vendorId: { $in: idList } },
          { userId: { $in: idList } },
          { vendorUserId: { $in: idList } },
        ],
      },
      { isDeleted: { $ne: true } },
    ],
  };

  const activeMenuFilter = {
    $and: [
      menuFilter,
      {
        $or: [
          { approvalStatus: "approved" },
          { status: "approved" },
          { isApproved: true },
        ],
      },
      {
        $and: [
          { isActive: { $ne: false } },
          { isPublished: { $ne: false } },
          { isAvailable: { $ne: false } },
        ],
      },
    ],
  };

  const orderFilter = {
    $and: [
      {
        $or: [{ vendorId: { $in: idList } }, { vendorUserId: { $in: idList } }],
      },
      { isDeleted: { $ne: true } },
    ],
  };

  const [totalMenuItems, activeMenuItems, pendingOrders, acceptedOrders] =
    await Promise.all([
      db.collection("menuItems").countDocuments(menuFilter),
      db.collection("menuItems").countDocuments(activeMenuFilter),
      db.collection("orders").countDocuments({
        $and: [orderFilter, { status: "pending" }],
      }),
      db.collection("orders").countDocuments({
        $and: [orderFilter, { status: "accepted" }],
      }),
    ]);

  const subscriptionPlan =
    vendorDoc?.subscriptionPlan ||
    vendorDoc?.plan ||
    sessionUser?.subscriptionPlan ||
    "free";

  return {
    totalMenuItems,
    activeMenuItems,
    pendingOrders,
    acceptedOrders,
    subscriptionPlan,
  };
}
