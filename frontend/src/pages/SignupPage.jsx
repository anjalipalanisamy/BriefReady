import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout, {
  Alert, EMAIL_RULE, Field, PASSWORD_HINT, PASSWORD_RULE, PasswordInput, SubmitButton, TextInput, linkClass,
} from "../components/AuthUi";

export default function SignupPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");
    const next = {};
    if (form.fullName.trim().length < 2) next.fullName = "Enter your full name (at least 2 characters).";
    if (!EMAIL_RULE.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!PASSWORD_RULE.test(form.password)) next.password = PASSWORD_HINT;
    if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const res = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      // If email is off the user is already signed in and GuestRoute redirects to "/".
      if (res.verificationRequired) setDone(res.message);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthLayout title="Check your email" footer={<Link to="/login" className={linkClass}>Back to log in</Link>}>
        <Alert type="success">{done}</Alert>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Turn rough ideas into clear project briefs."
      footer={
        <>
          Already have an account? <Link to="/login" className={linkClass}>Log in</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {serverError && <Alert>{serverError}</Alert>}
        <Field label="Full name" id="fullName" error={errors.fullName}>
          <TextInput id="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} />
        </Field>
        <Field label="Email" id="email" error={errors.email}>
          <TextInput id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} />
        </Field>
        <Field label="Password" id="password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set("password")} />
        </Field>
        <Field label="Confirm password" id="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
        </Field>
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>
    </AuthLayout>
  );
}