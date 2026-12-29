import React from "react";
import { Link } from "react-router-dom";
import { FaShieldAlt, FaCheckCircle } from "react-icons/fa";

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "var(--em-card)",
        borderTop: "1px solid var(--em-border)",
        color: "var(--em-text)",
      }}
      className="pt-5 pb-4 mt-4"
    >
      <div className="container">
        <div className="row g-4">
          {/* Column 1: Brand Summary */}
          <div className="col-md-5">
            <h5 className="fw-bold mb-2" style={{ letterSpacing: "0.08em" }}>
              ELECTRO<span style={{ color: "var(--em-accent)" }}>MART</span>
            </h5>
            <p className="em-text-muted small mb-0" style={{ maxWidth: "340px" }}>
              Your destination for flagship smartphones, laptops, tablets, and studio audio.
              Built for speed, transparency, and secure checkout.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-6 col-md-3">
            <h6 className="fw-bold text-uppercase small mb-3 em-text-muted">
              Quick Links
            </h6>
            <ul className="list-unstyled small mb-0 d-flex flex-column gap-2">
              <li><a href="#home" className="text-decoration-none text-white">Home</a></li>
              <li><a href="#catalog" className="text-decoration-none text-white">Catalog</a></li>
              <li><a href="#reviews" className="text-decoration-none text-white">Reviews</a></li>
              <li><Link to="/cart" className="text-decoration-none text-white">Cart</Link></li>
            </ul>
          </div>

          {/* Column 3: Support / Trust Badges */}
          <div className="col-6 col-md-4">
            <h6 className="fw-bold text-uppercase small mb-3 em-text-muted">
              Security &amp; Trust
            </h6>
            <div className="d-flex flex-column gap-2 small">
              <div className="d-flex align-items-center gap-2">
                <FaShieldAlt style={{ color: "var(--em-accent)" }} />
                <span>Stripe Secured Checkout</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <FaCheckCircle style={{ color: "var(--em-lime)" }} />
                <span>100% Genuine Products</span>
              </div>
            </div>
          </div>
        </div>

        <hr style={{ borderColor: "var(--em-border)" }} className="my-4" />
        <div className="text-center small em-text-muted">
          &copy; {new Date().getFullYear()} ElectroMart. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
