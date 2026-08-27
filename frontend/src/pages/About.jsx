import React from "react";
import designer from "../assets/designer.jpg";
import cutout2 from "../assets/cutout 2.png";
import Carousel from 'react-bootstrap/Carousel';
import car1 from '../assets/car1.png';
import car3 from '../assets/car3.png';
import car4 from '../assets/car4.png';



function About() {
    return (
        <div className="about-page">

            {/* =========================================
               ABOUT STYLE ZONE
            ========================================= */}
            <section className="about-section">

                {/* LEFT - IMAGE */}
                <div className="about-image">
                    <img
                        src={designer}
                        alt="Style Zone"
                    />
                </div>

                {/* RIGHT - ABOUT CONTENT */}
                <div className="about-content">

                    <p className="about-small-title">
                        ABOUT STYLE ZONE
                    </p>

                    <h1>
                        Fashion That
                        <br />
                        Defines You
                    </h1>

                    <h2>
                        Our Story
                    </h2>

                    <p>
                        Style Zone was created with a simple idea —
                        to make fashion stylish, comfortable and
                        accessible for everyone.
                    </p>

                    <p>
                        We bring together carefully selected
                        clothing and modern styles to help you
                        find outfits that match your personality
                        and lifestyle.
                    </p>

                    <p>
                        From everyday wear to special occasions,
                        Style Zone is here to make choosing your
                        style simple and enjoyable.
                    </p>

                    <h2>
                        Our Goal
                    </h2>

                    <p>
                        Our goal is to provide trendy fashion,
                        good quality and an enjoyable shopping
                        experience for every Style Zone customer.
                    </p>

                </div>

            </section>
            {/* =========================================
   MEN'S FASHION ABOUT SECTION
========================================= */}
            <section className="men-about-section">

                <div className="men-about-card">

                    {/* TEXT */}
                    <div className="men-about-content">

                        <p className="men-about-label">
                            STYLE ZONE
                        </p>

                        <h2>
                            Fashion Made
                            <br />
                            For Every Man
                        </h2>

                        <p>
                            Discover timeless men's fashion designed
                            for confidence, comfort and modern style.
                        </p>

                        <p>
                            From smart formal looks to effortless
                            everyday outfits, Style Zone brings you
                            carefully selected styles for every occasion.
                        </p>

                    </div>

                    {/* MAN IMAGE */}
                    <div className="men-about-image">

                        <img
                            src={cutout2}
                            alt="Men's Fashion"
                        />

                    </div>

                </div>

            </section>


            <Carousel fade>
                <Carousel.Item>
                    <div className="carouselimg">
                        <img src={car1} text="First slide" />
                        <Carousel.Caption>
                            <h3>WELCOME TO STYLE ZONE</h3>
                            <p>Discover Your Style. Shop Our Latest Collections..</p>
                        </Carousel.Caption>
                    </div>
                </Carousel.Item>
                <Carousel.Item>

                    <img src={car3} text="First slide" />

                    <Carousel.Caption>
                    
                    </Carousel.Caption>
                </Carousel.Item>
                <Carousel.Item>
                    <img src={car4} text="First slide" />
                    <Carousel.Caption>
                       
                    </Carousel.Caption>
                </Carousel.Item>
            </Carousel>

        </div>
    );
}

export default About;