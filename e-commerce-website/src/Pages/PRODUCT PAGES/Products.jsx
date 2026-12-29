import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FaStar, FaShieldAlt, FaShippingFast, FaCheckCircle } from "react-icons/fa";
import API from "../../api";
import Header from "../../components/layouts/Header";
import Footer from "../../components/layouts/Footer";
import "./style.css";

const products = [
  { id: "1", name: "IPHONE 13", category: "Smartphones", price: 2000, image: "/images/product/iphoneimg.jfif", rating: 4.4, reviews: 1500, description: "Apple iPhone 13 smartphone with crisp OLED display and dual-camera system." },
  { id: "2", name: "SAMSUNG", category: "Smartphones", price: 1050, image: "/images/product/samsungS23.jpg", rating: 4.0, reviews: 2000, description: "Samsung Galaxy smartphone built for smooth daily multitasking and vivid visuals." },
  { id: "3", name: "VIVO X-100", category: "Smartphones", price: 1000, image: "/images/product/vivo.jfif", rating: 4.0, reviews: 3000, description: "Vivo X-100 smartphone engineered for portrait clarity and all-day battery." },
  { id: "4", name: "REDMI NOTE 12", category: "Smartphones", price: 2030, image: "/images/product/redmi.jfif", rating: 4.0, reviews: 5000, description: "Redmi Note 12 smartphone with fast charging and high-refresh AMOLED screen." },
  { id: "5", name: "HP LAPTOP 15", category: "Laptops", price: 7000, image: "/images/product/hplaptop.jfif", rating: 4.6, reviews: 4400, description: "HP Laptop 15 delivering dependable productivity performance for work and study." },
  { id: "6", name: "MAC BOOK AIR M2", category: "Laptops", price: 6000, image: "/images/product/macbookairm2.jpg", rating: 4.6, reviews: 4360, description: "Ultra-thin MacBook Air M2 combining silent efficiency with sharp Retina optics." },
  { id: "7", name: "ASUS", category: "Laptops", price: 5500, image: "/images/product/asus.jfif", rating: 4.6, reviews: 4300, description: "ASUS performance laptop crafted for creators and everyday heavy workloads." },
  { id: "8", name: "DELL XPS 13", category: "Laptops", price: 6400, image: "/images/product/dellxps13.jpg", rating: 4.6, reviews: 2300, description: "Compact Dell XPS 13 featuring precision aluminum chassis and edge-to-edge display." },
  { id: "9", name: "APPLE IPAD", category: "Tablets", price: 3300, image: "/images/product/appletab.jfif", rating: 4.6, reviews: 8300, description: "Apple iPad built for effortless sketching, streaming, and portable productivity." },
  { id: "10", name: "GALAXY IPAD", category: "Tablets", price: 3000, image: "/images/product/galaxytab.jfif", rating: 4.6, reviews: 7300, description: "Samsung Galaxy tablet featuring immersive display and responsive multitasking." },
  { id: "11", name: "ASUS IPAD", category: "Tablets", price: 2200, image: "/images/product/asustab.jfif", rating: 4.6, reviews: 2300, description: "Lightweight ASUS tablet ideal for travel, reading, and media playback." },
  { id: "12", name: "HAWAI IPAD", category: "Tablets", price: 2400, image: "/images/product/hawaitab.jfif", rating: 4.6, reviews: 1300, description: "Huawei tablet with vibrant screen quality and balanced stereo speakers." },
  { id: "13", name: "BOAT", category: "Audio", price: 500, image: "/images/product/boat.jpg", rating: 4.8, reviews: 1600, description: "boAt wireless audio gear tuned for punchy bass and comfortable daily wear." },
  { id: "14", name: "MOXIS", category: "Audio", price: 400, image: "/images/product/moxiev20.jpg", rating: 4.6, reviews: 1900, description: "Moxis audio accessory offering clear vocals and low-latency wireless pairing." },
  { id: "15", name: "LEAF HEADPHONE", category: "Audio", price: 450, image: "/images/product/leafs.jfif", rating: 4.6, reviews: 690, description: "Leaf over-ear headphones engineered for long listening comfort." },
  { id: "16", name: "SONY HEADPHONE", category: "Audio", price: 390, image: "/images/product/sony.jfif", rating: 4.6, reviews: 800, description: "Sony headphones delivering balanced acoustic detail and lightweight fit." },
];

