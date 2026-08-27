const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        productName: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true
        },

        quantity: {
            type: Number,
            default: 1
        },

        totalAmount: {
            type: Number,
            required: true
        },

        stripeSessionId: {
            type: String,
            required: true,
            unique: true
        },

        paymentStatus: {
            type: String,
            default: "paid"
        },

        orderStatus: {
            type: String,
            default: "placed"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Order", orderSchema);