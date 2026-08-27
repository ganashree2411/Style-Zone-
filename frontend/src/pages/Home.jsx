import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import cutout1 from "../assets/cutout1.png";
import { getAllProducts } from "../API/apis";
function Home() {
  const [products, setProducts] = useState([]);

  // ================= GET ALL PRODUCTS =================
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getAllProducts();

        console.log("HOME PRODUCTS:", response.data.products);

        setProducts(response.data.products || []);
      } catch (error) {
        console.error("HOME ERROR:", error);
      }
    };
    fetchProducts();
  }, []);
  return (
    <div className="home-page">
      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="row h-100">
          {/* LEFT COLUMN */}
          <div className="col-lg-6 col-md-6 col-12 hero-content">
            <h1>
              Choose the look
              <br />
              that suits <span>you</span> best
            </h1>
            <p>
              Find your perfect style and express your unique
              personality with confidence, elegance, and
              effortless charm every day.
            </p>

            <button
              className="explore-btn"
              onClick={() => {
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              EXPLORE COLLECTION
            </button>
          </div>
          {/* RIGHT COLUMN */}
          <div className="col-lg-6 col-md-6 col-12 hero-image-column">

            <div className="peach-bg"></div>

            <div className="girl-wrapper">
              <img
                src={cutout1}
                alt="Fashion model"
                className="cutout-girl"
              />
            </div>

          </div>

        </div>
      </section>


      {/* ================= PRODUCTS ================= */}

      <section
        className="products-section"
        id="products"
      >

        <h2>Featured Collection</h2>

        <div className="products-grid">

          {products.length === 0 ? (

            <p>No products available.</p>

          ) : (

            products.map((product) => {

              // Get only filename
              const imageName = product.image
                ? product.image
                  .split("\\")
                  .pop()
                  .split("/")
                  .pop()
                : "";

              // Product image URL
              const imageUrl =
                `http://localhost:5001/productimg/${imageName}`;

              console.log("IMAGE URL:", imageUrl);

              return (

                <Link
                  to={`/product/${product._id}`}
                  className="product-card"
                  key={product._id}
                >

                  {/* PRODUCT IMAGE */}
                  <div className="product-image">

                    <img
                      src={imageUrl}
                      alt={product.name}

                      onError={(e) => {

                        console.error(
                          "IMAGE ERROR:",
                          product.image,
                          imageUrl
                        );

                        e.target.style.display = "none";
                      }}
                    />

                  </div>


                  {/* PRODUCT DETAILS */}
                  <div className="product-info">

                    <h3>{product.name}</h3>

                    <p>
                      ₹{product.price}
                    </p>

                  </div>

                </Link>

              );
            })

          )}

        </div>

      </section>

    </div>
  );
}

export default Home;