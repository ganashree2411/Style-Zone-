const Stripe = require("stripe");

const {
    STRIPE_SECRET_KEY,
    FRONTEND_URL
} = require("../config/key");

const Product = require("../models/productModel");
const Order = require("../models/orders");

const stripe = new Stripe(STRIPE_SECRET_KEY);


// =========================================
// CREATE STRIPE CHECKOUT SESSION
// =========================================

const createCheckoutSession = async (req, res) => {

    try {

        const { productId } = req.body;

        // =====================================
        // CHECK PRODUCT ID
        // =====================================

        if (!productId) {

            return res.status(400).json({
                success: false,
                message: "Product ID is required"
            });

        }


        // =====================================
        // FIND PRODUCT IN MONGODB
        // =====================================

        const product =
            await Product.findById(productId);


        if (!product) {

            return res.status(404).json({
                success: false,
                message: "Product not found"
            });

        }


        console.log("PRODUCT FOR PAYMENT:");
        console.log("ID:", product._id);
        console.log("Name:", product.name);
        console.log("Price:", product.price);


        // =====================================
        // CHECK PRICE
        // =====================================

        const price = Number(product.price);


        if (!price || price <= 0) {

            return res.status(400).json({
                success: false,
                message: "Invalid product price"
            });

        }


        // =====================================
        // CREATE STRIPE CHECKOUT SESSION
        // =====================================

        const session =
            await stripe.checkout.sessions.create({

                payment_method_types: [
                    "card"
                ],

                line_items: [
                    {
                        price_data: {

                            currency: "inr",

                            product_data: {
                                name: product.name
                            },

                            // INR → paise
                            unit_amount:
                                Math.round(
                                    price * 100
                                )
                        },

                        quantity: 1
                    }
                ],
                mode: "payment",

                metadata: {
                    productId: String(product._id)
                },

                success_url:
                    `${FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,

                cancel_url:
                    `${FRONTEND_URL}/payment-cancel`
            });


        console.log(
            "Stripe Checkout Session Created:",
            session.id
        );


        // =====================================
        // SEND STRIPE URL TO REACT
        // =====================================

        return res.status(200).json({

            success: true,

            message:
                "Stripe Checkout Session created",

            url: session.url,

            sessionId: session.id

        });


    } catch (error) {

        console.error(
            "Stripe Checkout Error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Unable to create Stripe Checkout Session",

            error: error.message

        });

    }

};

const verifyPayment = async (req, res) => {
    try {
        const { sessionId } = req.params;

        console.log("================================");
        console.log("VERIFY PAYMENT CALLED");
        console.log("SESSION ID:", sessionId);
        console.log("USER ID:", req.user.userId);
        console.log("================================");

        const session =
            await stripe.checkout.sessions.retrieve(
                sessionId
            );

        console.log(
            "PAYMENT STATUS:",
            session.payment_status
        );

        if (session.payment_status !== "paid") {
            return res.status(400).json({
                success: false,
                message: "Payment is not completed"
            });
        }

        // Check if order already exists
        const existingOrder =
            await Order.findOne({
                stripeSessionId: session.id
            });

        if (existingOrder) {
            return res.json({
                success: true,
                message: "Order already exists",
                order: existingOrder
            });
        }

        // Get product ID from Stripe metadata
        const productId =
            session.metadata.productId;

        if (!productId) {
            return res.status(400).json({
                success: false,
                message: "Product ID not found"
            });
        }

        // Find product
        const product =
            await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Create order
        const order =
            await Order.create({

                userId: req.user.userId,

                productId: product._id,

                productName: product.name,

                price: Number(product.price),

                quantity: 1,

                totalAmount:
                    Number(product.price),

                stripeSessionId:
                    session.id,

                paymentStatus: "paid",

                orderStatus: "placed"
            });

        console.log("================================");
        console.log("ORDER SAVED SUCCESSFULLY");
        console.log("ORDER ID:", order._id);
        console.log("================================");

        return res.status(200).json({
            success: true,
            message: "Payment verified and order saved",
            order
        });

    } catch (error) {

        console.error(
            "VERIFY PAYMENT ERROR:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to verify payment",
            error: error.message
        });
    }
};
module.exports = {
    createCheckoutSession,
    verifyPayment
};