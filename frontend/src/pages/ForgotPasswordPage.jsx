import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout, { Alert, EMAIL_RULE, Field, SubmitButton, TextInput, linkClass } from "../components/AuthUi";

export default function ForgotPasswordPage() {
  const { emailEnabled } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!EMAIL_RULE.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we will create a reset link."
      footer={<Link to="/login" className={linkClass}>Back to log in</Link>}
    >
      {message ? (
        <div className="space-y-3">
          <Alert type="success">{message}</Alert>
          {!emailEnabled && (
            <Alert type="info">
              Email is not set up on this server yet, so the reset link is printed in the backend console window.
            </Alert>
          )}
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <Field label="Email" id="email">
            <TextInput id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <SubmitButton loading={loading}>Send reset link</SubmitButton>
        </form>
      )}
    </AuthLayout>
  );
}