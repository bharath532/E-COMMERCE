import React, { useState } from "react";
import "./login.css";
import { useNavigate, Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import API from "../../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { email, password });

      if (res.data.success) {
        localStorage.setItem("token", res.data.token);

        const userId = res.data.user?.id ?? res.data.user?._id;
        if (userId) {
          localStorage.setItem("userId", userId);
        }
        if (res.data.user?.email) {
          localStorage.setItem("userEmail", res.data.user.email);
        }
        if (res.data.user?.username) {
          localStorage.setItem("username", res.data.user.username);
        }

        setMessage("✅ Login successful");
        setEmail("");
        setPassword("");
        navigate("/main");
      } else {
        setMessage("❌ Login failed: " + (res.data.message || "Invalid credentials"));
      }
    } catch (error) {
      console.error("❌ Submission error:", error.response || error);
      setMessage("❌ Login failed: " + (error.response?.data?.message || "Server error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="em-auth-page">
      <div className="container-fluid p-0">
        <div className="row g-0 min-vh-100">
          {/* Left Editorial Panel */}
          <div className="col-lg-6 d-none d-lg-flex flex-column justify-content-between p-5 em-auth-brand-panel">
            <div className="fw-bold fs-4" style={{ letterSpacing: "0.1em" }}>
              ELECTRO<span style={{ color: "var(--em-accent)" }}>MART</span>
            </div>
            <div>
              <span className="badge em-badge-lime mb-3">Dark-Tech Storefront</span>
              <h1 className="fw-bold display-5 mb-3">
                Precision gear.
                <br />
                Built for speed.
              </h1>
              <p className="em-text-muted mb-0" style={{ maxWidth: "400px" }}>
                Sign in to access curated electronics, synced cart, and Stripe-secured checkout.
              </p>
            </div>
            <div className="small em-text-muted">
              &copy; {new Date().getFullYear()} ElectroMart
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="col-lg-6 d-flex align-items-center justify-content-center p-4">
            <div className="em-auth-card">
              <div className="d-lg-none text-center fw-bold fs-5 mb-3" style={{ letterSpacing: "0.1em" }}>
                ELECTRO<span style={{ color: "var(--em-accent)" }}>MART</span>
              </div>
              <h2 className="fw-bold text-center mb-1">Welcome Back</h2>
              <p className="text-center em-text-muted small mb-4">
                Don’t have an account?{" "}
                <Link to="/register" style={{ color: "var(--em-accent)" }} className="text-decoration-none fw-semibold">
                  Create one
                </Link>
              </p>

              {message && (
                <div
                  className={`alert ${message.includes("✅") ? "alert-success" : "alert-danger"} py-2 small border-0`}
                  role="alert"
                >
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label small em-text-muted">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="form-control em-auth-input"
                    id="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="form-label small em-text-muted">
                    Password
                  </label>
                  <div className="input-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control em-auth-input"
                      id="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <span
                      className="input-group-text em-auth-eye"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                  </div>
                </div>

                <div className="d-grid">
                  <button type="submit" className="btn em-auth-submit" disabled={loading}>
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
