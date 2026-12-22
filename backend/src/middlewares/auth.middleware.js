import { ObjectId } from "mongodb";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { getDB } from "../config/db.js";

export async function verifySession(req, res, next) {
  let sessionData;
  const authHeader = req.headers.authorization;
  // console.log("verifySession req.headers:", req.headers.authorization);
  // try {
  //   sessionData = await auth.api.getSession({
  //     headers: fromNodeHeaders(req.headers),
  //   });
  // } catch (error) {
  //   console.error("getSession error:", error);
  //   return res.status(401).json({
  //     success: false,
  //     message: "Invalid or expired session.",
  //   });
  // }

  // console.log("verifySession sessionData:", sessionData);

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Please sign in first.",
    });
  }

  try {
    const db = getDB();
    const userId = authHeader.split(" ")[1]; // Assuming the token is in the format "Bearer <token>"
    console.log("verifySession userId:", userId);
    const idFilters = [{ id: userId }];

    if (ObjectId.isValid(userId)) {
      idFilters.push({ _id: new ObjectId(userId) });
    }

    const dbUser = await db
      .collection("user")
      .findOne(
        { $or: idFilters },
        { projection: { password: 0, passwordHash: 0 } },
      );

    const user = dbUser || null;

    if (user.isDeleted || user.isBlocked || user.status === "blocked") {
      return res.status(403).json({
        success: false,
        message: "Account is blocked or deactivated.",
      });
    }

    // req.session = sessionData.session;
    req.user = {
      ...user,
      id: userId,
    };

    return next();
  } catch (error) {
    console.error("verifySession DB error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify user status.",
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

    const role = req.user.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires role [${allowedRoles.join(", ")}].`,
      });
    }

    return next();
  };
}
