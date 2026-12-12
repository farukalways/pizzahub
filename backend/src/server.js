import "dotenv/config";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;

await connectDB();

const { default: app } = await import("./app.js");

app.listen(PORT, () => {
  console.log(`PizzaHub server running on http://localhost:${PORT}`);
});
