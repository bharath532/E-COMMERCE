import React from "react";
import { Link } from "react-router-dom";

export default function Cancel() {
  return (
    <div className="container py-5 text-center">
      <div className="alert alert-warning mx-auto" style={{ maxWidth: "560px" }} role="alert">
        <h4 className="alert-heading">Checkout Cancelled</h4>
        <p className="mb-3">
          No payment was completed. You can return to the store and try again whenever you are ready.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/cart" className="btn btn-outline-secondary">
            View Cart
          </Link>
          <Link to="/main" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
