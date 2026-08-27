const http = require("http");
const { Server } = require("socket.io");

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const {
    MONGO_URI,
    FRONTEND_URL
} = require("./config/key");

const { connectRedis } = require("./config/redisClient");

const chatRoutes = require("./routes/chatRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const Chat = require("./models/chat");
const Message = require("./models/message");

// =========================================
// APP
// =========================================

const app = express();
const server = http.createServer(app);

// =========================================
// CORS
// =========================================

app.use(
    cors({
        origin: FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]
    })
);

// =========================================
// JSON
// =========================================

app.use(express.json());

// =========================================
// STATIC PRODUCT IMAGES
// =========================================

app.use(
    "/productimg",
    express.static("public/productsimg")
);

// =========================================
// NORMAL ROUTES
// =========================================

app.use("/users", userRoutes);

app.use("/products", productRoutes);

app.use("/chats", chatRoutes);

app.use("/api/payment", paymentRoutes);

// =========================================
// TEST ROUTE
// =========================================

app.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Main server is working"
    });
});

// =========================================
// REDIS HELPER
// =========================================

function getConversationKey(user1, user2) {

    const users = [
        String(user1),
        String(user2)
    ].sort();

    return `chat:${users[0]}:${users[1]}`;
}

// =========================================
// STORE CHAT MESSAGE IN REDIS
// =========================================

app.post(
    "/redis/chat/store",
    async (req, res) => {

        try {

            const {
                senderId,
                receiverId,
                message,
                productId
            } = req.body;

            if (
                !senderId ||
                !receiverId ||
                !message
            ) {

                return res.status(400).json({
                    success: false,
                    message:
                        "senderId, receiverId and message are required"
                });

            }

            const redisKey =
                getConversationKey(
                    senderId,
                    receiverId
                );

            const chatMessage = {

                senderId:
                    String(senderId),

                receiverId:
                    String(receiverId),

                productId:
                    productId
                        ? String(productId)
                        : null,

                message:
                    message.trim(),

                createdAt:
                    new Date().toISOString()
            };

            const {
                redisClient
            } = require("./config/redisClient");

            await redisClient.rPush(
                redisKey,
                JSON.stringify(chatMessage)
            );

            console.log(
                "CHAT STORED IN REDIS:",
                redisKey
            );

            res.json({
                success: true,
                message:
                    "Chat message stored in Redis",
                key: redisKey,
                data: chatMessage
            });

        } catch (error) {

            console.error(
                "Redis store error:",
                error
            );

            res.status(500).json({
                success: false,
                message:
                    "Failed to store chat",
                error:
                    error.message
            });
        }
    }
);

// =========================================
// GET CHAT FROM REDIS
// =========================================

app.get(
    "/redis/chat/:senderId/:receiverId",
    async (req, res) => {

        try {

            const {
                senderId,
                receiverId
            } = req.params;

            const redisKey =
                getConversationKey(
                    senderId,
                    receiverId
                );

            const {
                redisClient
            } = require("./config/redisClient");

            const messages =
                await redisClient.lRange(
                    redisKey,
                    0,
                    -1
                );

            const formattedMessages =
                messages.map((item) => {

                    try {
                        return JSON.parse(item);
                    } catch {
                        return item;
                    }

                });

            res.json({
                success: true,
                message:
                    "Chat fetched from Redis",
                key: redisKey,
                count:
                    formattedMessages.length,
                data:
                    formattedMessages
            });

        } catch (error) {

            console.error(
                "Redis get chat error:",
                error
            );

            res.status(500).json({
                success: false,
                message:
                    "Failed to get chat",
                error:
                    error.message
            });
        }
    }
);

// =========================================
// DELETE CHAT FROM REDIS
// =========================================

