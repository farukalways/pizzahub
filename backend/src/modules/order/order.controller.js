import {
  cancelOrderById,
  createCustomerOrder,
  getMyOrdersByUserId,
} from "./order.service.js";

function extractSessionUser(req) {
  return req.user || req.session?.user || null;
}

export async function handleGetMyOrders(req, res, next) {
  try {
    const sessionUser = extractSessionUser(req);
    if (!sessionUser?.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in first.",
      });
    }

    const orders = await getMyOrdersByUserId(sessionUser.id);
    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

export async function handleCancelOrder(req, res, next) {
  try {
    const sessionUser = extractSessionUser(req);
    if (!sessionUser?.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in first.",
      });
    }

    const updatedOrder = await cancelOrderById(req.params.id, sessionUser.id);
    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      data: updatedOrder,
    });
  } catch (error) {
    if (error?.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
}

export async function handleCreateOrder(req, res, next) {
  try {
    const sessionUser = extractSessionUser(req);
    if (!sessionUser?.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in first.",
      });
    }

    const createdOrder = await createCustomerOrder(sessionUser, req.body);
    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      data: createdOrder,
    });
  } catch (error) {
    if (error?.status) {
      return res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
}
