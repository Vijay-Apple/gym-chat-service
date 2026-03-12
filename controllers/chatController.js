import Chat from "../models/Chat.js";

// Get chat between two users
export const getChat = async (req, res) => {
    const { user1, user2 } = req.query;
    try {
        const chats = await Chat.find({
            $or: [
                { sender: user1, receiver: user2 },
                { sender: user2, receiver: user1 }
            ]
        }).sort({ createdAt: 1 });

        res.json(chats);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
