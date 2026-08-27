const express = require("express");

const router = express.Router();

const {
    createChat,
    getUserChats,
    sendMessage,
    getMessages
} = require("../controllers/chatController");

const authMiddleware = require("../middleware/authMiddleware");

// =========================================
// CREATE CHAT
// POST /chats
// =========================================

router.post(
    "/",
    authMiddleware,
    createChat
);

// =========================================
// GET ALL USER CHATS
// GET /chats/user
// =========================================

router.get(
    "/user",
    authMiddleware,
    getUserChats
);

// =========================================
// SEND MESSAGE
// POST /chats/:chatId/messages
// =========================================

router.post(
    "/:chatId/messages",
    authMiddleware,
    sendMessage
);

// =========================================
// GET CHAT MESSAGES
// GET /chats/:chatId/messages
// =========================================

router.get(
    "/:chatId/messages",
    authMiddleware,
    getMessages
);

module.exports = router;