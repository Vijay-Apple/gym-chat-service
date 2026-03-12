import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Server } from "socket.io";

import socketHandler from "./socket.js";
import chatRoutes from "./routes/chatRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

/* ======================
   MongoDB Connection
====================== */

mongoose
    .connect(process.env.CHAT_DB)
    .then(() => console.log("Chat DB Connected"))
    .catch((err) => console.log(err));


/* ======================
   Routes
====================== */

app.use("/api/chat", chatRoutes);
app.use("/api/users", userRoutes);


/* ======================
   Socket Server
====================== */

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

socketHandler(io);


/* ======================
   Start Server
====================== */

const PORT = process.env.PORT || 5003;

server.listen(PORT, () => {
    console.log(`🚀 Chat Service running on port ${PORT}`);
});
