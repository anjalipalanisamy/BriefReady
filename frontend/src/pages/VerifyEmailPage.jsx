import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authApi } from "../lib/api";
import AuthLayout, { Alert, linkClass } from "../components/AuthUi";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState({ status: token ? "loading" : "error", message: token ? "" : "This verification link is incomplete." });
  const started = useRef(false); // dev StrictMode runs effects twice; the token works only once

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    authApi
      .verifyEmail(token)
      .then((res) => setState({ status: "ok", message: res.message }))
      .catch((err) => setState({ status: "error", message: err.message }));
  }, [token]);

  return (
    <AuthLayout title="Email verification" footer={<Link to="/login" className={linkClass}>Go to log in</Link>}>
      {state.status === "loading" && <Alert type="info">Verifying your email…</Alert>}
      {state.status === "ok" && <Alert type="success">{state.message}</Alert>}
      {state.status === "error" && <Alert>{state.message}</Alert>}
    </AuthLayout>
  );
}