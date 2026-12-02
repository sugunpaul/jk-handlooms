import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import mongoose from "mongoose";
import { authRouter } from "./routes/auth.js";
import { ordersRouter } from "./routes/orders.js";

// Fail fast instead of queueing queries while MongoDB is unavailable.
mongoose.set("bufferCommands", false);

export const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

function requireDatabase(_request: Request, response: Response, next: NextFunction) {
  if (mongoose.connection.readyState !== 1) {
    response
      .status(503)
      .json({ error: "Accounts are temporarily unavailable. Please try again shortly." });
    return;
  }
  next();
}

app.use("/api/auth", requireDatabase, authRouter);
app.use("/api/orders", requireDatabase, ordersRouter);

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "Not found." });
});

// Express 5 forwards rejected async handlers here.
app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  console.error(error);
  response.status(500).json({ error: "Something went wrong. Please try again." });
});
