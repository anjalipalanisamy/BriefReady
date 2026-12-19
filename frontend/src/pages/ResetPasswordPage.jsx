import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authApi } from "../lib/api";
import AuthLayout, { Alert, Field, PASSWORD_HINT, PASSWORD_RULE, PasswordInput, SubmitButton, linkClass } from "../components/AuthUi";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");
    const next = {};
    if (!PASSWORD_RULE.test(password)) next.password = PASSWORD_HINT;
    if (confirm !== password) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const res = await authApi.resetPassword(token, password);
      setMessage(res.message);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const back = <Link to="/login" className={linkClass}>Back to log in</Link>;

  if (!token) {
    return (
      <AuthLayout title="Reset link missing" footer={back}>
        <Alert>This reset link is incomplete. Request a new one.</Alert>
        <p className="mt-3 text-sm"><Link to="/forgot-password" className={linkClass}>Request a new link</Link></p>
      </AuthLayout>
    );
  }

  if (message) {
    return (
      <AuthLayout title="Password updated" footer={back}>
        <Alert type="success">{message}</Alert>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" footer={back}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && <Alert>{serverError}</Alert>}
        <Field label="New password" id="password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Field label="Confirm new password" id="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <SubmitButton loading={loading}>Update password</SubmitButton>
      </form>
    </AuthLayout>
  );
}