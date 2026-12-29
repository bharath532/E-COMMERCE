import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaShoppingCart } from "react-icons/fa";
import API from "../../api";
import Header from "../../components/layouts/Header";
import Footer from "../../components/layouts/Footer";
import "../HOME/mainpage.css";

const PRODUCTS = [
  { id: "1", name: "IPHONE 13", category: "Smartphones", price: 2000, image: "/images/product/iphoneimg.jfif", rating: 4.4, reviews: 1500 },
  { id: "2", name: "SAMSUNG", category: "Smartphones", price: 1050, image: "/images/product/samsungS23.jpg", rating: 4.0, reviews: 2000 },
  { id: "3", name: "VIVO X-100", category: "Smartphones", price: 1000, image: "/images/product/vivo.jfif", rating: 4.0, reviews: 3000 },
  { id: "4", name: "REDMI NOTE 12", category: "Smartphones", price: 2030, image: "/images/product/redmi.jfif", rating: 4.0, reviews: 5000 },
  { id: "5", name: "HP LAPTOP 15", category: "Laptops", price: 7000, image: "/images/product/hplaptop.jfif", rating: 4.6, reviews: 4400 },
  { id: "6", name: "MAC BOOK AIR M2", category: "Laptops", price: 6000, image: "/images/product/macbookairm2.jpg", rating: 4.6, reviews: 4360 },
  { id: "7", name: "ASUS", category: "Laptops", price: 5500, image: "/images/product/asus.jfif", rating: 4.6, reviews: 4300 },
  { id: "8", name: "DELL XPS 13", category: "Laptops", price: 6400, image: "/images/product/dellxps13.jpg", rating: 4.6, reviews: 2300 },
  { id: "9", name: "APPLE IPAD", category: "Tablets", price: 3300, image: "/images/product/appletab.jfif", rating: 4.6, reviews: 8300 },
  { id: "10", name: "GALAXY IPAD", category: "Tablets", price: 3000, image: "/images/product/galaxytab.jfif", rating: 4.6, reviews: 7300 },
  { id: "11", name: "ASUS IPAD", category: "Tablets", price: 2200, image: "/images/product/asustab.jfif", rating: 4.6, reviews: 2300 },
  { id: "12", name: "HAWAI IPAD", category: "Tablets", price: 2400, image: "/images/product/hawaitab.jfif", rating: 4.6, reviews: 1300 },
  { id: "13", name: "BOAT", category: "Audio", price: 500, image: "/images/product/boat.jpg", rating: 4.8, reviews: 1600 },
  { id: "14", name: "MOXIS", category: "Audio", price: 400, image: "/images/product/moxiev20.jpg", rating: 4.6, reviews: 1900 },
  { id: "15", name: "LEAF HEADPHONE", category: "Audio", price: 450, image: "/images/product/leafs.jfif", rating: 4.6, reviews: 690 },
  { id: "16", name: "SONY HEADPHONE", category: "Audio", price: 390, image: "/images/product/sony.jfif", rating: 4.6, reviews: 800 },
];

const CATEGORIES = ["All", "Smartphones", "Laptops", "Tablets", "Audio"];

export default function AllProducts() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [addedId, setAddedId] = useState(null);

  const filteredProducts = PRODUCTS.filter((p) => {
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    return Number(a.id) - Number(b.id);
  });

  const handleAddToCart = async (product) => {
    const userId = localStorage.getItem("userId");
    if (!userId) return alert("Please login first!");

    let savedCart = [];
    try {
      savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      if (!Array.isArray(savedCart)) savedCart = [];
    } catch {
      savedCart = [];
    }

    const existing = savedCart.find((item) => item.id === product.id);
    const nextQty = existing ? existing.quantity + 1 : 1;
    const updatedCart = existing
      ? savedCart.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        )
      : [...savedCart, { ...product, quantity: 1 }];

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("storage"));
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);

    try {
      await API.post("/cart", {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: nextQty,
      });
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  return (
    <>
      <Header />
      <main className="container py-5" style={{ paddingTop: "3.5rem", minHeight: "75vh" }}>
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
          <div>
            <h1 className="fw-bold text-white mb-1">All Gadgets</h1>
            <p className="em-text-muted small mb-0">
              {sortedProducts.length} {sortedProducts.length === 1 ? "product" : "products"}
            </p>
          </div>
          <Link to="/main" className="em-text-muted text-decoration-none small">
            ← Back to Home
          </Link>
        </div>

        {/* Filter pills + search + sort */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div className="d-flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`em-pill ${activeCategory === category ? "active" : ""}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <input
              type="search"
              className="form-control em-search-input"
              style={{ width: "220px" }}
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search products"
            />
            <select
              className="form-select em-search-input"
              style={{ width: "190px" }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {sortedProducts.length === 0 ? (
          <div className="em-card p-5 text-center">
            <p className="em-text-muted mb-0">No products match your filter.</p>
          </div>
        ) : (
          <div className="row g-4">
            {sortedProducts.map((product) => (
              <div key={product.id} className="col-6 col-lg-3">
                <div className="em-catalog-card h-100 d-flex flex-column p-1">
                  <div className="em-product-img-wrap">
                    <Link
                      to={`/product/${product.id}`}
                      className="d-block w-100 h-100"
                      aria-label={`View ${product.name}`}
                    >
                      <img
                        src={product.image}
                        className="em-product-img"
                        alt={product.name}
                      />
                    </Link>
                    <button
                      type="button"
                      className="em-hover-atc d-flex align-items-center justify-content-center gap-2"
                      onClick={() => handleAddToCart(product)}
                    >
                      <FaShoppingCart size={12} />
                      {addedId === product.id ? "Added!" : "Add to Cart"}
                    </button>
                  </div>

                  <Link
                    to={`/product/${product.id}`}
                    className="text-decoration-none pt-3 px-1 d-flex flex-column flex-grow-1"
                  >
                    <h6 className="em-product-title text-truncate">{product.name}</h6>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="em-price">₹{product.price.toFixed(2)}</span>
                      <span className="small em-text-muted d-flex align-items-center gap-1">
                        <FaStar style={{ color: "#fbbf24" }} size={11} />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
