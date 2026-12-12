import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { getDB } from "../config/db.js";

export async function verifySession(req, res, next) {
  try {
    const sessionData = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!sessionData || !sessionData.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Please sign in first.",
      });
    }

    const db = getDB();
    const userId = String(sessionData.user.id);
    const dbUser = await db.collection("user").findOne({
      $or: [{ id: userId }, { _id: sessionData.user._id }],
    });

    const user = dbUser || sessionData.user;

    if (user.isDeleted || user.status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Account is blocked or deactivated.",
      });
    }

    req.session = sessionData.session;
    req.user = {
      ...user,
      id: userId,
    };

    next();
  } catch (error) {
    console.error("verifySession error:", error);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const role = req.user.role || "customer";
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires role [${allowedRoles.join(", ")}].`,
      });
    }

    next();
  };
}
