import React, { useState } from "react";
import "./login.css";
import { useNavigate, Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import API from "../../api";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match ❌");
      return;
    }

    try {
      const res = await API.post("/auth/register", {
        username,
        email,
        password,
      });

      if (res.data.success) {
        setSuccess("✅ Registration successful");
        setTimeout(() => navigate("/"), 2000);
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Something went wrong");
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
              <span className="badge em-badge-lime mb-3">Join ElectroMart</span>
              <h1 className="fw-bold display-5 mb-3">
                Upgrade your
                <br />
                everyday tech.
              </h1>
              <p className="em-text-muted mb-0" style={{ maxWidth: "400px" }}>
                Create your free account to save carts, track gear, and check out securely.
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
              <h2 className="fw-bold text-center mb-1">Create Account</h2>
              <p className="text-center em-text-muted small mb-4">
                Already have an account?{" "}
                <Link to="/" style={{ color: "var(--em-accent)" }} className="text-decoration-none fw-semibold">
                  Login here
                </Link>
              </p>

              {error && <div className="alert alert-danger py-2 small border-0">{error}</div>}
              {success && <div className="alert alert-success py-2 small border-0">{success}</div>}

              <form onSubmit={handleRegister}>
                <div className="mb-3">
                  <label className="form-label small em-text-muted">Username</label>
                  <input
                    type="text"
                    className="form-control em-auth-input"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small em-text-muted">Email Address</label>
                  <input
                    type="email"
                    className="form-control em-auth-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small em-text-muted">Password</label>
                  <div className="input-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-control em-auth-input"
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

                <div className="mb-4">
                  <label className="form-label small em-text-muted">Confirm Password</label>
                  <div className="input-group">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      className="form-control em-auth-input"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <span
                      className="input-group-text em-auth-eye"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                  </div>
                </div>

                <div className="d-grid">
                  <button type="submit" className="btn em-auth-submit">
                    Register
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
