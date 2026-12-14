import { Router } from "express";
import {
  handleGetAllMenuItems,
  handleGetMenuItemById,
} from "./menuItem.controller.js";

const router = Router();

router.get("/", handleGetAllMenuItems);

router.get("/:id", handleGetMenuItemById);

export default router;
