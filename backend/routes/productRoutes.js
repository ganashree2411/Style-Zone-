const express = require("express");

const {
    createProduct,
    updateProduct,
    deleteProduct,
    getAllProducts,
    getMyProducts,
    getProductById
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const router = express.Router();


// ================= ALL PRODUCTS - HOME =================

router.get(
    "/",
    getAllProducts
);


// ================= CREATE PRODUCT =================

router.post(
    "/create",
    authMiddleware,
    upload.single("image"),
    (req, res, next) => {

        console.log("CREATE BODY:", req.body);
        console.log("CREATE FILE:", req.file);

        if (req.file) {
            req.body.image = req.file.filename;
        }

        next();
    },
    createProduct
);


// ================= MY LIST =================

router.get(
    "/my-list",
    authMiddleware,
    getMyProducts
);

router.get(
    "/:id",
    getProductById
);


// ================= UPDATE PRODUCT =================

router.put(
    "/update/:id",
    authMiddleware,
    upload.single("image"),
    (req, res, next) => {

        console.log("FILE:", req.file);
        console.log("BODY:", req.body);
        console.log("PRODUCT ID:", req.params.id);

        if (req.file) {
            req.body.image = req.file.filename;
        }

        next();
    },
    updateProduct
);


// ================= DELETE PRODUCT =================

router.delete(
    "/delete/:id",
    authMiddleware,
    deleteProduct
);


module.exports = router;