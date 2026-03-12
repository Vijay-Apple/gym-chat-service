import express from "express";
import Chat from "../models/Chat.js";

const router = express.Router();


// GET CHAT
router.get("/", async (req, res) => {

    const { user1, user2 } = req.query;

    if (!user1 || !user2) {
        return res.status(400).json({ message: "Both users required" });
    }

    try {

        const chats = await Chat.find({
            $or: [
                { sender: user1, receiver: user2 },
                { sender: user2, receiver: user1 }
            ]
        })
            .populate("sender", "name")
            .populate("receiver", "name")
            .sort({ createdAt: 1 });

        res.json(chats);

    } catch (error) {

        res.status(500).json({ message: error.message });

    }

});


// DELETE MESSAGE
router.delete("/:id", async (req, res) => {

    const msgId = req.params.id;
    const userId = req.query.userId;

    try {

        const message = await Chat.findById(msgId);

        if (!message) {
            return res.status(404).json({ message: "Message not found" });
        }

        if (message.sender.toString() !== userId) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await message.deleteOne();

        res.json({ message: "Message deleted successfully" });

    } catch (error) {

        res.status(500).json({ message: error.message });

    }

});

export default router;

