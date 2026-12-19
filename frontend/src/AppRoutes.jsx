import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import App from "./App.jsx";
import { GuestRoute, ProtectedRoute } from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ProfilePage from "./pages/ProfilePage";
import { getHealth } from "./services/api";
import SharedBrief from "./pages/SharedBrief";

export default function AppRoutes() {
  // Start waking the backend (Render free plan sleeps) while the visitor is still reading the page.
  useEffect(() => {
    getHealth().catch(() => {});
  }, []);

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="/shared/:token" element={<SharedBrief />} />
      <Route path="/*" element={<App />} />
    </Routes>
  );
}