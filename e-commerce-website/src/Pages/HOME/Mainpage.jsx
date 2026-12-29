import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaArrowDown, FaArrowUp, FaShoppingCart } from "react-icons/fa";
import API from "../../api";
import "./mainpage.css";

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

const REVIEWS = [
  {
    name: "Arjun K.",
    quote: "Delivered in two days with solid packaging. My laptop arrived spotless and performs exactly as advertised.",
  },
  {
    name: "Priya M.",
    quote: "Checkout through Stripe felt smooth and reliable. Audio clarity on the headphones exceeded my expectations.",
  },
  {
    name: "Karthik R.",
    quote: "Genuine hardware at clean pricing. Ordered a tablet for daily work and the battery life has been rock solid.",
  },
];

export default function Mainpage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [addedId, setAddedId] = useState(null);

  const filteredProducts = PRODUCTS.filter((p) => {
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const visibleProducts = filteredProducts.slice(0, 4);
  const featured = PRODUCTS[0];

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
    <main>
      {/* SECTION 1: FULL-VIEWPORT HERO */}
      <section className="em-hero-section" id="home">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <div className="em-hero-pill mb-4">
                <span className="em-hero-pill-dot"></span>
                Curated Dark-Tech Storefront
              </div>
              <h1 className="em-hero-title mb-3">
                Next-Gen Tech.
                <br />
                <span>Zero Compromise.</span>
              </h1>
              <p className="em-hero-subtitle mb-4">
                Flagship smartphones, performance laptops, tablets, and studio audio—built for speed and secured checkout.
              </p>
              <div className="d-flex align-items-center gap-4 flex-wrap">
                <a href="#catalog" className="em-shine-btn">
                  Shop Now <FaArrowDown size={13} />
                </a>
                <Link to="/product/1" className="em-hero-secondary-link">
                  View Flagship →
                </Link>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="em-hero-visual">
                <div className="em-hero-glow"></div>
                <img
                  src={featured.image}
                  alt={featured.name}
                  className="em-hero-product-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FILTER & CATALOG (4 DEFAULT, HOVER ADD TO CART) */}
      <section className="container py-5" id="catalog">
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

          <input
            type="search"
            className="form-control em-search-input"
            style={{ maxWidth: "260px" }}
            placeholder="Search catalog..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search catalog"
          />
        </div>

        <div className="row g-4">
          {visibleProducts.map((product) => (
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

        <div className="text-center mt-5">
          <Link
            to="/products"
            className="btn em-btn-outline rounded-pill px-4 py-2"
          >
            View All 16 Products →
          </Link>
        </div>
      </section>

      {/* SECTION 3: CUSTOMER REVIEWS */}
      <section className="container py-5" id="reviews">
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-1">Trusted by Tech Buyers</h2>
          <p className="em-text-muted small mb-0">
            Real feedback on delivery speed, build quality, and checkout experience.
          </p>
        </div>
        <div className="row g-3">
          {REVIEWS.map((review) => (
            <div key={review.name} className="col-12 col-md-4">
              <div className="em-review-card h-100 d-flex flex-column">
                <div className="d-flex gap-1 mb-3">
                  {[...Array(5)].map((_, idx) => (
                    <FaStar key={idx} style={{ color: "#fbbf24" }} size={14} />
                  ))}
                </div>
                <p className="em-text-muted flex-grow-1 mb-4">“{review.quote}”</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-semibold text-white">{review.name}</span>
                  <span className="badge em-badge-lime">Verified Buyer</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: MINIMAL CTA BAND */}
      <section className="container py-4 pb-5">
        <div className="em-cta-band text-center">
          <h2 className="fw-bold mb-2">Upgrade your everyday setup.</h2>
          <p className="em-text-muted mb-4">
            Browse all 16 curated electronics backed by Stripe-secured checkout.
          </p>
          <a href="#catalog" className="em-shine-btn">
            Browse All Gadgets <FaArrowUp size={13} />
          </a>
        </div>
      </section>
    </main>
  );
}
