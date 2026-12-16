import { Router } from "express";
import {
  verifySession,
  requireRole,
} from "../../middlewares/auth.middleware.js";
import {
  handleCancelOrder,
  handleCreateOrder,
  handleGetMyOrders,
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

export default router;