app.delete(
    "/redis/chat/:senderId/:receiverId",
    async (req, res) => {

        try {

            const {
                senderId,
                receiverId
            } = req.params;

            const redisKey =
                getConversationKey(
                    senderId,
                    receiverId
                );

            const {
                redisClient
            } = require("./config/redisClient");

            await redisClient.del(
                redisKey
            );

            console.log(
                "Redis chat deleted:",
                redisKey
            );

            res.json({
                success: true,
                message:
                    "Chat removed from Redis",
                key: redisKey
            });

        } catch (error) {

            console.error(
                "Redis delete chat error:",
                error
            );

            res.status(500).json({
                success: false,
                message:
                    "Failed to delete chat",
                error:
                    error.message
            });
        }
    }
);

// =========================================
// SOCKET.IO
// =========================================

const io = new Server(server, {

    cors: {

        origin:
            FRONTEND_URL ||
            "http://localhost:5173",

        methods: [
            "GET",
            "POST"
        ]
    }
});

// =========================================
// SOCKET CONNECTION
// =========================================

io.on(
    "connection",
    (socket) => {

        console.log(
            "================================"
        );

        console.log(
            "SOCKET CONNECTED"
        );

        console.log(
            "Socket ID:",
            socket.id
        );

        console.log(
            "================================"
        );

        // =====================================
        // JOIN USER ROOM
        // =====================================

        socket.on(
            "joinChat",
            (userId) => {

                if (!userId) {

                    console.log(
                        "joinChat: userId missing"
                    );

                    return;
                }

                const roomId =
                    String(userId);

                socket.join(roomId);

                console.log(
                    `User ${roomId} joined room`
                );
            }
        );

        // =====================================
        // TYPING
        // =====================================

        socket.on(
            "typing",
            (data) => {

                const {
                    senderId,
                    receiverId
                } = data || {};

                if (
                    !senderId ||
                    !receiverId
                ) {
                    return;
                }

                io
                    .to(String(receiverId))
                    .emit(
                        "typing",
                        {
                            senderId:
                                String(senderId)
                        }
                    );
            }
        );

        // =====================================
        // STOP TYPING
        // =====================================

        socket.on(
            "stopTyping",
            (data) => {

                const {
                    senderId,
                    receiverId
                } = data || {};

                if (
                    !senderId ||
                    !receiverId
                ) {
                    return;
                }

                io
                    .to(String(receiverId))
                    .emit(
                        "stopTyping",
                        {
                            senderId:
                                String(senderId)
                        }
                    );
            }
        );

        // =====================================
        // SEND MESSAGE
        // =====================================

        socket.on(
            "sendMessage",
            async (
                data,
                callback
            ) => {

                try {

                    const {
                        chatId,
                        senderId,
                        receiverId,
                        productId,
                        message
                    } = data || {};

                    console.log(
                        "================================"
                    );

                    console.log(
                        "SOCKET MESSAGE RECEIVED"
                    );

                    console.log(
                        "DATA:",
                        data
                    );

                    console.log(
                        "================================"
                    );

                    // =================================
                    // VALIDATION
                    // =================================

                    if (!senderId) {

                        return callback?.({
                            success: false,
                            message:
                                "Sender ID missing"
                        });
                    }

                    if (!receiverId) {

                        return callback?.({
                            success: false,
                            message:
                                "Receiver ID missing"
                        });
                    }

                    if (
                        !message ||
                        !message.trim()
                    ) {

                        return callback?.({
                            success: false,
                            message:
                                "Message cannot be empty"
                        });
                    }

                    // =================================
                    // FIND CHAT
                    // =================================

                    let chat = null;

                    if (chatId) {

                        try {

                            chat =
                                await Chat.findById(
                                    chatId
                                );

                        } catch (error) {

                            console.log(
                                "Invalid chatId:",
                                chatId
                            );
                        }
                    }

                    if (!chat) {

                        chat =
                            await Chat.findOne({

                                $or: [

                                    {
                                        senderId:
                                            senderId,

                                        receiverId:
                                            receiverId
                                    },

                                    {
                                        senderId:
                                            receiverId,

                                        receiverId:
                                            senderId
                                    }

                                ]
                            });
                    }

                    // =================================
                    // CREATE CHAT
                    // =================================

                    if (!chat) {

                        chat =
                            await Chat.create({

                                senderId:
                                    senderId,

                                receiverId:
                                    receiverId,

                                messages: []
                            });

                        console.log(
                            "NEW CHAT CREATED:",
                            chat._id
                        );
                    }

                    // =================================
                    // SAVE MESSAGE MONGODB
                    // =================================

                    const savedMessage =
                        await Message.create({

                            chatId:
                                chat._id,

                            senderId:
                                senderId,

                            receiverId:
                                receiverId,

                            ...(productId
                                ? {
                                    productId:
                                        productId
                                }
                                : {}),

                            message:
                                message.trim(),

                            createdAt:
                                new Date()
                        });

                    // =================================
                    // UPDATE CHAT
                    // =================================

                    await Chat.findByIdAndUpdate(
                        chat._id,
                        {
                            $set: {
                                updatedAt:
                                    new Date()
                            }
                        }
                    );

                    // =================================
                    // SAVE REDIS
                    // =================================

                    const redisKey =
                        getConversationKey(
                            senderId,
                            receiverId
                        );

                    const {
                        redisClient
                    } = require(
                        "./config/redisClient"
                    );

                    const redisMessage = {

                        _id:
                            String(
                                savedMessage._id
                            ),

                        chatId:
                            String(
                                chat._id
                            ),

                        senderId:
                            String(
                                senderId
                            ),

                        receiverId:
                            String(
                                receiverId
                            ),

                        productId:
                            productId
                                ? String(productId)
                                : null,

                        message:
                            savedMessage.message,

                        createdAt:
                            savedMessage.createdAt
                    };

                    await redisClient.rPush(
                        redisKey,
                        JSON.stringify(
                            redisMessage
                        )
                    );

                    console.log(
                        "MESSAGE STORED IN REDIS:",
                        redisKey
                    );

                    // =================================
                    // SEND MESSAGE DATA
                    // =================================

                    const messageData = {

                        _id:
                            String(
                                savedMessage._id
                            ),

                        chatId:
                            String(
                                chat._id
                            ),

                        senderId:
                            String(
                                senderId
                            ),

                        receiverId:
                            String(
                                receiverId
                            ),

                        productId:
                            productId
                                ? String(productId)
                                : null,

                        message:
                            savedMessage.message,

                        createdAt:
                            savedMessage.createdAt
                    };

                    // =================================
                    // SEND TO RECEIVER
                    // =================================

                    io
                        .to(String(receiverId))
                        .emit(
                            "receiveMessage",
                            messageData
                        );

                    // =================================
                    // SEND TO SENDER
                    // =================================

                    io
                        .to(String(senderId))
                        .emit(
                            "receiveMessage",
                            messageData
                        );

                    // =================================
                    // CALLBACK
                    // =================================

                    callback?.({

                        success: true,

                        message:
                            "Message sent successfully",

                        data:
                            messageData
                    });

                } catch (error) {

                    console.error(
                        "SEND MESSAGE ERROR:",
                        error
                    );

                    callback?.({

                        success: false,

                        message:
                            error.message ||
                            "Failed to send message"
                    });
                }
            }
        );

        // =====================================
        // DISCONNECT
        // =====================================

        socket.on(
            "disconnect",
            () => {

                console.log(
                    "Socket disconnected:",
                    socket.id
                );
            }
        );
    }
);

// =========================================
// START SERVER
// =========================================

async function startServer() {

    try {

        // =================================
        // MONGODB
        // =================================

        await mongoose.connect(
            MONGO_URI
        );

        console.log(
            "MongoDB connected"
        );

        // =================================
        // REDIS
        // =================================

        await connectRedis();

        console.log(
            "================================"
        );

        console.log(
            "MongoDB + Redis are ready"
        );

        console.log(
            "================================"
        );

        // =================================
        // SERVER
        // =================================

        server.listen(
            5001,
            () => {

                console.log(
                    "================================"
                );

                console.log(
                    "Server is running on port 5001"
                );

                console.log(
                    "================================"
                );
            }
        );

    } catch (error) {

        console.error(
            "Server startup failed:",
            error
        );

        process.exit(1);
    }
}

startServer();