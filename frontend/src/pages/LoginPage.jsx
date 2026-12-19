import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout, { Alert, EMAIL_RULE, Field, PasswordInput, SubmitButton, TextInput, linkClass } from "../components/AuthUi";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [needsVerify, setNeedsVerify] = useState(false);
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");
    setInfo("");
    setNeedsVerify(false);
    const next = {};
    if (!EMAIL_RULE.test(email.trim())) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await login(email.trim(), password, remember); // GuestRoute then redirects to "/"
    } catch (err) {
      setServerError(err.message);
      if (err.status === 403) setNeedsVerify(true);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    try {
      const res = await authApi.resendVerification(email.trim());
      setInfo(res.message);
    } catch (err) {
      setServerError(err.message);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your BriefReady account."
      footer={
        <>
          New here? <Link to="/signup" className={linkClass}>Create an account</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && <Alert>{serverError}</Alert>}
        {info && <Alert type="success">{info}</Alert>}
        {needsVerify && (
          <button type="button" onClick={resend} className={`${linkClass} text-sm`}>
            Resend verification email
          </button>
        )}
        <Field label="Email" id="email" error={errors.email}>
          <TextInput id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" id="password" error={errors.password}>
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>
          <Link to="/forgot-password" className={linkClass}>Forgot password?</Link>
        </div>
        <SubmitButton loading={loading}>Log in</SubmitButton>
      </form>
    </AuthLayout>
  );
}