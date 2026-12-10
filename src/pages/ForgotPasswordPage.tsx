
import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleReset(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setErrorMessage("");

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/update-password`,
      }
    );

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage(
      "If an account exists for this email, a password-reset link will be sent. Check your inbox and spam folder."
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <h1>Forgot your password?</h1>

        <p className="auth-intro">
          Enter your registered email address and we'll send
          you a link to reset your password.
        </p>

        <form onSubmit={handleReset} className="auth-form">
          <label htmlFor="resetEmail">Email address</label>

          <input
            id="resetEmail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your registered email"
            autoComplete="email"
            required
          />

          {errorMessage && (
            <p className="auth-message auth-error">
              {errorMessage}
            </p>
          )}

          {message && (
            <p className="auth-message auth-success">
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <p className="auth-switch">
          Remember your password? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

export default ForgotPasswordPage;
