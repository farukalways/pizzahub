import { Router } from "express";
import {
  verifySession,
  requireRole,
} from "../../middlewares/auth.middleware.js";
import {
  handleGetVendorOverview,
  handleGetMyMenuItems,
  handleCreateMenuItem,
  handleUpdateMenuItem,
  handleDeleteMenuItem,
} from "./vendor.controller.js";

const router = Router();

router.use(verifySession, requireRole("vendor"));

router.get("/overview", handleGetVendorOverview);
router.get("/menu-items", handleGetMyMenuItems);
router.post("/menu-items", handleCreateMenuItem);
router.patch("/menu-items/:id", handleUpdateMenuItem);
router.delete("/menu-items/:id", handleDeleteMenuItem);

export default router;
