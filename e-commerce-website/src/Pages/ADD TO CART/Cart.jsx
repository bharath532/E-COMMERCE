// src/Pages/ADD TO CART/Cart.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api";

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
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

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">🛒 Your Shopping Cart</h3>
        <Link to="/main" className="btn btn-outline-primary btn-sm">
          Back to Home
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <p className="text-muted">Loading cart...</p>
      ) : cartItems.length === 0 ? (
        <p className="text-muted">Your cart is empty.</p>
      ) : (
        <>
          <div className="row">
            {cartItems.map((item) => (
              <div key={item.productId} className="col-md-4 mb-3">
                <div className="card shadow-sm h-100">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="card-img-top" />
                  )}
                  <div className="card-body d-flex flex-column">
                    <h5>{item.name}</h5>
                    <p className="text-danger fw-bold">
                      ₹{Number(item.price || 0).toFixed(2)}
                    </p>
                    <div className="d-flex align-items-center mb-3">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() =>
                          handleUpdateQuantity(item.productId, item.quantity - 1)
                        }
                      >
                        -
                      </button>
                      <span className="mx-2">{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() =>
                          handleUpdateQuantity(item.productId, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm mt-auto"
                      onClick={() => handleRemoveItem(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="d-flex justify-content-end mt-3">
            <h5>Total: ₹{totalAmount.toFixed(2)}</h5>
          </div>
        </>
      )}
    </div>
  );
}
