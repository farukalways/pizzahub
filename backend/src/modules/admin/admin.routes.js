import express from "express";
import {
  overview,
  getUsers,
  toggleBlockUser,
  getMenuItems,
  adminReviewMenuItem,
  updateMenuItemStatus,
  removeMenuItem,
  getTransactions,
} from "./admin.controler.js";
import {
  verifySession,
  requireRole,
} from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(verifySession, requireRole("admin"));

// Overview
router.get("/overview", overview);

// Manage Users
router.get("/users", getUsers);
router.patch("/users/:id/block", toggleBlockUser);

// Manage Menu Items
router.get("/menu-items", getMenuItems);
router.patch("/menu-items/:id/review", adminReviewMenuItem);
router.patch("/menu-items/:id/status", updateMenuItemStatus);
router.delete("/menu-items/:id", removeMenuItem);

// Transactions (read-only: no PATCH/PUT/DELETE routes)
router.get("/transactions", getTransactions);

export default router;
