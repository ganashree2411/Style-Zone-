import React from "react";

const PaymentCancel = () => {
    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "#f8f5f2"
            }}
        >
            <div
                style={{
                    width: "400px",
                    padding: "40px",
                    textAlign: "center",
                    background: "#ffffff",
                    borderRadius: "20px",
                    boxShadow:
                        "0 10px 30px rgba(0,0,0,0.1)"
                }}
            >
                <h1
                    style={{
                        fontSize: "60px"
                    }}
                >
                    ❌
                </h1>

                <h2>
                    Payment Cancelled
                </h2>

                <p>
                    Your payment was cancelled.
                </p>

                <p>
                    No order has been placed.
                </p>
            </div>
        </div>
    );
};

export default PaymentCancel;