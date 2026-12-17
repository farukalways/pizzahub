import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

export async function getMyOrdersByUserId(userId) {
  const db = getDB();
  const normalizedUserId = String(userId);

  const orders = await db
    .collection("orders")
    .find({
      $or: [{ userId: normalizedUserId }, { customerId: normalizedUserId }],
      isDeleted: { $ne: true },
    })
    .sort({ createdAt: -1 })
    .toArray();

  return orders;
}

export async function cancelOrderById(orderId, sessionUserId) {
  if (!ObjectId.isValid(orderId)) {
    throw { status: 400, message: "Invalid order ID." };
  }

  const db = getDB();
  const objectId = new ObjectId(orderId);
  const currentUserId = String(sessionUserId);

  const order = await db.collection("orders").findOne({
    _id: objectId,
    isDeleted: { $ne: true },
  });

  if (!order) {
    throw { status: 404, message: "Order not found." };
  }

  const orderOwnerId = String(order.userId || order.customerId || "");
  if (!orderOwnerId || orderOwnerId !== currentUserId) {
    throw {
      status: 403,
      message: "You are not allowed to cancel another customer's order.",
    };
  }

  if (order.status !== "pending") {
    throw {
      status: 400,
      message: `Cannot cancel an order that is already ${order.status}.`,
    };
  }

  const now = new Date();
  await db.collection("orders").updateOne(
    {
      _id: objectId,
      status: "pending",
    },
    {
      $set: {
        status: "cancelled",
        cancelledAt: now,
        updatedAt: now,
      },
    },
  );

  const updatedOrder = await db.collection("orders").findOne({ _id: objectId });
  return updatedOrder;
}

