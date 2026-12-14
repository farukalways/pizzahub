import { Router } from "express";
import { handleGetAllCategories } from "./category.controller.js";

const router = Router();

// GET /api/v1/categories
router.get("/", handleGetAllCategories);

export default router;
