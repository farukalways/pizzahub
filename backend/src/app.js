import express from "express";
import cors from "cors";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import vendorRoutes from "./modules/vendor/vendor.routes.js";
import categoryRoutes from "./modules/category/category.routes.js";
import menuItemRoutes from "./modules/menuItem/menuItem.routes.js";
import orderRoutes from "./modules/order/order.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

// Better Auth handler (express.json()-এর আগে থাকতে হবে)
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.use("/api/v1/vendor", vendorRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/menu-item", menuItemRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/admin", adminRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "pizzahub-server" });
});

export default app;
