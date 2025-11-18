import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function SignupPage() {
  const { signup, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });
  const [status, setStatus] = useState({ type: null, message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (evt) => {
    const { name, value } = evt.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: null, message: "" });
    try {
      await signup(form);
      setStatus({
        type: "success",
        message: "Account created. You can now log in.",
      });
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to create your account";
      setStatus({ type: "error", message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-screen">
      <form className="card card--auth" onSubmit={handleSubmit}>
        <h1>Create account</h1>
        <p className="text-muted">
          Register as a normal user to start reviewing stores.
        </p>
        <label>
          Full Name
          <input
            name="name"
            minLength={20}
            maxLength={60}
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Address
          <textarea
            name="address"
            maxLength={400}
            value={form.address}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            minLength={8}
            maxLength={16}
            value={form.password}
            onChange={handleChange}
            required
          />
        </label>
        <button className="btn btn--full" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Sign up"}
        </button>
        {status.message && (
          <p
            className={
              status.type === "error" ? "text-error" : "text-success"
            }
          >
            {status.message}
          </p>
        )}
        <p className="text-muted">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

