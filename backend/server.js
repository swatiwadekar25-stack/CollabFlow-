
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import shareRoutes from "./routes/shareRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import geminiRoutes from "./routes/geminiRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

const app = express();

const localOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5501",
  "http://localhost:5501",
];

const productionOrigins = [
  "https://collab-flow-ib77.vercel.app",
  "https://collab-flow-chi.vercel.app",
];

function normalizeOrigin(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

const allowedOrigins = new Set([
  ...localOrigins,
  ...productionOrigins,
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .map(normalizeOrigin)
    .filter(Boolean),
]);

// CORS must run before database and auth middleware so preflight requests
// can finish without opening a database connection or requiring a token.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
        return callback(null, true);
      }

      console.warn("CORS origin rejected", {
        origin: typeof origin === "string" ? origin.slice(0, 255) : "invalid",
      });

      const error = new Error("Origin is not allowed by CORS.");
      error.code = "CORS_ORIGIN_DENIED";
      return callback(error);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "CollabSphere API is running",
    status: "OK",
  });
});

// 2. Health check
app.get("/api/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    status: databaseConnected ? "OK" : "degraded",
    server: "running",
    database: {
      status: databaseConnected ? "connected" : "disconnected",
      name: mongoose.connection.name || null,
    },
  });
});

app.get("/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    status: databaseConnected ? "OK" : "degraded",
    server: "running",
    database: {
      status: databaseConnected ? "connected" : "disconnected",
      name: mongoose.connection.name || null,
    },
  });
});

// 3. Connect to MongoDB
let dbPromise;

app.use(async (req, res, next) => {
  try {
    if (!dbPromise) {
      dbPromise = connectDB();
    }

    await dbPromise;
    next();
  } catch (error) {
    dbPromise = null;

    console.error("MongoDB connection failed:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

// 4. API routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/share", shareRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/gemini", geminiRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 5. Error handlers
app.use(notFound);
app.use(errorHandler);

// 6. Start local server
async function startServer() {
  await connectDB();

  const port = Number(process.env.PORT || 5000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port number.");
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`CollabSphere backend listening on port ${port}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((error) => {
    console.error(`Backend startup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

export default app;
