import { Server } from "socket.io";
import express from "express";
import http from "http";

const app = express();
const server = http.createServer(app);

const normalizedClientUrl = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.replace(/\/+$/, "")
  : "";

const allowedOrigins = [
  "http://localhost:5173",
  normalizedClientUrl,
  "https://insta-clone-steel-tau.vercel.app",
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const userSocketMap = {}; // userId -> socketId
const disconnectTimeouts = {}; // userId -> timeoutId

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[String(receiverId)];
};

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId
    ? String(socket.handshake.query.userId)
    : null;

  if (userId) {
    if (disconnectTimeouts[userId]) {
      clearTimeout(disconnectTimeouts[userId]);
      delete disconnectTimeouts[userId];
    }
    userSocketMap[userId] = socket.id;
    console.log(`User connected : userId = ${userId}, socketId = ${socket.id}`);
  }

  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    if (userId) {
      console.log(
        `User disconnected : userId = ${userId}, socketId = ${socket.id}`,
      );

      disconnectTimeouts[userId] = setTimeout(() => {
        if (userSocketMap[userId] === socket.id) {
          delete userSocketMap[userId];
          io.emit("getOnlineUsers", Object.keys(userSocketMap));
        }
        delete disconnectTimeouts[userId];
      }, 1500);
    }
  });
});

export { app, server, io };
