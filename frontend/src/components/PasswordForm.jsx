import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function PasswordForm() {
  const { updatePassword } = useAuth();
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [status, setStatus] = useState({ type: null, message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (evt) => {
    const { name, value } = evt.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    setIsSubmitting(true);
    setStatus({ type: null, message: "" });

    try {
      await updatePassword(form);
      setStatus({ type: "success", message: "Password updated successfully" });
      setForm({ currentPassword: "", newPassword: "" });
    } catch (error) {
      const message =
        error.response?.data?.message || "Unable to update the password";
      setStatus({ type: "error", message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card">
      <h2>Account Security</h2>
      <p className="text-muted">
        Update your password. It must be 8-16 characters with one uppercase and
        a special symbol.
      </p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Current Password
          <input
            name="currentPassword"
            type="password"
            value={form.currentPassword}
            onChange={handleChange}
            required
            minLength={8}
            maxLength={16}
          />
        </label>
        <label>
          New Password
          <input
            name="newPassword"
            type="password"
            value={form.newPassword}
            onChange={handleChange}
            required
            minLength={8}
            maxLength={16}
          />
        </label>
        <button className="btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Password"}
        </button>
        {status.message && (
          <p className={status.type === "error" ? "text-error" : "text-success"}>
            {status.message}
          </p>
        )}
      </form>
    </div>
  );
}

