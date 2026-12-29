import React from "react";
import { Link } from "react-router-dom";

export default function Success() {
  return (
    <div className="container py-5 text-center">
      <div className="alert alert-success mx-auto" style={{ maxWidth: "560px" }} role="alert">
        <h4 className="alert-heading">Thank you for your checkout</h4>
        <p className="mb-3">
          Your payment confirmation is processed securely by our server.
          Order status updates automatically once payment verification completes.
        </p>
        <Link to="/main" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
