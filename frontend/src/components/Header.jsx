import React, { useState } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Form from "react-bootstrap/Form";
import { NavLink, useLocation } from "react-router-dom";
import { Link } from "react-router-dom";
import logo from "../assets/new logo.png";
import { signup, login, addProduct } from "../API/apis";
import chat from "/chat.png";
import { useNavigate } from "react-router-dom";




const Header = () => {
    const navigate = useNavigate();
    const currentLocation = useLocation();
    const isHomePage = currentLocation.pathname === "/";
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [show, setShow] = useState(false);
    const [showSignup, setShowSignup] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const location = useLocation();
    const [productName, setProductName] = useState("");
    const [productDescription, setProductDescription] = useState("");
    const [productPrice, setProductPrice] = useState("");
    const [productCategory, setProductCategory] = useState("");
    const [productImage, setProductImage] = useState("");

    /* =========================================
       CHECK PRODUCT DETAILS PAGE
    ========================================= */
    const isProductPage = location.pathname.startsWith("/product/");

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const handleSignupClose = () => setShowSignup(false);
    const handleSignupShow = () => setShowSignup(true);
    const handleSignupSubmit = async () => {

        // Check password
        if (password !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        try {
            const response = await signup({
                name: name,
                email: email,
                password: password
            });

            alert(response.data.message);

            // Close signup modal
            handleSignupClose();

            // Clear fields
            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");

        } catch (error) {

            console.log("SIGNUP ERROR:", error);
            console.log("BACKEND RESPONSE:", error.response?.data);

            alert(
                error.response?.data?.message ||
                "Signup failed"
            );
        }
    };

    const handleLoginSubmit = async () => {

        try {

            const response = await login({
                email: email,
                password: password
            });

            console.log("LOGIN SUCCESS:", response.data);

            alert(response.data.message);

            // Save JWT token
            localStorage.setItem("token", response.data.token);

            // Save logged-in user ID
            const token = response.data.token;

            localStorage.setItem("token", token);

            const userId =
                response.data.user?._id ||
                response.data.user?.id ||
                response.data.userId ||
                response.data._id;

            if (userId) {
                localStorage.setItem("userId", String(userId));
                console.log("USER ID SAVED:", userId);
            } else {
                console.error(
                    "USER ID NOT FOUND:",
                    response.data
                );
            }

            setToken(token);

            // Close login modal
            handleClose();

            // Clear fields
            setEmail("");
            setPassword("");

        } catch (error) {

            console.log("LOGIN ERROR:", error);
            console.log("BACKEND RESPONSE:", error.response?.data);

            alert(
                error.response?.data?.message ||
                "Login failed"
            );
        }
    };

    const [showAddProduct, setShowAddProduct] = useState(false);

    const handleAddProductShow = () => {
        setShowAddProduct(true);
    };

    const handleAddProductClose = () => {
        setShowAddProduct(false);
    };
    const handleAddProductSubmit = async () => {

        try {

            // Get JWT token
            const token = localStorage.getItem("token");

            // Check login
            if (!token) {
                alert("Please login first");
                return;
            }

            // Create FormData
            const formData = new FormData();

            formData.append("name", productName);
            formData.append("description", productDescription);
            formData.append("price", productPrice);
            formData.append("category", productCategory);
            formData.append("image", productImage);

            // Call API
            const response = await addProduct(formData, token);

            console.log("PRODUCT SUCCESS:", response.data);

            alert(response.data.message);

            // Close modal
            handleAddProductClose();

            // Clear fields
            setProductName("");
            setProductDescription("");
            setProductPrice("");
            setProductCategory("");
            setProductImage(null);

        } catch (error) {

            console.log("PRODUCT ERROR:", error);
            console.log("BACKEND RESPONSE:", error.response?.data);

            alert(
                error.response?.data?.message ||
                "Product creation failed"
            );
        }
    };
    const handleLogout = () => {
        localStorage.removeItem("token");
        setToken(null);
        alert("Logged out successfully");
    };

    return (
        <div>
            {/* =========================================
               NAVBAR
            ========================================= */}
            <Navbar
                expand="lg"
                className={`style-navbar ${isProductPage ? "product-page-header" : ""}`}
            >
                <Container fluid>

                    {/* LOGO */}
                    <Navbar.Brand as={NavLink} to="/" className="style-logo">
                        <img
                            src={logo}
                            alt="Style Zone"
                            className="logo-image"
                        />
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="style-navbar-nav" />

                    <Navbar.Collapse id="style-navbar-nav">

                        {/* =========================================
                           NAVIGATION LINKS
                        ========================================= */}
                        <Nav className="mx-auto style-nav-links">

                            <Nav.Link
                                as={NavLink}
                                to="/"
                                className="style-nav-link"
                            >
                                HOME
                            </Nav.Link>

                            <Nav.Link
                                as={NavLink}
                                to="/about"
                                className="style-nav-link"
                            >
                                ABOUT US
                            </Nav.Link>

                            <Nav.Link
                                as={NavLink}
                                to="/mylist"
                                className="style-nav-link"
                            >
                                MY LIST
                            </Nav.Link>

                            <Nav.Link
                                as={NavLink}
                                to="/contact"
                                className="style-nav-link"
                            >
                                CONTACT
                            </Nav.Link>

                        </Nav>

                        {/* =========================================
                           LOGIN / SIGN UP
                        ========================================= */}
                        <Nav className="style-auth">

                            {token ? (
                                // User is logged in
                                <>
                                    {/* CHAT ICON */}
                                    <button
                                        className="chat-icon-btn"
                                        onClick={() => navigate("/chat")}
                                        title="Chat"
                                    >
                                        <img src="/chat.png" alt="Chat" />
                                        <span>Chats</span>
                                    </button>
                                    <Button
                                        className="add-product-btn"
                                        onClick={handleAddProductShow}
                                    >

                                        ADD PRODUCT
                                    </Button>
                                    <Button
                                        className="logout-btn"
                                        onClick={handleLogout}
                                    >
                                        LOG OUT
                                    </Button>
                                </>

                            ) : (
                                // User is not logged in
                                <>
                                    <Button
                                        className="signup-btn"
                                        onClick={handleSignupShow}
                                    >
                                        SIGN UP
                                    </Button>

                                    <Button
                                        className="login-btn"
                                        onClick={handleShow}
                                    >
                                        LOG IN
                                    </Button>
                                </>
                            )}

                        </Nav>

                    </Navbar.Collapse>
                </Container>
            </Navbar>


            {/* =========================================
               LOGIN MODAL
            ========================================= */}
            <Modal show={show} onHide={handleClose} centered>

                <Modal.Header closeButton>
                    <Modal.Title>LOGIN</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <Form>

                        <Form.Group className="mb-3">
                            <Form.Label>Email address</Form.Label>

                            <Form.Control
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Password</Form.Label>

                            <Form.Control
                                type="password"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </Form.Group>

                    </Form>
                </Modal.Body>

                <Modal.Footer>

                    <Button
                        className="modal-submit"
                        onClick={handleLoginSubmit}
                    >
                        SUBMIT
                    </Button>

                </Modal.Footer>

            </Modal>


            {/* =========================================
               SIGN UP MODAL
            ========================================= */}
            <Modal
                show={showSignup}
                onHide={handleSignupClose}
                centered
            >

                <Modal.Header closeButton>
                    <Modal.Title>SIGN UP</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <Form>

                        <Form.Group className="mb-3">
                            <Form.Label>Name</Form.Label>

                            <Form.Control
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email address</Form.Label>

                            <Form.Control
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Password</Form.Label>

                            <Form.Control
                                type="password"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Confirm Password</Form.Label>

                            <Form.Control
                                type="password"
                                placeholder="Confirm password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </Form.Group>

                    </Form>
                </Modal.Body>

                <Modal.Footer>
                    <Button
                        className="modal-submit"
                        onClick={handleSignupSubmit}
                    >
                        SUBMIT
                    </Button>

                </Modal.Footer>

            </Modal>
            {/* =========================================
    ADD PRODUCT MODAL
========================================= */}

            <Modal
                show={showAddProduct}
                onHide={handleAddProductClose}
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>ADD PRODUCT</Modal.Title>
                </Modal.Header>

                <Modal.Body>

                    <Form>

                        <Form.Group className="mb-3">
                            <Form.Label>Product Name</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter product name"
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Enter product description"
                                value={productDescription}
                                onChange={(e) => setProductDescription(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Price</Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Enter price"
                                value={productPrice}
                                onChange={(e) => setProductPrice(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Category</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter category"
                                value={productCategory}
                                onChange={(e) => setProductCategory(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Product Image</Form.Label>

                            <Form.Control
                                type="file"
                                accept="image/*"
                                onChange={(e) => setProductImage(e.target.files[0])}
                            />
                        </Form.Group>
                        <Button
                            type="button"
                            className={`add-product-btn ${isHomePage ? "home-add-btn" : "peach-add-btn"
                                }`}
                            onClick={handleAddProductSubmit}
                        >
                            ADD
                        </Button>

                    </Form>

                </Modal.Body>
            </Modal>

        </div>

    );

};

export default Header;