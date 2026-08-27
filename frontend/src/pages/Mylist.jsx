import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyProducts,
  updateProduct,
  deleteProduct
} from "../API/apis";
import { Pencil, Trash2 } from "lucide-react";

function MyList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= EDIT STATES =================

  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // ================= DELETE STATES =================

  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [deleteProductId, setDeleteProductId] = useState(null);

  // ================= FETCH MY PRODUCTS =================

  useEffect(() => {
    fetchMyProducts();
  }, []);

  const fetchMyProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        console.log("No token found");
        return;
      }

      const response = await getMyProducts(token);

      console.log("MY PRODUCTS:", response.data);

      setProducts(response.data.products || []);

    } catch (error) {
      console.error(
        "Error fetching my products:",
        error.response?.data || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= DELETE PRODUCT =================

  const handleDeleteProduct = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login again");
        return;
      }

      if (!deleteProductId) {
        alert("Product ID not found");
        return;
      }

      console.log(
        "DELETING PRODUCT:",
        deleteProductId
      );

      const response = await deleteProduct(
        deleteProductId,
        token
      );

      console.log(
        "DELETE RESPONSE:",
        response.data
      );

      // Remove product from UI
      setProducts((prevProducts) =>
        prevProducts.filter(
          (product) =>
            product._id !== deleteProductId
        )
      );

      // Close popup
      setShowDeletePopup(false);
      setDeleteProductId(null);

    } catch (error) {
      console.error(
        "DELETE ERROR:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
        "Failed to delete product"
      );
    }
  };

  // ================= UPDATE PRODUCT =================

  const handleUpdateProduct = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Please login again");
        return;
      }

      if (!selectedProduct?._id) {
        alert("Product ID not found");
        return;
      }

      const formData = new FormData();

      formData.append(
        "name",
        selectedProduct.name || ""
      );

      formData.append(
        "description",
        selectedProduct.description || ""
      );

      formData.append(
        "price",
        selectedProduct.price || ""
      );

      formData.append(
        "category",
        selectedProduct.category || ""
      );

      // ================= IMAGE =================

      if (selectedProduct.imageFile) {
        formData.append(
          "image",
          selectedProduct.imageFile
        );
      }

      console.log(
        "UPDATING PRODUCT ID:",
        selectedProduct._id
      );

      console.log(
        "FORM DATA:",
        [...formData.entries()]
      );

      const response = await updateProduct(
        selectedProduct._id,
        formData,
        token
      );

      console.log(
        "UPDATE RESPONSE:",
        response.data
      );

      alert("Product updated successfully");

      // Close edit form
      setShowEditForm(false);
      setSelectedProduct(null);

      // Refresh products
      fetchMyProducts();

    } catch (error) {
      console.error(
        "UPDATE ERROR:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
        "Failed to update product"
      );
    }
  };

  // ================= LOADING =================

  if (loading) {
    return <h3>Loading products...</h3>;
  }

  // ================= UI =================

  return (
    <div className="products-section">

      <h2>My List</h2>

      {products.length === 0 ? (

        <p>
          You haven't added any products yet.
        </p>

      ) : (

        <div className="products-grid">

          {products.map((product) => {

            const imageName = product.image
              ? product.image
                .split("\\")
                .pop()
                .split("/")
                .pop()
              : "";

            const imageUrl =
              `http://localhost:5001/productimg/${imageName}`;

            return (

              <div
                className="product-card my-list-card"
                key={product._id}
              >

                {/* ================= ACTION BUTTONS ================= */}

                <div className="product-actions">

                  {/* DELETE */}

                  <button
                    className="delete-product-btn"
                    onClick={(e) => {

                      e.preventDefault();
                      e.stopPropagation();

                      console.log(
                        "Delete product:",
                        product._id
                      );

                      setDeleteProductId(
                        product._id
                      );

                      setShowDeletePopup(true);

                    }}
                  >
                    <Trash2 size={17} />
                  </button>


                  {/* EDIT */}

                  <button
                    className="edit-product-btn"
                    onClick={(e) => {

                      e.preventDefault();
                      e.stopPropagation();

                      console.log(
                        "Edit product:",
                        product
                      );

                      setSelectedProduct(product);

                      setShowEditForm(true);

                    }}
                  >
                    <Pencil size={17} />
                  </button>

                </div>


                {/* ================= PRODUCT CONTENT ================= */}

                <Link
                  to={`/product/${product._id}`}
                  className="product-link"
                >

                  <div className="product-image">

                    <img
                      src={imageUrl}
                      alt={product.name}
                      onError={(e) => {

                        console.error(
                          "IMAGE ERROR:",
                          product.image
                        );

                        e.target.style.display =
                          "none";

                      }}
                    />

                  </div>


                  <div className="product-info">

                    <h3>
                      {product.name}
                    </h3>

                    <p>
                      ₹{product.price}
                    </p>

                  </div>

                </Link>

              </div>
            );
          })}

        </div>
      )}


      {/* ================= EDIT PRODUCT FORM ================= */}

      {showEditForm && selectedProduct && (

        <div className="edit-form-overlay">

          <div className="edit-form">

            <h2>
              Edit Product
            </h2>


            {/* PRODUCT NAME */}

            <input
              type="text"
              value={
                selectedProduct.name || ""
              }
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  name: e.target.value
                })
              }
              placeholder="Product Name"
            />


            {/* DESCRIPTION */}

            <textarea
              value={
                selectedProduct.description || ""
              }
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  description: e.target.value
                })
              }
              placeholder="Description"
            />


            {/* PRICE */}

            <input
              type="number"
              value={
                selectedProduct.price || ""
              }
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  price: e.target.value
                })
              }
              placeholder="Price"
            />


            {/* CATEGORY */}

            <input
              type="text"
              value={
                selectedProduct.category || ""
              }
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  category: e.target.value
                })
              }
              placeholder="Category"
            />


            {/* IMAGE */}

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setSelectedProduct({
                  ...selectedProduct,
                  imageFile:
                    e.target.files[0]
                })
              }
            />


            {/* BUTTONS */}

            <div className="edit-form-buttons">

              {/* CANCEL */}

              <button
                type="button"
                onClick={() => {

                  setShowEditForm(false);
                  setSelectedProduct(null);

                }}
              >
                Cancel
              </button>


              {/* UPDATE */}

              <button
                type="button"
                onClick={handleUpdateProduct}
              >
                Update Product
              </button>

            </div>

          </div>

        </div>

      )}


      {/* ================= DELETE CONFIRMATION POPUP ================= */}

      {showDeletePopup && (

        <div className="delete-popup-overlay">

          <div className="delete-popup">

            <h2>
              Delete Product?
            </h2>

            <p>
              Are you sure you want to delete this product?
            </p>

            <div className="delete-popup-buttons">

              {/* NO */}

              <button
                className="delete-no-btn"
                onClick={() => {

                  setShowDeletePopup(false);
                  setDeleteProductId(null);

                }}
              >
                No
              </button>


              {/* YES */}

              <button
                className="delete-yes-btn"
                onClick={handleDeleteProduct}
              >
                Yes, Delete
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default MyList;