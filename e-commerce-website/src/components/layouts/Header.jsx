import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaSearch } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import "./header.css";

const getCartCountFromStorage = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("cart") || "[]");
    return Array.isArray(saved)
      ? saved.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
      : 0;
  } catch {
    return 0;
  }
};

export default function Header() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(getCartCountFromStorage);

  useEffect(() => {
    const syncCart = () => setCartCount(getCartCountFromStorage());
    window.addEventListener("storage", syncCart);
    window.addEventListener("focus", syncCart);
    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("focus", syncCart);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate("/products");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("username");
    localStorage.removeItem("cart");
    navigate("/", { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top em-navbar">
      <div className="container">
        <Link className="navbar-brand em-brand d-flex align-items-center" to="/main">
          ELECTRO<span>MART</span>
        </Link>

        <button
          className="navbar-toggler border-secondary"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-lg-3 mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link em-nav-link" to="/main">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link em-nav-link" to="/products">
                Products
              </Link>
            </li>
          </ul>

          <form
            className="d-flex mx-lg-auto my-2 my-lg-0 flex-grow-1"
            style={{ maxWidth: "420px" }}
            onSubmit={handleSearchSubmit}
          >
            <div className="position-relative w-100">
              <input
                type="search"
                className="form-control em-search-input pe-5"
                placeholder="Search gadgets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
              <button
                type="submit"
                className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 text-secondary border-0 bg-transparent"
                aria-label="Submit search"
              >
                <FaSearch />
              </button>
            </div>
          </form>

          <div className="d-flex align-items-center gap-2 ms-lg-3 mt-2 mt-lg-0">
            <Link to="/cart" className="em-cart-btn" aria-label="Shopping cart">
              <FaShoppingCart size={15} />
              <span className="em-cart-badge">{cartCount}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn em-btn-outline em-logout-btn"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
