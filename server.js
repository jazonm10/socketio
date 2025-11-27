import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Convert allowed origins from .env to an array
const allowedOrigins = process.env.CLIENT_ORIGINS.split(",");
console.log('process.env.CLIENT_ORIGINS', allowedOrigins)

const io = new Server(server, {
	cors: {
		origin: (origin, callback) => {
			if (!origin || allowedOrigins.includes(origin)) {
				callback(null, true);
			} else {
				callback(new Error("Not allowed by CORS"));
			}
		},
		methods: ["GET", "POST"],
		credentials: true,
	},
});

// Middleware
app.use(
	cors({
		origin: (origin, callback) => {
			if (!origin || allowedOrigins.includes(origin)) {
				callback(null, true);
			} else {
				callback(new Error("Not allowed by CORS"));
			}
		},
		credentials: true,
	})
);

// Simple route
app.get("/", (req, res) => {
  res.send("Socket.io server is running with CORS protection!");
});

// Handle socket connections
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on("message", (msg) => {
    console.log(`Message from ${socket.id}: ${msg}`);
    io.emit("message", msg); // Broadcast to all clients
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });

  socket.on('refresh-permissions', function (data) {
	console.log('refresh-permissions', data)
    io.sockets.emit('refresh-permissions-' + data.id, data)
  })
});

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

import { startTorque } from "./torque-server.js";

startTorque("COM3");