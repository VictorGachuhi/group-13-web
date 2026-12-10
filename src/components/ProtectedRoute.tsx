
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type ProtectedRouteProps = {
  requireAdmin?: boolean;
};

function ProtectedRoute({
  requireAdmin = false,
}: ProtectedRouteProps) {
  const {
    user,
    profile,
    loading,
    profileLoading,
  } = useAuth();

  const location = useLocation();

  if (loading || (user && profileLoading)) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <p>Checking your account...</p>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!profile) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Profile unavailable</h1>
          <p>
            Your account profile could not be found.
            Please contact the newsroom administrator.
          </p>
        </section>
      </main>
    );
  }

  if (!profile.is_active) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Account inactive</h1>
          <p>
            Your newsroom account is currently inactive.
            Please contact the administrator.
          </p>
        </section>
      </main>
    );
  }

  if (requireAdmin && profile.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
