import express, { urlencoded } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import dns from "dns";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import postRoute from "./routes/post.route.js";
import messageRoute from "./routes/message.route.js";
import { app, server } from "./socket/socket.js";

dotenv.config();
// DNS configuration
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = process.env.PORT || 8000;

app.set("trust proxy", 1);

const normalizedClientUrl = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.replace(/\/+$/, "")
  : "";

const allowedOrigins = [
  "http://localhost:5173",
  normalizedClientUrl,
  "https://insta-clone-bice-six.vercel.app",
  "https://insta-clone-five-iota.vercel.app",
].filter(Boolean);

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(urlencoded({ extended: true }));

const corsOptions = {
  origin: (origin, callback) => {
    const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : "";
    if (!origin || allowedOrigins.includes(normalizedOrigin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));

// API routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/post", postRoute);
app.use("/api/v1/message", messageRoute);

// Home route
app.get("/", (req, res) => {
  return res.status(200).json({
    message: "I am coding from backend",
    success: true,
  });
});

// Start server after DB connection
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server is Listening on PORT ${PORT}`);
    });
  } catch (error) {
    console.log("Database Connection Failed:", error);
    process.exit(1);
  }
};

startServer();
