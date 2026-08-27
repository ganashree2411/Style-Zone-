const Product = require("../models/productModel");
const User = require("../models/userModel");

// ================= CREATE PRODUCT =================

const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            category
        } = req.body;

        // Get logged-in user from JWT
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Get uploaded image filename
        const image = req.file ? req.file.filename : null;

        // Create product
        const product = await Product.create({
            userId: user._id,
            name,
            description,
            image,
            price,
            category
        });

        res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        console.error("CREATE PRODUCT ERROR:", error);

        res.status(500).json({
            message: "Error creating product",
            error: error.message
        });
    }
};


// ================= UPDATE PRODUCT =================

const updateProduct = async (req, res) => {
    try {
        const userId = req.user.userId;
        const productId = req.params.id;

        console.log("JWT userId:", userId);
        console.log("Product ID:", productId);
        console.log("FILE:", req.file);
        console.log("BODY:", req.body);

        const {
            name,
            description,
            price,
            category
        } = req.body;

        // Find product belonging to logged-in user
        const product = await Product.findOne({
            _id: productId,
            userId: userId
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found or you are not authorized"
            });
        }

        // Update only provided fields
        if (name) {
            product.name = name;
        }

        if (description) {
            product.description = description;
        }

        if (price) {
            product.price = price;
        }

        if (category) {
            product.category = category;
        }

        // Update image if a new image was uploaded
        if (req.file) {
            product.image = req.file.filename;
        }

        await product.save();

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        console.error("UPDATE PRODUCT ERROR:", error);

        res.status(500).json({
            message: "Error updating product",
            error: error.message
        });
    }
};


// ================= DELETE PRODUCT =================

const deleteProduct = async (req, res) => {
    try {
        const userId = req.user.userId;
        const productId = req.params.id;

        console.log("JWT userId:", userId);
        console.log("Product ID:", productId);

        // Find product belonging to logged-in user
        const product = await Product.findOne({
            _id: productId,
            userId: userId
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found or you are not authorized"
            });
        }

        // Delete selected product
        await Product.findOneAndDelete({
            _id: productId,
            userId: userId
        });

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error("DELETE PRODUCT ERROR:", error);

        res.status(500).json({
            message: "Error deleting product",
            error: error.message
        });
    }
};


// ================= GET ALL PRODUCTS =================

const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            message: "All products fetched successfully",
            products
        });

    } catch (error) {
        console.error("GET ALL PRODUCTS ERROR:", error);

        res.status(500).json({
            message: "Error fetching products",
            error: error.message
        });
    }
};
// ================= GET SINGLE PRODUCT =================

const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product fetched successfully",
            product
        });

    } catch (error) {
        console.error("GET PRODUCT BY ID ERROR:", error);

        res.status(500).json({
            message: "Error fetching product",
            error: error.message
        });
    }
};

// ================= GET MY PRODUCTS =================

const getMyProducts = async (req, res) => {
    try {
        const userId = req.user.userId;

        console.log("JWT userId:", userId);

        // Get only products created by logged-in user
        const products = await Product.find({
            userId: userId
        });

        res.status(200).json({
            message: "My products fetched successfully",
            products
        });

    } catch (error) {
        console.error("GET MY PRODUCTS ERROR:", error);

        res.status(500).json({
            message: "Error fetching my products",
            error: error.message
        });
    }
};


// ================= HOME - GET PRODUCTS =================

const getHomeProducts = async (req, res) => {
    try {
        // Get all products
        const products = await Product.find();

        res.status(200).json({
            message: "Home products fetched successfully",
            products
        });

    } catch (error) {
        console.error("GET HOME PRODUCTS ERROR:", error);

        res.status(500).json({
            message: "Error fetching home products",
            error: error.message
        });
    }
};


// ================= EXPORT =================

module.exports = {
    createProduct,
    updateProduct,
    deleteProduct,
    getAllProducts,
    getMyProducts,
    getHomeProducts,
    getProductById
};