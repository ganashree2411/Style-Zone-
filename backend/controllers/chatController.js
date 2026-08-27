const Chat = require("../models/chat");
const Message = require("../models/message");

// =========================================
// CREATE CHAT
// POST /chats
// =========================================

const createChat = async (req, res) => {
    try {
        const { receiverId } = req.body;

        const senderId = req.user.userId;

        if (!senderId) {
            return res.status(401).json({
                message: "User not logged in"
            });
        }

        if (!receiverId) {
            return res.status(400).json({
                message: "Receiver ID is required"
            });
        }

        if (String(senderId) === String(receiverId)) {
            return res.status(400).json({
                message: "You cannot chat with yourself"
            });
        }

        // Find existing conversation
        let chat = await Chat.findOne({
            $or: [
                {
                    senderId: senderId,
                    receiverId: receiverId
                },
                {
                    senderId: receiverId,
                    receiverId: senderId
                }
            ]
        });

        // Create conversation if it doesn't exist
        if (!chat) {
            chat = await Chat.create({
                senderId: senderId,
                receiverId: receiverId
            });
        }

        return res.status(200).json({
            message: "Chat ready",
            chat: chat
        });

    } catch (error) {
        console.error("CREATE CHAT ERROR:", error);

        return res.status(500).json({
            message: "Unable to create chat",
            error: error.message
        });
    }
};


// =========================================
// GET ALL USER CHATS
// GET /chats/user
// =========================================

const getUserChats = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (!userId) {
            return res.status(401).json({
                message: "User not logged in"
            });
        }

        const chats = await Chat.find({
            $or: [
                {
                    senderId: userId
                },
                {
                    receiverId: userId
                }
            ]
        })
            .populate("senderId", "name email")
            .populate("receiverId", "name email")
            .sort({
                updatedAt: -1
            });

        return res.status(200).json({
            chats: chats
        });

    } catch (error) {
        console.error("GET USER CHATS ERROR:", error);

        return res.status(500).json({
            message: "Unable to load chats",
            error: error.message
        });
    }
};


// =========================================
// SEND MESSAGE
// POST /chats/:chatId/messages
// =========================================

const sendMessage = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { message } = req.body;

        const senderId = req.user.userId;

        if (!senderId) {
            return res.status(401).json({
                message: "User not logged in"
            });
        }

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Message is required"
            });
        }

        // Find chat
        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        // Check that logged-in user belongs to this chat
        const isParticipant =
            String(chat.senderId) === String(senderId) ||
            String(chat.receiverId) === String(senderId);

        if (!isParticipant) {
            return res.status(403).json({
                message: "You are not a participant in this chat"
            });
        }

        // Determine receiver
        const receiverId =
            String(chat.senderId) === String(senderId)
                ? chat.receiverId
                : chat.senderId;

        // Create message
        const newMessage = await Message.create({
            chatId: chatId,
            senderId: senderId,
            receiverId: receiverId,
            message: message.trim()
        });

        // Update chat timestamp
        chat.updatedAt = new Date();
        await chat.save();

        // Populate user information
        await newMessage.populate("senderId", "name email");
        await newMessage.populate("receiverId", "name email");

        return res.status(201).json({
            message: "Message sent successfully",
            data: newMessage
        });

    } catch (error) {
        console.error("SEND MESSAGE ERROR:", error);

        return res.status(500).json({
            message: "Unable to send message",
            error: error.message
        });
    }
};


// =========================================
// GET CHAT MESSAGES
// GET /chats/:chatId/messages
// =========================================

const getMessages = async (req, res) => {
    try {
        const { chatId } = req.params;

        const userId = req.user.userId;

        // Check chat
        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        // Check participant
        const isParticipant =
            String(chat.senderId) === String(userId) ||
            String(chat.receiverId) === String(userId);

        if (!isParticipant) {
            return res.status(403).json({
                message: "You are not a participant in this chat"
            });
        }

        // Get messages
        const messages = await Message.find({
            chatId: chatId
        })
            .populate("senderId", "name email")
            .populate("receiverId", "name email")
            .sort({
                createdAt: 1
            });

        return res.status(200).json({
            messages: messages
        });

    } catch (error) {
        console.error("GET MESSAGES ERROR:", error);

        return res.status(500).json({
            message: "Unable to load messages",
            error: error.message
        });
    }
};


// =========================================
// EXPORT
// =========================================

module.exports = {
    createChat,
    getUserChats,
    sendMessage,
    getMessages
};