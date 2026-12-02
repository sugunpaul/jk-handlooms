import dotenv from "dotenv";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { app } from "./app.js";

dotenv.config({
  path: resolve(fileURLToPath(new URL(".", import.meta.url)), "../.env"),
});

const port = Number(process.env.API_PORT ?? 4000);
const mongoUri = process.env.MONGODB_URI;

async function startServer() {
  if (mongoUri) {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB.");
  } else {
    console.warn("MONGODB_URI is not set; starting API without a database connection.");
  }

  app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("Failed to start API server:", error);
  process.exitCode = 1;
});
