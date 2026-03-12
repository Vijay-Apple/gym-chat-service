import Chat from "./models/Chat.js";
import User from "./models/User.js";

// userId : [socketIds]
let onlineUsers = {};

const socketHandler = (io) => {

    io.on("connection", (socket) => {

        console.log("New client connected:", socket.id);

        // ==========================
        // 1️⃣ USER CONNECT
        // ==========================
        socket.on("add_user", async (userId) => {

            if (!userId) return;

            // store socket
            if (!onlineUsers[userId]) {
                onlineUsers[userId] = [];
            }

            // prevent duplicate socket ids
            if (!onlineUsers[userId].includes(socket.id)) {
                onlineUsers[userId].push(socket.id);
            }

            try {

                await User.findByIdAndUpdate(userId, {
                    isOnline: true
                });

                // send updated users list
                const users = await User.find({}, "name role isOnline");

                io.emit("get_users", users);

            } catch (err) {
                console.error("Error updating online status:", err.message);
            }

        });

        // ==========================
        // 2️⃣ SEND MESSAGE
        // ==========================
        socket.on("send_message", async (data) => {

            const { sender, receiver, message } = data;

            if (!sender || !receiver || !message) {
                console.log("Invalid message data:", data);
                return;
            }

            try {

                const chat = await Chat.create({
                    sender,
                    receiver,
                    message
                });

                // send message to receiver sockets
                if (onlineUsers[receiver]) {

                    onlineUsers[receiver].forEach((sockId) => {
                        io.to(sockId).emit("receive_message", chat);
                    });

                }

                // send message back to sender
                socket.emit("receive_message", chat);

            } catch (err) {

                console.error("Error saving message:", err.message);

            }

        });

        // ==========================
        // 3️⃣ DISCONNECT
        // ==========================
        socket.on("disconnect", async () => {

            for (const userId in onlineUsers) {

                onlineUsers[userId] = onlineUsers[userId].filter(
                    (sockId) => sockId !== socket.id
                );

                if (onlineUsers[userId].length === 0) {

                    delete onlineUsers[userId];

                    try {

                        await User.findByIdAndUpdate(userId, {
                            isOnline: false
                        });

                    } catch (err) {
                        console.error("Error marking offline:", err.message);
                    }

                }

            }

            try {

                const users = await User.find({}, "name role isOnline");

                io.emit("get_users", users);

            } catch (err) {

                console.error("Error fetching users:", err.message);

            }

            console.log("Client disconnected:", socket.id);

        });

    });

};

export default socketHandler;
