// src/Pages/ADD TO CART/Cart.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaTrashAlt, FaShieldAlt, FaShoppingBag } from "react-icons/fa";
import API from "../../api";
import Header from "../../components/layouts/Header";
import Footer from "../../components/layouts/Footer";

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setIsLoading(true);
        setError("");
        const res = await API.get("/cart");
        setCartItems(Array.isArray(res.data?.cartItems) ? res.data.cartItems : []);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err.response?.data?.message || "Failed to load cart items.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleUpdateQuantity = async (productId, newQuantity) => {
    try {
      setError("");
      await API.put(`/cart/${encodeURIComponent(productId)}`, {
        quantity: newQuantity,
      });

      if (newQuantity <= 0) {
        setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      } else {
        setCartItems((prev) =>
          prev.map((item) =>
            item.productId === productId ? { ...item, quantity: newQuantity } : item
          )
        );
      }
    } catch (err) {
      console.error("Error updating cart quantity:", err);
      setError(err.response?.data?.message || "Failed to update quantity.");
    }
  };

  const handleRemoveItem = async (productId) => {
    try {
      setError("");
      await API.delete(`/cart/${encodeURIComponent(productId)}`);
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
    } catch (err) {
      console.error("Error removing item from cart:", err);
      setError(err.response?.data?.message || "Failed to remove item.");
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    try {
      setIsCheckingOut(true);
      setError("");
      const items = cartItems.map((item) => ({
        id: item.productId,
        quantity: item.quantity,
      }));
      const res = await API.post("/payment/create-payment-session", { products: items });
      window.location.href = res.data.url;
    } catch (err) {
      console.error("Payment error:", err);
      setError(err.response?.data?.message || "Payment failed. Try again!");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <>
      <Header />
      <main className="container py-5" style={{ minHeight: "72vh" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
            <FaShoppingBag style={{ color: "var(--em-accent)" }} size={22} />
            Your Cart
          </h2>
          <Link to="/main#catalog" className="em-text-muted text-decoration-none small">
            ← Continue Shopping
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger border-0" role="alert">
            {error}
          </div>
        )}

        {isLoading ? (
          <p className="em-text-muted">Loading cart...</p>
        ) : cartItems.length === 0 ? (
          <div className="em-card p-5 text-center">
            <h5 className="fw-semibold mb-2">Your cart is empty</h5>
            <p className="em-text-muted small mb-4">
              Explore our curated dark-tech lineup and add your favorites.
            </p>
            <Link to="/main#catalog" className="btn em-btn-accent rounded-pill px-4">
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="row g-4 align-items-start">
            {/* Cart Items */}
            <div className="col-lg-8 d-flex flex-column gap-3">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="p-3 d-flex align-items-center gap-3 flex-wrap flex-sm-nowrap"
                  style={{
                    backgroundColor: "var(--em-card)",
                    border: "1px solid var(--em-border)",
                    borderRadius: "14px",
                  }}
                >
                  <div
                    className="flex-shrink-0 d-flex align-items-center justify-content-center"
                    style={{
                      width: "84px",
                      height: "84px",
                      borderRadius: "10px",
                      backgroundColor: "var(--em-bg)",
                      border: "1px solid var(--em-border)",
                      overflow: "hidden",
                    }}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <FaShoppingBag className="em-text-muted" size={22} />
                    )}
                  </div>

                  <div className="flex-grow-1 min-w-0">
                    <Link
                      to={`/product/${item.productId}`}
                      className="text-decoration-none text-white fw-semibold d-block text-truncate"
                    >
                      {item.name}
                    </Link>
                    <div className="em-text-muted small mb-2">
                      Unit: ₹{Number(item.price || 0).toFixed(2)}
                    </div>
                    <div className="d-inline-flex align-items-center gap-2 px-2 py-1 rounded-pill" style={{ border: "1px solid var(--em-border)", backgroundColor: "var(--em-bg)" }}>
                      <button
                        type="button"
                        className="btn btn-sm p-0 text-white border-0"
                        style={{ width: "22px", height: "22px" }}
                        onClick={() =>
                          handleUpdateQuantity(item.productId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="small fw-semibold px-1">{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-sm p-0 text-white border-0"
                        style={{ width: "22px", height: "22px" }}
                        onClick={() =>
                          handleUpdateQuantity(item.productId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="text-end ms-auto">
                    <div className="em-price fs-6 mb-2">
                      ₹{(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm em-text-muted border-0 p-0 d-inline-flex align-items-center gap-1"
                      onClick={() => handleRemoveItem(item.productId)}
                    >
                      <FaTrashAlt size={12} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Order Summary */}
            <div className="col-lg-4">
              <div
                className="p-4 position-sticky"
                style={{
                  top: "88px",
                  backgroundColor: "var(--em-card)",
                  border: "1px solid var(--em-border)",
                  borderRadius: "14px",
                }}
              >
                <h5 className="fw-bold mb-3">Order Summary</h5>
                <div className="d-flex justify-content-between small mb-2">
                  <span className="em-text-muted">Subtotal</span>
                  <span>₹{totalAmount.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center small mb-3">
                  <span className="em-text-muted">Shipping</span>
                  <span className="badge em-badge-lime">Free</span>
                </div>
                <hr style={{ borderColor: "var(--em-border)" }} />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                  <span>Total</span>
                  <span className="em-price">₹{totalAmount.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  className="btn em-btn-accent rounded-pill w-100 py-3 mb-3"
                  style={{ boxShadow: "0 0 22px rgba(255, 107, 0, 0.35)" }}
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? "Processing..." : "Proceed to Checkout"}
                </button>
                <div className="small em-text-muted d-flex align-items-center justify-content-center gap-2">
                  <FaShieldAlt style={{ color: "var(--em-lime)" }} />
                  Secured by Stripe Checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
