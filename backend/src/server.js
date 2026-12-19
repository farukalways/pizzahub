import "dotenv/config";
import { connectDB } from "./config/db.js";

await connectDB();

const { default: app } = await import("./app.js");

// লোকাল ডেভেলপমেন্টে সার্ভার চালু হবে, Vercel-এ নয়
if (!process.env.VERCEL) {
  const PORT = 5000;
  app.listen(PORT, () => {
    console.log(`PizzaHub server running on http://localhost:${PORT}`);
  });
}

export default app;
