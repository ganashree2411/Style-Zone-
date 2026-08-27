import React from "react";
import shirt from "../assets/shirt.jpg";

function Contact() {
    return (
        <div
            className="contact-page"
            style={{ backgroundImage: `url(${shirt})` }}
        >

            {/* DARK OVERLAY */}
            <div className="contact-overlay"></div>

            <div className="container contact-container">

                <div className="row align-items-center">

                    {/* =========================================
                       LEFT COLUMN
                    ========================================= */}
                    <div className="col-lg-6 col-md-6 col-12">

                        <div className="contact-info">

                            <p className="contact-label">
                                STYLE ZONE
                            </p>

                            <h1>
                                Contact Us
                            </h1>

                            <p className="contact-description">
                                We'd love to hear from you.
                                Get in touch with us for any
                                questions or assistance.
                            </p>


                            {/* ADDRESS */}
                            <div className="contact-detail">

                                <div className="contact-icon">
                                    📍
                                </div>

                                <div>
                                    <h3>Address</h3>
                                    <p>
                                        Madurai, Tamil Nadu, India
                                    </p>
                                </div>

                            </div>


                            {/* PHONE */}
                            <div className="contact-detail">

                                <div className="contact-icon">
                                    📞
                                </div>

                                <div>
                                    <h3>Phone</h3>
                                    <p>
                                        +91 11122 24242
                                    </p>
                                </div>

                            </div>


                            {/* EMAIL */}
                            <div className="contact-detail">

                                <div className="contact-icon">
                                    ✉
                                </div>

                                <div>
                                    <h3>Email</h3>
                                    <p>
                                        stylezone@gmail.com
                                    </p>
                                </div>

                            </div>

                        </div>

                    </div>


                    {/* =========================================
                       RIGHT COLUMN - FORM
                    ========================================= */}
                    <div className="col-lg-6 col-md-6 col-12">

                        <div className="contact-form-box">

                            <h2>
                                Send Message
                            </h2>

                            <form>

                                <input
                                    type="text"
                                    placeholder="Full Name"
                                />

                                <input
                                    type="email"
                                    placeholder="Email"
                                />

                                <textarea
                                    rows="5"
                                    placeholder="Type your message..."
                                ></textarea>

                                <button type="submit">
                                    SEND
                                </button>

                            </form>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Contact;