import React from "react";
import logo from "../assets/new logo.png";


const Footer = () => {

    return (

        <footer className="style-footer container-fluid">

            <div className="row footer-row">


                {/* =========================================
                   COLUMN 1 - LOGO & LOCATION
                ========================================= */}

                <div className="col-lg-4 col-md-4 col-12 footer-column">

                    <div className="footer-logo">

                        <img
                            src={logo}
                            alt="Style Zone Logo"
                        />

                    </div>


                    <p className="footer-location">

                        <i className="bi bi-geo-alt-fill"></i>

                        Madurai, Tamil Nadu, India

                    </p>

                </div>



                {/* =========================================
                   COLUMN 2 - ABOUT & LINKS
                ========================================= */}

                <div className="col-lg-4 col-md-4 col-12 footer-column">

                    <p className="footer-description">

                        Style Zone brings you trendy, elegant
                        and comfortable fashion for every occasion.

                    </p>


                    <div className="footer-links">

                        <a href="/">
                            Home
                        </a>

                        <a href="/about">
                            About Us
                        </a>

                    </div>

                </div>



                {/* =========================================
                   COLUMN 3 - SOCIAL MEDIA
                ========================================= */}

                <div className="col-lg-4 col-md-4 col-12 footer-column">

                    <h3>
                        Follow Us
                    </h3>


                    <div className="social-links">


                        {/* Instagram */}

                        <a
                            href="#"
                            aria-label="Instagram"
                            className="social-icon"
                        >

                            <i className="bi bi-instagram"></i>

                        </a>



                        {/* Facebook */}

                        <a
                            href="#"
                            aria-label="Facebook"
                            className="social-icon"
                        >

                            <i className="bi bi-facebook"></i>

                        </a>



                        {/* YouTube */}

                        <a
                            href="#"
                            aria-label="YouTube"
                            className="social-icon"
                        >

                            <i className="bi bi-youtube"></i>

                        </a>



                        {/* Pinterest */}

                        <a
                            href="#"
                            aria-label="Pinterest"
                            className="social-icon"
                        >

                            <i className="bi bi-pinterest"></i>

                        </a>

                    </div>

                </div>

            </div>



            {/* =========================================
               FOOTER BOTTOM
            ========================================= */}

            <div className="footer-bottom">

                <p>

                    © 2026 Style Zone.
                    All Rights Reserved.

                </p>

            </div>

        </footer>

    );

};


export default Footer;