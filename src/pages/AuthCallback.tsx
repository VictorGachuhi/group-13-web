
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function AuthCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState(
    "Verifying your email address..."
  );

  useEffect(() => {
    async function verifyEmail() {
      const url = new URL(window.location.href);

      const authError =
        url.searchParams.get("error_description") ||
        url.searchParams.get("error");

      if (authError) {
        setMessage(
          "This confirmation link is invalid or has expired. Please request a new confirmation email."
        );
        return;
      }

      // Check whether Supabase has already created a session.
      const { data: sessionData } =
        await supabase.auth.getSession();

      if (sessionData.session) {
        navigate("/login?confirmed=1", {
          replace: true,
        });
        return;
      }

      // If there is no session, exchange the confirmation code.
      const code = url.searchParams.get("code");

      if (!code) {
        setMessage(
          "The confirmation link is missing its code or has already been used. Please request a new confirmation email."
        );
        return;
      }

      const { error } =
        await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        setMessage(
          "Email confirmation could not be completed. The link may have expired or already been used. Please request a new confirmation email."
        );
        return;
      }

      navigate("/login?confirmed=1", {
        replace: true,
      });
    }

    verifyEmail();
  }, [navigate]);

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <h1>Email confirmation</h1>

        <p className="auth-intro">{message}</p>

        <Link to="/login" className="auth-home-link">
          Continue to sign in
        </Link>

        <Link to="/" className="auth-home-link">
          Back to homepage
        </Link>
      </section>
    </main>
  );
}

export default AuthCallback;