function normalizeDeliveryDay(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function createCustomerOrder(sessionUser, payload) {
  const db = getDB();
  const customerId = String(sessionUser?.id || "").trim();

  if (!customerId) {
    throw {
      status: 401,
      message: "Please sign in as a customer to place an order.",
    };
  }

  const role = String(sessionUser?.role || "").toLowerCase();
  if (role === "admin") {
    throw { status: 403, message: "Admins cannot place customer orders." };
  }

  const menuItemId = String(payload?.menuItemId || "").trim();
  if (!ObjectId.isValid(menuItemId)) {
    throw { status: 400, message: "Invalid menu item ID." };
  }

  const deliveryDateRaw = String(payload?.deliveryDate || "").trim();
  const deliveryAddress = String(payload?.deliveryAddress || "").trim();
  const specialInstructions = String(payload?.specialInstructions || "").trim();

  const deliveryDayKey = normalizeDeliveryDay(deliveryDateRaw);
  if (!deliveryDayKey) {
    throw { status: 400, message: "Please select a valid delivery date." };
  }

  if (!deliveryAddress) {
    throw { status: 400, message: "Delivery address is required." };
  }

  const menuItem = await db.collection("menuItems").findOne({
    _id: new ObjectId(menuItemId),
    isDeleted: { $ne: true },
  });

  if (!menuItem) {
    throw { status: 404, message: "Menu item not found." };
  }

  const isApproved =
    menuItem.approvalStatus === "approved" || menuItem.status === "approved";
  const isActive =
    menuItem.isPublished !== false &&
    menuItem.isAvailable !== false &&
    menuItem.isDeleted !== true;

  if (!isApproved || !isActive) {
    throw {
      status: 400,
      message: "Only approved and active items can be ordered.",
    };
  }

  const vendorId = String(menuItem.vendorId || "").trim();
  let vendorDoc = null;
  if (ObjectId.isValid(vendorId)) {
    vendorDoc = await db
      .collection("vendors")
      .findOne({ _id: new ObjectId(vendorId) });
  }
  if (!vendorDoc && vendorId) {
    vendorDoc = await db.collection("vendors").findOne({ userId: vendorId });
  }

  // Prevent ordering own items (if customer is also the vendor or has vendor role)
  const vendorOwnerUserId = String(vendorDoc?.userId || "");
  if (
    role === "vendor" ||
    customerId === vendorId ||
    (vendorOwnerUserId && customerId === vendorOwnerUserId)
  ) {
    throw {
      status: 403,
      message: "You cannot order your own items.",
    };
  }

  // Prevent duplicate active orders for the same item and delivery date
  const activeStatuses = ["pending", "accepted"];
  const existingOrders = await db
    .collection("orders")
    .find({
      userId: customerId,
      menuItemId: String(menuItem._id),
      isDeleted: { $ne: true },
      status: { $in: activeStatuses },
    })
    .toArray();

  const hasDuplicateSameDay = existingOrders.some(
    (ord) => normalizeDeliveryDay(ord.deliveryDate) === deliveryDayKey,
  );

  if (hasDuplicateSameDay) {
    throw {
      status: 409,
      message:
        "You already have an active order (Pending or Accepted) for this item on the selected delivery date.",
    };
  }

  const quantity = Math.max(1, Number(payload?.quantity || 1));
  const selectedSize =
    Array.isArray(menuItem.sizes) &&
    typeof payload?.sizeIndex === "number" &&
    menuItem.sizes[payload.sizeIndex]
      ? menuItem.sizes[payload.sizeIndex]
      : null;

  const baseUnitPrice = selectedSize
    ? Number(selectedSize.price)
    : Number(menuItem.price ?? menuItem.basePrice ?? 0);

  const chosenAddonNames = Array.isArray(payload?.addonNames)
    ? payload.addonNames
    : [];
  const matchedAddons = (menuItem.addons || []).filter((a) =>
    chosenAddonNames.includes(a.name),
  );
  const addonsUnitTotal = matchedAddons.reduce(
    (sum, a) => sum + Number(a.price || 0),
    0,
  );

  const unitPrice = baseUnitPrice + addonsUnitTotal;
  const totalPrice = unitPrice * quantity;
  const now = new Date();

  const newOrder = {
    userId: customerId,
    customerId,
    customerName: sessionUser?.name || "",
    customerEmail: sessionUser?.email || "",
    menuItemId: String(menuItem._id),
    itemName: menuItem.name,
    itemImage:
      menuItem.imageUrl ||
      (Array.isArray(menuItem.images) ? menuItem.images[0] : "") ||
      "",
    vendorId: vendorDoc?._id ? String(vendorDoc._id) : vendorId,
    vendorName:
      vendorDoc?.restaurantName ||
      vendorDoc?.kitchenName ||
      menuItem.vendorName ||
      "",
    sizeLabel: selectedSize?.label || "",
    addons: matchedAddons,
    quantity,
    unitPrice,
    totalPrice,
    deliveryDate: new Date(deliveryDateRaw),
    deliveryDateKey: deliveryDayKey,
    deliveryAddress,
    specialInstructions,
    status: "pending",
    isDeleted: false,
    createdAt: now,
    updatedAt: now,
  };

  const insertRes = await db.collection("orders").insertOne(newOrder);
  return { _id: insertRes.insertedId, ...newOrder };
}

// second

async function resolveVendorIdsForUser(db, sessionUserId) {
  const userIdStr = String(sessionUserId);
  const candidateIds = new Set([userIdStr]);

  const vendorDoc = await db.collection("vendors").findOne({
    $or: [
      { userId: userIdStr },
      ...(ObjectId.isValid(userIdStr)
        ? [{ _id: new ObjectId(userIdStr) }]
        : []),
    ],
  });

  if (vendorDoc?._id) {
    candidateIds.add(String(vendorDoc._id));
  }
  if (vendorDoc?.userId) {
    candidateIds.add(String(vendorDoc.userId));
  }

  return Array.from(candidateIds);
}

export async function getVendorCustomerOrders(sessionUserId) {
  const db = getDB();
  const vendorIds = await resolveVendorIdsForUser(db, sessionUserId);

  const orders = await db
    .collection("orders")
    .find({
      vendorId: { $in: vendorIds },
      isDeleted: { $ne: true },
    })
    .sort({ createdAt: -1 })
    .toArray();

  return orders;
}

export async function decideVendorOrder(orderId, sessionUserId, nextStatus) {
  if (!["accepted", "rejected"].includes(nextStatus)) {
    throw { status: 400, message: "Invalid target order status." };
  }

  if (!ObjectId.isValid(orderId)) {
    throw { status: 400, message: "Invalid order ID." };
  }

  const db = getDB();
  const objectId = new ObjectId(orderId);
  const allowedVendorIds = await resolveVendorIdsForUser(db, sessionUserId);

  const order = await db.collection("orders").findOne({
    _id: objectId,
    isDeleted: { $ne: true },
  });

  if (!order) {
    throw { status: 404, message: "Order not found." };
  }

  // অন্য ভেন্ডরের অর্ডার পরিবর্তন করা যাবে না
  if (!allowedVendorIds.includes(String(order.vendorId || ""))) {
    throw {
      status: 403,
      message:
        "Forbidden: You cannot modify orders belonging to another vendor.",
    };
  }

  // শুধু pending অর্ডার একবারই accept বা reject করা যাবে
  if (order.status !== "pending") {
    throw {
      status: 400,
      message: `Order is already ${order.status} and cannot be modified again.`,
    };
  }

  const now = new Date();
  const updateResult = await db.collection("orders").findOneAndUpdate(
    {
      _id: objectId,
      vendorId: { $in: allowedVendorIds },
      status: "pending",
    },
    {
      $set: {
        status: nextStatus,
        decidedAt: now,
        updatedAt: now,
      },
    },
    { returnDocument: "after" },
  );

  if (!updateResult) {
    throw {
      status: 409,
      message: "Order status was already updated by another request.",
    };
  }

  return updateResult;
}
