// import express from "express";
// import http from "http";
// import dotenv from "dotenv";
// import cors from "cors";
// import { Server } from "socket.io";
// import connectDB from "./config/db.js";
// import userRoutes from "./routes/userRoutes.js";
// import sessionRoutes from "./routes/sessionRoutes.js";
// import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

// dotenv.config();

// connectDB();

// const app = express();

// const server = http.createServer(app);

// const allowedOrigin = ["http://localhost:5174", "http://localhost:5173"];

// const io = new Server(server, {
//   cors: {
//     origin: allowedOrigin,
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     credentials: true,
//     allowedHeaders: ["Content-Type", "Authorization"],
//   },
// });

// app.use(
//   cors({
//     origin: allowedOrigin,
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
//   }),
// );

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// app.set("io", io);

// app.get("/", (req, res) => {
//   res.send("API is running");
// });

// app.use("/api/users", userRoutes);
// app.use("/api/sessions", sessionRoutes);

// io.on("connection", (socket) => {
//   console.log(`A user Connected ${socket.id}`);
//   const userId = socket.handshake.query.userId;
//   if (userId) {
//     socket.join(userId);
//     console.log(`User ${socket.id} joined room: ${userId}`);
//   }

//   socket.on("disconnect", () => {
//     console.log(`User Disconnected ${socket.id}`);
//   });
// });

// app.use(notFound);
// app.use(errorHandler);

// const PORT = process.env.PORT || 5000;

// server.listen(
//   PORT,
//   console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`),
// );

import express from "express";
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import cors from "cors";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();

// FIXED CORS
const allowedOrigin = ["http://localhost:5173", "http://localhost:5174"];

app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());

app.use("/uploads", express.static(uploadsDir));

app.get("/", (req, res) => {
  res.send("API running");
});

// ROUTES
app.use("/api/users", userRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/ai", aiRoutes);

function buildServer() {
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigin,
      methods: ["GET", "POST", "PUT", "DELETE"],
    },
  });

  app.set("io", io);

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    const userId = socket.handshake.query.userId;
    if (userId) socket.join(userId);

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });
  });

  return server;
}

// ERROR HANDLERS
app.use(notFound);
app.use(errorHandler);

// START SERVER
const BASE_PORT = Number(process.env.PORT) || 5000;

try {
  await connectDB();
} catch (err) {
  console.log("MongoDB connection failed. API will still start, but DB features may not work.");
}

function startListening(port, attempt = 0) {
  const server = buildServer();
  let started = false;

  const onError = (err) => {
    if (err?.code === "EADDRINUSE") {
      const nextPort = port + 1;
      if (attempt >= 10) {
        console.error(
          `Port ${port} in use. Tried up to ${nextPort} (10 attempts). Exiting.`,
        );
        process.exit(1);
      }

      console.warn(`Port ${port} in use. Retrying on ${nextPort}...`);
      server.off("error", onError);
      setTimeout(() => startListening(nextPort, attempt + 1), 250);
      return;
    }

    console.error("Server error:", err);
    process.exit(1);
  };

  server.on("error", onError);
  server.listen(port, () => {
    started = true;
    server.off("error", onError);
    console.log(`Server running on ${port}`);
  });

  // Safety: if nodemon restarts quickly, avoid ghost listeners.
  process.once("SIGINT", () => {
    if (started) server.close(() => process.exit(0));
    else process.exit(0);
  });
}

startListening(BASE_PORT);
