import { Server } from "socket.io";
import express from "express";
import http from "http";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const socketUserIdMap = {}; // userId -> socket.id

// FIXED: Changed from function call to object access
export const ReciverSoketId = (reciverId) => socketUserIdMap[reciverId];

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  if (userId) {
    socketUserIdMap[userId] = socket.id;
    console.log(`Connected: userId = ${userId}, socket.id = ${socket.id}`);
  }

  // Send current online users to all clients
  io.emit("getOnlineUser", Object.keys(socketUserIdMap));

  socket.on("disconnect", () => {
    if (userId) {
      console.log(`Disconnected: userId = ${userId}, socket.id = ${socket.id}`);
      delete socketUserIdMap[userId];
    }

    // Update all clients with the current online users
    io.emit("getOnlineUser", Object.keys(socketUserIdMap));
  });
});

export { app, server, io };