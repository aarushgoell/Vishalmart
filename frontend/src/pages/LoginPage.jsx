import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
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
    setError("");
    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to log into the platform";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-screen">
      <form className="card card--auth" onSubmit={handleSubmit}>
        <h1>Welcome back</h1>
        <p className="text-muted">
          Sign in to manage stores, submit ratings, or review feedback.
        </p>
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
          {isSubmitting ? "Signing in..." : "Log in"}
        </button>
        {error && <p className="text-error">{error}</p>}
        <p className="text-muted">
          New here? <Link to="/signup">Create your account</Link>
        </p>
      </form>
    </div>
  );
}

