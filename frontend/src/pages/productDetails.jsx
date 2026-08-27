import React, {
    useEffect,
    useLayoutEffect,
    useState
} from "react";

import {
    useParams,
    useNavigate
} from "react-router-dom";

import { getAllProducts } from "../API/apis";

function ProductDetails() {

    const navigate = useNavigate();
    const { id } = useParams();

    // ================= STATE =================

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    const [showChat, setShowChat] = useState(false);
    const [message, setMessage] = useState("");
    const [showSuccess, setShowSuccess] = useState(false);
    const [sending, setSending] = useState(false);


    // ================= SCROLL TO TOP =================

    useLayoutEffect(() => {
        window.scrollTo(0, 0);
    }, []);


    // ================= FETCH PRODUCT =================

    useEffect(() => {

        const fetchProduct = async () => {

            try {

                const response = await getAllProducts();

                console.log(
                    "ALL PRODUCTS:",
                    response.data.products
                );

                console.log(
                    "SELECTED PRODUCT ID:",
                    id
                );

                const foundProduct =
                    response.data.products.find(
                        (item) =>
                            String(item._id) ===
                            String(id)
                    );

                console.log(
                    "SELECTED PRODUCT:",
                    foundProduct
                );

                setProduct(
                    foundProduct || null
                );

            } catch (error) {

                console.error(
                    "PRODUCT DETAILS ERROR:",
                    error.response?.data ||
                    error.message
                );

                setProduct(null);

            } finally {

                setLoading(false);

            }

        };

        fetchProduct();

    }, [id]);


    // ================= SEND MESSAGE =================

    const handleSendMessage = async () => {

        // =========================================
        // LOGIN CHECK
        // =========================================

        const token =
            localStorage.getItem("token");

        const senderId =
            localStorage.getItem("userId");

        if (!token || !senderId) {

            alert(
                "Please login before sending a message."
            );

            return;
        }


        // =========================================
        // MESSAGE CHECK
        // =========================================

        if (!message.trim()) {

            alert(
                "Please type a message."
            );

            return;
        }


        // =========================================
        // PREVENT DOUBLE SEND
        // =========================================

        if (sending) {
            return;
        }


        // =========================================
        // GET SELLER ID
        // =========================================

        let receiverId =
            product?.userId;


        if (
            receiverId &&
            typeof receiverId === "object"
        ) {

            receiverId =
                receiverId._id ||
                receiverId.id;

        }


        // =========================================
        // SELLER CHECK
        // =========================================

        if (!receiverId) {

            alert(
                "Seller information not found."
            );

            console.log(
                "PRODUCT DATA:",
                product
            );

            return;
        }


        // =========================================
        // PRODUCT CHECK
        // =========================================

        const productId =
            product?._id;


        if (!productId) {

            alert(
                "Product information not found."
            );

            return;
        }


        // =========================================
        // PREVENT SELF CHAT
        // =========================================

        if (
            String(senderId) ===
            String(receiverId)
        ) {

            alert(
                "You cannot chat with your own product."
            );

            return;
        }


        console.log(
            "========== BUYER SEND =========="
        );

        console.log(
            "BUYER:",
            senderId
        );

        console.log(
            "SELLER:",
            receiverId
        );

        console.log(
            "PRODUCT:",
            productId
        );

        console.log(
            "MESSAGE:",
            message
        );


        try {

            setSending(true);


            // =========================================
            // STEP 1
            // CREATE OR FIND CHAT
            // =========================================

            console.log(
                "========== CREATE / FIND CHAT =========="
            );

            const chatResponse =
                await fetch(
                    "http://localhost:5001/chats",
                    {
                        method: "POST",

                        headers: {
                            Authorization:
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            receiverId:
                                String(receiverId)
                        })
                    }
                );


            const chatData =
                await chatResponse.json();


            console.log(
                "CHAT RESPONSE:",
                chatData
            );


            if (!chatResponse.ok) {

                throw new Error(
                    chatData.message ||
                    "Unable to create chat"
                );

            }


            // =========================================
            // GET CHAT ID
            // =========================================

            const chatId =
                chatData.chat?._id;


            console.log(
                "CHAT ID:",
                chatId
            );


            if (!chatId) {

                throw new Error(
                    "Chat ID was not returned by server."
                );

            }


            // =========================================
            // STEP 2
            // SAVE MESSAGE
            // =========================================

            console.log(
                "========== SAVE MESSAGE =========="
            );


            const messageResponse =
                await fetch(
                    `http://localhost:5001/chats/${chatId}/messages`,
                    {
                        method: "POST",

                        headers: {
                            Authorization:
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            message:
                                message.trim()
                        })
                    }
                );


            const messageData =
                await messageResponse.json();


            console.log(
                "MESSAGE RESPONSE:",
                messageData
            );


            if (!messageResponse.ok) {

                throw new Error(
                    messageData.message ||
                    "Unable to send message"
                );

            }


            // =========================================
            // SUCCESS
            // =========================================

            console.log(
                "MESSAGE SAVED SUCCESSFULLY ✅"
            );


            setMessage("");

            setShowChat(false);

            setShowSuccess(true);


            setTimeout(() => {

                setShowSuccess(false);

            }, 2000);


        } catch (error) {

            console.error(
                "SEND MESSAGE ERROR:",
                error
            );


            alert(
                error.message ||
                "Unable to send message"
            );


        } finally {

            setSending(false);

        }

    };




    // ================= STRIPE CHECKOUT =================

    const handleCheckout = async () => {
        try {
            console.log("Starting Stripe Checkout...");

            const response = await fetch(
                "http://localhost:5001/api/payment/create-checkout-session",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        productId: product._id
                    })
                }
            );

            const data = await response.json();

            console.log("STRIPE RESPONSE:", data);

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message ||
                    "Unable to create checkout session"
                );
            }

            window.location.href = data.url;

        } catch (error) {
            console.error(
                "STRIPE CHECKOUT ERROR:",
                error
            );

            alert(
                error.message ||
                "Payment could not be started"
            );
        }
    };

    // ================= LOADING =================

    if (loading) {

        return (

            <div className="product-not-found">

                <h2>
                    Loading product...
                </h2>

            </div>

        );

    }


    // ================= PRODUCT NOT FOUND =================

    if (!product) {

        return (

            <div className="product-not-found">

                <h2>
                    Product not found
                </h2>

            </div>

        );

    }


    // ================= IMAGE NAME =================

    const imageName =
        product.image
            ? product.image
                .split("\\")
                .pop()
                .split("/")
                .pop()
            : "";


    // ================= IMAGE URL =================

    const imageUrl =
        `http://localhost:5001/productimg/${imageName}`;




    // ================= UI =================

    return (

        <div className="product-details-page">


            {/* ================= PRODUCT IMAGE ================= */}

            <div className="product-details-image">

                <img
                    src={imageUrl}
                    alt={product.name}

                    onError={(e) => {

                        console.error(
                            "PRODUCT IMAGE ERROR:",
                            product.image,
                            imageUrl
                        );

                        e.target.style.display =
                            "none";

                    }}
                />

            </div>


            {/* ================= PRODUCT INFORMATION ================= */}

            <div className="product-details-info">


                {/* CATEGORY */}

                <p className="product-category">

                    {product.category ||
                        "STYLE ZONE"}

                </p>


                {/* PRODUCT NAME */}

                <h1>

                    {product.name}

                </h1>


                {/* PRICE */}

                <div className="product-price">

                    <span className="current-price">

                        ₹{product.price}

                    </span>

                </div>


                {/* DESCRIPTION */}

                <div className="product-description">

                    <h3>
                        Description
                    </h3>

                    <p className="product-description-text">

                        {product.description}

                    </p>

                </div>


                {/* ================= BUTTONS ================= */}

                <div className="product-details-actions">


                    {/* BUY NOW */}
                    {/* ================= BUY NOW ================= */}

                    <button
                        className="product-buy-btn"
                        onClick={handleCheckout}
                    >
                        Buy Now
                    </button>


                    {/* ================= CHAT WITH SELLER ================= */}

                    <button
                        className="chat-seller-btn"

                        onClick={() => {

                            const token =
                                localStorage.getItem(
                                    "token"
                                );

                            const userId =
                                localStorage.getItem(
                                    "userId"
                                );


                            // LOGIN CHECK

                            if (
                                !token ||
                                !userId
                            ) {

                                alert(
                                    "Please login before chatting with the seller."
                                );

                                return;
                            }


                            // GET SELLER

                            let sellerId =
                                product?.userId;


                            if (
                                sellerId &&
                                typeof sellerId ===
                                "object"
                            ) {

                                sellerId =
                                    sellerId._id ||
                                    sellerId.id;

                            }


                            // SELLER CHECK

                            if (!sellerId) {

                                alert(
                                    "Seller information not found."
                                );

                                return;
                            }


                            // SELF CHAT CHECK

                            if (
                                String(userId) ===
                                String(sellerId)
                            ) {

                                alert(
                                    "You cannot chat with your own product."
                                );

                                return;
                            }


                            // OPEN CHAT POPUP

                            setShowChat(true);

                        }}
                    >

                        CHAT WITH SELLER

                    </button>


                </div>

            </div>


            {/* ================================================= */}
            {/* CHAT POPUP */}
            {/* ================================================= */}

            {showChat && (

                <div className="chat-overlay">


                    <div className="chat-popup">


                        {/* ================= HEADER ================= */}

                        <div className="chat-popup-header">

                            <div>

                                <h3>
                                    Chat with Seller
                                </h3>

                                <p>
                                    {product.name}
                                </p>

                            </div>


                            <button
                                className="chat-close-btn"

                                onClick={() =>
                                    setShowChat(false)
                                }
                            >

                                ×

                            </button>

                        </div>


                        {/* ================= MESSAGE BOX ================= */}

                        <div className="chat-message-box">

                            <label>
                                Type your message here
                            </label>


                            <textarea

                                placeholder="Type your message here..."

                                rows="5"

                                value={message}

                                onChange={(e) =>
                                    setMessage(
                                        e.target.value
                                    )
                                }

                                onKeyDown={(e) => {

                                    if (
                                        e.key ===
                                        "Enter" &&
                                        !e.shiftKey
                                    ) {

                                        e.preventDefault();

                                        handleSendMessage();

                                    }

                                }}

                            />

                        </div>


                        {/* ================= SEND ================= */}

                        <button
                            className="send-message-btn"

                            onClick={
                                handleSendMessage
                            }

                            disabled={sending}
                        >

                            {sending
                                ? "SENDING..."
                                : "SEND MESSAGE"}

                        </button>


                    </div>

                </div>

            )}


            {/* ================================================= */}
            {/* SUCCESS POPUP */}
            {/* ================================================= */}

            {showSuccess && (

                <div className="success-message-popup">

                    ✓ Message sent successfully

                </div>

            )}

        </div>

    );

}


export default ProductDetails;