import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { client, getDB } from "../config/db.js";

const db = getDB();

function makeSlug(text = "kitchen") {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${base || "kitchen"}-${suffix}`;
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: [process.env.CLIENT_URL],
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      photoURL: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      isDeleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const safeRole =
            user.role === "vendor" || user.role === "admin"
              ? user.role
              : "customer";

          return {
            data: {
              ...user,
              role: safeRole,
              status: user.status || "active",
              isDeleted: Boolean(user.isDeleted),
            },
          };
        },
        after: async (user) => {
          if (user.role === "vendor") {
            const vendorsCollection = db.collection("vendors");
            const userId = String(user.id || user._id);

            const existing = await vendorsCollection.findOne({ userId });
            if (!existing) {
              const now = new Date();
              const baseSlug =
                (user.name || "pizza-kitchen")
                  .toLowerCase()
                  .trim()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "") || "pizza-kitchen";

              await vendorsCollection.insertOne({
                userId: String(userId),
                restaurantName: user.name ? `${user.name}'s Pizza Kitchen` : "",
                slug: `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`,
                description: "",
                logoUrl: "",
                bannerUrl: "",
                address: {
                  street: "",
                  area: "",
                  city: "",
                  postalCode: "",
                },
                openingTime: "",
                closingTime: "",
                isOpen: true,
                estimatedDeliveryTime: "",
                deliveryFee: 0,
                minimumOrderAmount: 0,
                subscription: {
                  plan: "free",
                  maxMenuItemsLimit: 5,
                  isFeatured: false,
                  featuredPriority: 0,
                  validUntil: null,
                },
                isProfileComplete: false,
                status: "pending",
                isDeleted: false,
                rating: {
                  average: 0,
                  totalReviews: 0,
                },
                createdAt: now,
                updatedAt: now,
              });
            }
          }
        },
      },
    },
  },
});
