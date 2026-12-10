
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./LoginPage.css";

function LoginPage() {
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const emailConfirmed = searchParams.get("confirmed") === "1";

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data.session) {
      setSuccessMessage(
        "You have signed in successfully. Your account is now connected."
      );
      setPassword("");
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <h1>Welcome back</h1>

        <p className="auth-intro">
          Sign in to your journalist account to continue.
        </p>

        {emailConfirmed && (
          <p className="auth-message auth-success">
            Your email has been confirmed. You can now sign in.
          </p>
        )}

        <form onSubmit={handleLogin} className="auth-form">
          <label htmlFor="loginEmail">Email address</label>
          <input
            id="loginEmail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="loginPassword">Password</label>
          <input
            id="loginPassword"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {errorMessage && (
            <p className="auth-message auth-error">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p className="auth-message auth-success">
              {successMessage}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <Link to="/forgot-password" className="auth-home-link">
          Forgot password?
        </Link>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>

        <Link to="/" className="auth-home-link">
          ← Back to homepage
        </Link>
      </section>
    </main>
  );
}

export default LoginPage;