export default function Products() {
  const { id } = useParams();
  const [cart, setCart] = useState([]);
  const [qty, setQty] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const product = products.find((p) => p.id === id) || products[0];

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      } catch {
        setCart([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    setQty(1);
  }, [id]);

  const handleAddToCart = async (item, quantityToAdd = 1) => {
    const userId = localStorage.getItem("userId");
    if (!userId) return alert("Please login first!");

    const existingProduct = cart.find((c) => c.id === item.id);
    const nextQuantity = existingProduct
      ? existingProduct.quantity + quantityToAdd
      : quantityToAdd;

    const updatedCart = existingProduct
      ? cart.map((c) => (c.id === item.id ? { ...c, quantity: nextQuantity } : c))
      : [...cart, { ...item, quantity: quantityToAdd }];

    setCart(updatedCart);
    window.dispatchEvent(new Event("storage"));

    try {
      await API.post("/cart", {
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: nextQuantity,
      });
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  const handleBuyNowSingle = async (item) => {
    const userId = localStorage.getItem("userId");
    if (!userId) return alert("Please login first!");

    try {
      setIsLoading(true);
      const response = await API.post("/payment/create-payment-session", {
        product: { id: item.id, quantity: qty },
      });
      window.location.href = response.data.url;
    } catch (err) {
      console.error("Payment error:", err);
      alert(err.response?.data?.message || "Payment failed! Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="container py-5">
        <div className="mb-4">
          <Link to="/main" className="em-text-muted text-decoration-none small">
            ← Back to Catalog
          </Link>
        </div>

        {/* 2-Column Voltcase-Style Split Layout */}
        <div className="em-detail-grid mb-5">
          {/* Left: Full-height dark rounded image stage */}
          <div className="em-detail-img-stage">
            <img
              src={product.image}
              alt={product.name}
              className="em-detail-img"
            />
          </div>

          {/* Right: Editorial product info */}
          <div className="d-flex flex-column">
            <div className="em-detail-category mb-2">{product.category}</div>
            <h1 className="fw-bold text-white mb-2">{product.name}</h1>
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="em-price fs-3">₹{product.price.toFixed(2)}</span>
              <span className="small em-text-muted d-flex align-items-center gap-1">
                <FaStar style={{ color: "#fbbf24" }} size={13} />
                {product.rating.toFixed(1)} ({product.reviews} reviews)
              </span>
            </div>

            <p className="em-text-muted mb-4">{product.description}</p>

            {/* Bordered Highlights Box */}
            <div className="em-highlights-box mb-4">
              <div className="fw-semibold small text-uppercase text-white mb-2" style={{ letterSpacing: "0.08em" }}>
                Highlights / Specs
              </div>
              <ul className="list-unstyled small em-text-muted mb-0 d-flex flex-column gap-2">
                <li className="d-flex align-items-center gap-2">
                  <FaCheckCircle style={{ color: "#a3e635" }} size={13} />
                  100% Genuine hardware — model ID #{product.id}
                </li>
                <li className="d-flex align-items-center gap-2">
                  <FaCheckCircle style={{ color: "#a3e635" }} size={13} />
                  Compatible with standard Indian power &amp; accessories
                </li>
                <li className="d-flex align-items-center gap-2">
                  <FaCheckCircle style={{ color: "#a3e635" }} size={13} />
                  In stock and ready for dispatch
                </li>
              </ul>
            </div>

            {/* Quantity Stepper + Add to Cart + Buy Now */}
            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <div className="em-qty-stepper">
                <button
                  type="button"
                  className="em-qty-btn"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="fw-semibold text-white" style={{ minWidth: "20px", textAlign: "center" }}>
                  {qty}
                </span>
                <button
                  type="button"
                  className="em-qty-btn"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn em-detail-atc flex-grow-1"
                onClick={() => handleAddToCart(product, qty)}
              >
                Add to Cart
              </button>
            </div>

            <button
              type="button"
              className="btn em-detail-buy mb-4 w-100"
              onClick={() => handleBuyNowSingle(product)}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Buy Now – Quick Checkout"}
            </button>

            {/* Compact Delivery / Stripe security strip */}
            <div
              className="d-flex flex-wrap gap-4 pt-3 mt-auto small em-text-muted"
              style={{ borderTop: "1px solid #26262e" }}
            >
              <span className="d-flex align-items-center gap-2">
                <FaShippingFast style={{ color: "#ff6b00" }} />
                Fast Insured Delivery
              </span>
              <span className="d-flex align-items-center gap-2">
                <FaShieldAlt style={{ color: "#a3e635" }} />
                Secured by Stripe
              </span>
            </div>
          </div>
        </div>

        {/* Below: Minimal 2-column "The Finer Details" specs grid */}
        <section className="pt-4" style={{ borderTop: "1px solid #26262e" }}>
          <h4 className="fw-bold text-white mb-4">The Finer Details</h4>
          <div className="em-specs-grid">
            <div className="em-spec-card">
              <div className="em-detail-category mb-1">Brand / Category</div>
              <div className="small text-white">
                {product.name} · {product.category}
              </div>
            </div>
            <div className="em-spec-card">
              <div className="em-detail-category mb-1">Warranty</div>
              <div className="small em-text-muted">
                Standard 1-year manufacturer warranty covering hardware defects.
              </div>
            </div>
            <div className="em-spec-card">
              <div className="em-detail-category mb-1">Shipping</div>
              <div className="small em-text-muted">
                Dispatched within 24 hours in protective packaging with tracking.
              </div>
            </div>
            <div className="em-spec-card">
              <div className="em-detail-category mb-1">Payment Security</div>
              <div className="small em-text-muted">
                Encrypted checkout processed securely via Stripe with verified webhook confirmation.
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
