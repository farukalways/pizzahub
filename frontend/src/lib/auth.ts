import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable");
}

const globalForMongo = globalThis as typeof globalThis & {
  _mongoClient?: MongoClient;
};

const client = globalForMongo._mongoClient ?? new MongoClient(uri);
if (process.env.NODE_ENV !== "production") {
  globalForMongo._mongoClient = client;
}

const db = client.db("pizza_hub");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true, // সাইনআপে vendor/customer বাছাই করার জন্য
      },
      blocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false, // ক্লায়েন্ট কখনো পাঠাতে পারবে না
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // সাইনআপে শুধু vendor বা customer; admin কখনো সাইনআপ দিয়ে হবে না
          const role = user.role === "vendor" ? "vendor" : "customer";
          return { data: { ...user, role, blocked: false } };
        },
      },
      update: {
        before: async (data) => {
          // লগইন করা ইউজার নিজের role বা blocked বদলাতে পারবে না
          const safe = { ...data };
          delete safe.role;
          delete safe.blocked;
          return { data: safe };
        },
      },
    },
  },
});
