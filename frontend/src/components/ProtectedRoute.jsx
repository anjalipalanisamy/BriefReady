import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center text-slate-500 dark:text-slate-400">
      Loading…
    </div>
  );
}

// Pages that need a login. Logged-out visitors are sent to /login and returned afterwards.
export function ProtectedRoute() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// Login, signup and reset pages. Already-logged-in users go to the app.
export function GuestRoute() {
  const { user, ready } = useAuth();
  if (!ready) return <Loading />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}