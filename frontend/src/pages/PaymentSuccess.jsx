import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";


const PaymentSuccess = () => {

    const navigate = useNavigate();

    const [showPopup, setShowPopup] = useState(true);
    const [paymentStatus, setPaymentStatus] =
        useState("verifying");

    useEffect(() => {

        let timer;

        // =====================================
        // VERIFY PAYMENT
        // =====================================

        const verifyPayment = async () => {

            try {

                // =====================================
                // GET SESSION ID FROM URL
                // =====================================

                const params =
                    new URLSearchParams(
                        window.location.search
                    );

                const sessionId =
                    params.get("session_id");

                console.log(
                    "SESSION ID:",
                    sessionId
                );

                if (!sessionId) {

                    console.log(
                        "Session ID not found"
                    );

                    setPaymentStatus("failed");

                    return;
                }


                // =====================================
                // GET LOGIN TOKEN
                // =====================================

                const token =
                    localStorage.getItem("token");

                console.log(
                    "TOKEN:",
                    token
                );

                if (!token) {

                    console.log(
                        "Token not found"
                    );

                    setPaymentStatus("failed");

                    return;
                }


                // =====================================
                // VERIFY PAYMENT WITH BACKEND
                // =====================================

                const response =
                    await fetch(
                        `http://localhost:5001/api/payment/verify-payment/${sessionId}`,
                        {
                            method: "GET",

                            headers: {
                                Authorization:
                                    `Bearer ${token}`
                            }
                        }
                    );


                const data =
                    await response.json();


                console.log(
                    "PAYMENT VERIFY RESPONSE:",
                    data
                );


                // =====================================
                // CHECK PAYMENT RESULT
                // =====================================

                if (
                    response.ok &&
                    data.success
                ) {

                    console.log(
                        "PAYMENT VERIFIED SUCCESSFULLY"
                    );

                    console.log(
                        "ORDER:",
                        data.order
                    );

                    setPaymentStatus("success");


                    // =================================
                    // GO TO HOME AFTER 4 SECONDS
                    // =================================

                    timer = setTimeout(() => {

                        setShowPopup(false);

                        navigate("/");

                    }, 4000);

                } else {

                    console.log(
                        "PAYMENT VERIFICATION FAILED"
                    );

                    setPaymentStatus("failed");

                }

            } catch (error) {

                console.error(
                    "PAYMENT VERIFY ERROR:",
                    error
                );

                setPaymentStatus("failed");

            }

        };


        verifyPayment();


        // =====================================
        // CLEANUP TIMER
        // =====================================

        return () => {

            if (timer) {
                clearTimeout(timer);
            }

        };

    }, [navigate]);


    // =========================================
    // CLOSE POPUP
    // =========================================

    const handleClose = () => {

        setShowPopup(false);

    };


    // =========================================
    // HIDE POPUP
    // =========================================

    if (!showPopup) {
        return null;
    }


    // =========================================
    // UI
    // =========================================

    return (

        <div className="payment-popup-container">

            <div
                className={`payment-success-popup ${
                    paymentStatus === "failed"
                        ? "payment-failed"
                        : ""
                }`}
            >

                {/* =================================
                    ICON
                ================================= */}

                <div className="payment-success-icon">

                    {paymentStatus === "verifying"
                        ? "..."
                        : paymentStatus === "success"
                            ? "✓"
                            : "!"
                    }

                </div>


                {/* =================================
                    CONTENT
                ================================= */}

                <div className="payment-success-content">

                    {/* VERIFYING */}

                    {paymentStatus === "verifying" && (

                        <>
                            <h3>
                                Verifying Payment...
                            </h3>

                            <p>
                                Please wait while we confirm your payment.
                            </p>
                        </>

                    )}


                    {/* SUCCESS */}

                    {paymentStatus === "success" && (

                        <>
                            <h3>
                                Payment Successful 🎉
                            </h3>

                            <p>
                                Your order has been placed successfully.
                            </p>
                        </>

                    )}


                    {/* FAILED */}

                    {paymentStatus === "failed" && (

                        <>
                            <h3>
                                Payment Verification Failed
                            </h3>

                            <p>
                                Something went wrong while verifying payment.
                            </p>
                        </>

                    )}

                </div>


                {/* =================================
                    CLOSE BUTTON
                ================================= */}

                <button
                    className="payment-popup-close"
                    onClick={handleClose}
                >
                    ×
                </button>

            </div>

        </div>

    );

};

export default PaymentSuccess;