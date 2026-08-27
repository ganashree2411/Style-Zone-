import React, { useEffect, useState } from "react";
import "../Chat.css";
import socket from "../socket";

const API_URL = "http://localhost:5001";

const Chat = () => {
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [loadingChats, setLoadingChats] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);

    // =========================================
    // TYPING STATE
    // =========================================

    const [isTyping, setIsTyping] = useState(false);

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    // =====================================================
    // GET ID
    // =====================================================

    const getId = (value) => {
        if (!value) return "";

        if (typeof value === "object") {
            return String(value._id || value.id || "");
        }

        return String(value);
    };

    // =====================================================
    // TIME
    // =====================================================

    const formatTime = (date) => {
        if (!date) return "";

        const d = new Date(date);

        if (isNaN(d.getTime())) return "";

        return d.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // =====================================================
    // GET OTHER USER
    // YOUR DB USES senderId / receiverId
    // =====================================================

    const getOtherUser = (chat) => {
        if (!chat) return null;

        const currentUser = String(userId);

        const senderId = getId(chat.senderId);
        const receiverId = getId(chat.receiverId);

        console.log("================================");
        console.log("GET OTHER USER");
        console.log("Current user:", currentUser);
        console.log("Sender:", senderId);
        console.log("Receiver:", receiverId);
        console.log("================================");

        if (senderId === currentUser) {
            return chat.receiverId;
        }

        if (receiverId === currentUser) {
            return chat.senderId;
        }

        return null;
    };

    // =====================================================
    // SOCKET
    // =====================================================

    useEffect(() => {
        if (!userId || !token) return;

        console.log("================================");
        console.log("SOCKET SETUP");
        console.log("USER ID:", userId);
        console.log("================================");

        const joinRoom = () => {
            console.log("SOCKET CONNECTED");
            console.log("Socket ID:", socket.id);
            console.log("Joining room:", userId);

            socket.emit(
                "joinChat",
                String(userId)
            );
        };

        // =========================================
        // RECEIVE MESSAGE
        // =========================================

        const receiveMessage = (data) => {
            console.log("================================");
            console.log("RECEIVED SOCKET MESSAGE");
            console.log(data);
            console.log("================================");

            if (!data) return;

            const incomingChatId =
                data.chatId
                    ? String(data.chatId)
                    : "";

            const incomingMessageId =
                data._id
                    ? String(data._id)
                    : "";

            // -----------------------------------------
            // UPDATE CHAT LIST
            // -----------------------------------------

            setChats((previousChats) => {
                return previousChats.map((chat) => {
                    if (
                        String(chat.chatId) ===
                        incomingChatId
                    ) {
                        return {
                            ...chat,

                            lastMessage:
                                data.message || "",

                            time:
                                formatTime(
                                    data.createdAt
                                ),
                        };
                    }

                    return chat;
                });
            });

            // -----------------------------------------
            // ONLY ADD TO CURRENT CHAT
            // -----------------------------------------

            if (
                !selectedChat ||
                String(selectedChat.chatId) !==
                incomingChatId
            ) {
                return;
            }

            // -----------------------------------------
            // PREVENT DUPLICATE
            // -----------------------------------------

            setMessages((previousMessages) => {
                const exists =
                    previousMessages.some(
                        (msg) =>
                            String(msg._id) ===
                            incomingMessageId
                    );

                if (exists) {
                    return previousMessages;
                }

                const formatted = {
                    _id: data._id,

                    text:
                        data.message || "",

                    sender:
                        getId(data.senderId) ===
                            String(userId)
                            ? "user"
                            : "seller",

                    senderId:
                        data.senderId,

                    receiverId:
                        data.receiverId,

                    chatId:
                        incomingChatId,

                    time:
                        formatTime(
                            data.createdAt
                        ),
                };

                return [
                    ...previousMessages,
                    formatted,
                ];
            });
        };

        // =========================================
        // RECEIVE TYPING
        // =========================================

        const receiveTyping = (data) => {
            console.log("================================");
            console.log("RECEIVED TYPING");
            console.log(data);
            console.log("================================");

            if (!data) return;

            if (!selectedChat) return;

            const otherUser = getOtherUser(
                selectedChat
            );

            const otherUserId =
                getId(otherUser);

            if (
                String(data.senderId) ===
                String(otherUserId)
            ) {
                setIsTyping(true);
            }
        };

        // =========================================
        // RECEIVE STOP TYPING
        // =========================================

        const receiveStopTyping = (data) => {
            console.log("================================");
            console.log("RECEIVED STOP TYPING");
            console.log(data);
            console.log("================================");

            if (!data) return;

            if (!selectedChat) return;

            const otherUser = getOtherUser(
                selectedChat
            );

            const otherUserId =
                getId(otherUser);

            if (
                String(data.senderId) ===
                String(otherUserId)
            ) {
                setIsTyping(false);
            }
        };

        // =========================================
        // SOCKET ERROR
        // =========================================

        const connectError = (error) => {
            console.error(
                "SOCKET ERROR:",
                error
            );
        };

        // =========================================
        // SOCKET LISTENERS
        // =========================================

        socket.on(
            "connect",
            joinRoom
        );

        socket.on(
            "receiveMessage",
            receiveMessage
        );

        socket.on(
            "typing",
            receiveTyping
        );

        socket.on(
            "stopTyping",
            receiveStopTyping
        );

        socket.on(
            "connect_error",
            connectError
        );

        // =========================================
        // CONNECT
        // =========================================

        if (socket.connected) {
            joinRoom();
        } else {
            socket.connect();
        }

        // =========================================
        // CLEANUP
        // =========================================

        return () => {
            socket.off(
                "connect",
                joinRoom
            );

            socket.off(
                "receiveMessage",
                receiveMessage
            );

            socket.off(
                "typing",
                receiveTyping
            );

            socket.off(
                "stopTyping",
                receiveStopTyping
            );

            socket.off(
                "connect_error",
                connectError
            );
        };

    }, [userId, token, selectedChat]);

    // =====================================================
    // LOAD CHATS
    // =====================================================

    useEffect(() => {
        const loadChats = async () => {
            if (!token || !userId) return;

            try {
                setLoadingChats(true);

                console.log(
                    "========== LOAD CHATS =========="
                );

                const response = await fetch(
                    `${API_URL}/chats/user`,
                    {
                        method: "GET",

                        headers: {
                            Authorization:
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json",
                        },
                    }
                );

                const data =
                    await response.json();

                console.log(
                    "CHAT RESPONSE:",
                    data
                );

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Failed to load chats"
                    );
                }

                const chatList =
                    Array.isArray(data.chats)
                        ? data.chats
                        : [];

                const normalized =
                    chatList.map((chat) => {
                        const otherUser =
                            getOtherUser(chat);

                        const chatId =
                            String(chat._id);

                        return {
                            ...chat,

                            chatId,

                            senderId:
                                getId(
                                    chat.senderId
                                ),

                            receiverId:
                                getId(
                                    chat.receiverId
                                ),

                            userId:
                                getId(
                                    otherUser
                                ),

                            name:
                                otherUser?.name ||
                                "User",

                            email:
                                otherUser?.email ||
                                "",

                            lastMessage:
                                chat.lastMessage ||
                                "",

                            time:
                                formatTime(
                                    chat.updatedAt ||
                                    chat.createdAt
                                ),
                        };
                    });

                console.log(
                    "NORMALIZED CHATS:",
                    normalized
                );

                setChats(normalized);

            } catch (error) {
                console.error(
                    "LOAD CHATS ERROR:",
                    error
                );

                setChats([]);

            } finally {
                setLoadingChats(false);
            }
        };

        loadChats();

    }, [token, userId]);

    // =====================================================
    // LOAD MESSAGES FROM MESSAGE COLLECTION
    // =====================================================

    useEffect(() => {
        const loadMessages = async () => {
            if (
                !selectedChat ||
                !selectedChat.chatId ||
                !token
            ) {
                return;
            }

            try {
                setLoadingMessages(true);

                const chatId =
                    selectedChat.chatId;

                console.log("================================");
                console.log("LOAD MESSAGES");
                console.log("CHAT ID:", chatId);
                console.log("================================");

                const response = await fetch(
                    `${API_URL}/chats/${chatId}/messages`,
                    {
                        method: "GET",

                        headers: {
                            Authorization:
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json",
                        },
                    }
                );

                const data =
                    await response.json();

                console.log(
                    "MESSAGES RESPONSE:",
                    data
                );

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Failed to load messages"
                    );
                }

                const dbMessages =
                    Array.isArray(
                        data.messages
                    )
                        ? data.messages
                        : [];

                const formatted =
                    dbMessages.map(
                        (msg) => ({
                            _id:
                                msg._id,

                            text:
                                msg.message ||
                                "",

                            sender:
                                getId(
                                    msg.senderId
                                ) ===
                                    String(userId)
                                    ? "user"
                                    : "seller",

                            senderId:
                                msg.senderId,

                            receiverId:
                                msg.receiverId,

                            chatId:
                                chatId,

                            time:
                                formatTime(
                                    msg.createdAt
                                ),
                        })
                    );

                console.log(
                    "FORMATTED MESSAGES:",
                    formatted
                );

                setMessages(formatted);

            } catch (error) {
                console.error(
                    "LOAD MESSAGES ERROR:",
                    error
                );

                setMessages([]);

            } finally {
                setLoadingMessages(false);
            }
        };

        loadMessages();

    }, [
        selectedChat,
        token,
        userId,
    ]);

    // =====================================================
    // SELECT CHAT
    // =====================================================

    const handleSelectChat = (chat) => {
        console.log(
            "SELECTED CHAT:",
            chat
        );

        setSelectedChat(chat);

        setMessages([]);

        // Remove old typing indicator
        setIsTyping(false);
    };

    // =====================================================
    // TYPING
    // =====================================================

    const handleTyping = (e) => {
        const value =
            e.target.value;

        setMessage(value);

        if (
            !selectedChat ||
            !socket.connected
        ) {
            return;
        }

        const currentUserId =
            String(userId);

        const senderId =
            getId(
                selectedChat.senderId
            );

        const receiverId =
            getId(
                selectedChat.receiverId
            );

        let otherUserId = "";

        if (
            senderId ===
            currentUserId
        ) {
            otherUserId =
                receiverId;

        } else if (
            receiverId ===
            currentUserId
        ) {
            otherUserId =
                senderId;
        }

        if (!otherUserId) {
            console.log(
                "TYPING: receiver ID not found"
            );

            return;
        }

        // =========================================
        // USER IS TYPING
        // =========================================

        if (
            value.trim().length > 0
        ) {
            console.log(
                "TYPING TO:",
                otherUserId
            );

            socket.emit(
                "typing",
                {
                    senderId:
                        currentUserId,

                    receiverId:
                        otherUserId,
                }
            );

        }

        // =========================================
        // MESSAGE INPUT EMPTY
        // =========================================

        else {
            console.log(
                "STOP TYPING TO:",
                otherUserId
            );

            socket.emit(
                "stopTyping",
                {
                    senderId:
                        currentUserId,

                    receiverId:
                        otherUserId,
                }
            );
        }
    };

    // =====================================================
    // SEND MESSAGE
    // =====================================================

    const handleSendMessage = () => {
        if (!token || !userId) {
            alert(
                "Please login before sending a message."
            );

            return;
        }

        if (!selectedChat) {
            alert(
                "Please select a chat first."
            );

            return;
        }

        const text =
            message.trim();

        if (!text) return;

        if (sending) return;

        if (!socket.connected) {
            alert(
                "Socket is not connected."
            );

            console.error(
                "SOCKET NOT CONNECTED"
            );

            return;
        }

        // =========================================
        // STOP TYPING WHEN SENDING
        // =========================================

        const currentUserId =
            String(userId);

        const senderId =
            getId(
                selectedChat.senderId
            );

        const chatReceiverId =
            getId(
                selectedChat.receiverId
            );

        let receiverId = "";

        if (
            senderId ===
            currentUserId
        ) {
            receiverId =
                chatReceiverId;

        } else if (
            chatReceiverId ===
            currentUserId
        ) {
            receiverId =
                senderId;
        }

        if (receiverId) {
            socket.emit(
                "stopTyping",
                {
                    senderId:
                        currentUserId,

                    receiverId:
                        receiverId,
                }
            );
        }

        // =========================================
        // SEND MESSAGE
        // =========================================

        console.log("================================");
        console.log("SEND MESSAGE");
        console.log("Current User:", currentUserId);
        console.log("Receiver:", receiverId);
        console.log(
            "Chat ID:",
            selectedChat.chatId
        );
        console.log(
            "Message:",
            text
        );
        console.log("================================");

        if (!receiverId) {
            alert(
                "Seller/Buyer ID not found."
            );

            console.error(
                "SELECTED CHAT HAS NO OTHER USER:",
                selectedChat
            );

            return;
        }

        const messageData = {
            chatId:
                String(
                    selectedChat.chatId
                ),

            senderId:
                currentUserId,

            receiverId:
                receiverId,

            message:
                text,
        };

        console.log(
            "SOCKET SEND DATA:",
            messageData
        );

        setSending(true);

        socket.emit(
            "sendMessage",
            messageData,
            (response) => {
                console.log(
                    "SOCKET CALLBACK:",
                    response
                );

                setSending(false);

                if (
                    !response ||
                    response.success === false
                ) {
                    alert(
                        response?.message ||
                        "Message failed"
                    );

                    return;
                }

                setMessage("");

                console.log(
                    "MESSAGE SENT SUCCESSFULLY"
                );
            }
        );
    };

    // =====================================================
    // ENTER
    // =====================================================

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();

            handleSendMessage();
        }
    };

    // =====================================================
    // LOGIN CHECK
    // =====================================================

    if (!token || !userId) {
        return (
            <div className="chat-page">

                <div className="empty-chat">

                    <h2>
                        Please login to use chat
                    </h2>

                </div>

            </div>
        );
    }

    // =====================================================
    // UI
    // =====================================================

    return (
        <div className="chat-page">

            <div className="chat-page-title">

                <h1>
                    STYLE ZONE
                </h1>

            </div>

            <div className="chat-container">

                {/* =================================================
                    SIDEBAR
                ================================================= */}

                <div className="chat-sidebar">

                    <div className="chat-sidebar-header">

                        <h2>
                            Chats
                        </h2>

                    </div>

                    <div className="chat-search">

                        <span>
                            ⌕
                        </span>

                        <input
                            type="text"
                            placeholder="Search chats"
                        />

                    </div>

                    <div className="chat-list">

                        {loadingChats ? (

                            <div className="no-chats">

                                <p>
                                    Loading chats...
                                </p>

                            </div>

                        ) : chats.length === 0 ? (

                            <div className="no-chats">

                                <p>
                                    No chats yet
                                </p>

                                <small>
                                    Start a conversation
                                    from a product.
                                </small>

                            </div>

                        ) : (

                            chats.map((chat) => {

                                const active =
                                    selectedChat?.chatId ===
                                    chat.chatId;

                                return (

                                    <div
                                        key={
                                            chat.chatId
                                        }

                                        className={
                                            `chat-user ${active
                                                ? "active-chat"
                                                : ""
                                            }`
                                        }

                                        onClick={() =>
                                            handleSelectChat(
                                                chat
                                            )
                                        }
                                    >

                                        <div className="chat-avatar">

                                            {chat.name
                                                ? chat.name
                                                    .charAt(
                                                        0
                                                    )
                                                    .toUpperCase()
                                                : "U"}

                                        </div>

                                        <div className="chat-user-info">

                                            <div className="chat-user-top">

                                                <h3>
                                                    {
                                                        chat.name
                                                    }
                                                </h3>

                                                <span>
                                                    {
                                                        chat.time
                                                    }
                                                </span>

                                            </div>

                                            <p>
                                                {
                                                    chat.lastMessage ||
                                                    "No messages yet"
                                                }
                                            </p>

                                        </div>

                                    </div>
                                );
                            })
                        )}

                    </div>

                </div>

                {/* =================================================
                    MAIN CHAT
                ================================================= */}

                <div className="chat-main">

                    {selectedChat ? (

                        <div className="chat-main-header">

                            <div className="active-avatar">

                                {selectedChat.name
                                    ? selectedChat.name
                                        .charAt(0)
                                        .toUpperCase()
                                    : "U"}

                            </div>

                            <div>

                                <h2>
                                    {
                                        selectedChat.name
                                    }
                                </h2>

                                <p>
                                    {
                                        selectedChat.email ||
                                        "User"
                                    }
                                </p>

                                {/* =====================================
                                    TYPING INDICATOR
                                ===================================== */}

                                {isTyping && (
                                    <span className="typing-indicator">
                                        typing...
                                    </span>
                                )}

                            </div>

                        </div>

                    ) : (

                        <div className="chat-main-header">

                            <div>

                                <h2>
                                    Your Conversations
                                </h2>

                                <p>
                                    Select a user
                                    to view messages
                                </p>

                            </div>

                        </div>
                    )}

                    {/* =================================================
                        MESSAGES
                    ================================================= */}

                    <div className="chat-messages">

                        {!selectedChat ? (

                            <div className="empty-chat">

                                <h3>
                                    No conversation selected
                                </h3>

                                <p>
                                    Start a conversation
                                    from a product page.
                                </p>

                            </div>

                        ) : loadingMessages ? (

                            <div className="empty-chat">

                                <p>
                                    Loading messages...
                                </p>

                            </div>

                        ) : messages.length === 0 ? (

                            <div className="empty-chat">

                                <p>
                                    No messages yet.
                                </p>

                                <small>
                                    Send the first message.
                                </small>

                            </div>

                        ) : (

                            messages.map(
                                (msg, index) => (

                                    <div
                                        key={
                                            msg._id ||
                                            index
                                        }

                                        className={
                                            `message-wrapper ${msg.sender ===
                                                "user"
                                                ? "user"
                                                : "seller"
                                            }`
                                        }
                                    >

                                        <div
                                            className={
                                                `message-bubble ${msg.sender ===
                                                    "user"
                                                    ? "user-bubble"
                                                    : "seller-bubble"
                                                }`
                                            }
                                        >

                                            <p>
                                                {
                                                    msg.text
                                                }
                                            </p>

                                            <span>
                                                {
                                                    msg.time
                                                }
                                            </span>

                                        </div>

                                    </div>
                                )
                            )
                        )}

                    </div>

                    {/* =================================================
                        INPUT
                    ================================================= */}

                    {selectedChat && (

                        <div className="chat-input-area">

                            <input
                                type="text"

                                value={
                                    message
                                }

                                onChange={
                                    handleTyping
                                }

                                onKeyDown={
                                    handleKeyDown
                                }

                                placeholder="Type a message..."

                                disabled={
                                    sending
                                }
                            />

                            <button
                                className="send-chat-btn"

                                onClick={
                                    handleSendMessage
                                }

                                disabled={
                                    sending
                                }
                            >

                                {sending
                                    ? "..."
                                    : "➤"}

                            </button>

                        </div>
                    )}

                </div>

            </div>

        </div>
    );
};

export default Chat;