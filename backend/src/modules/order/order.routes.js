import { Router } from "express";
import {
  verifySession,
  requireRole,
} from "../../middlewares/auth.middleware.js";
import {
  handleCancelOrder,
  handleCreateOrder,
  handleGetMyOrders,
  handleGetVendorOrders,
  handleAcceptOrder,
  handleRejectOrder,
} from "./order.controller.js";

const router = Router();

router.post("/", verifySession, requireRole("customer"), handleCreateOrder);
router.get("/my", verifySession, requireRole("customer"), handleGetMyOrders);
router.patch(
  "/:id/cancel",
  verifySession,
  requireRole("customer"),
  handleCancelOrder,
);

// Vendor routes
router.get(
  "/vendor",
  verifySession,
  requireRole("vendor"),
  handleGetVendorOrders,
);
router.patch(
  "/:id/accept",
  verifySession,
  requireRole("vendor"),
  handleAcceptOrder,
);
router.patch(
  "/:id/reject",
  verifySession,
  requireRole("vendor"),
  handleRejectOrder,
);
export default router;
