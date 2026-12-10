
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import "./LoginPage.css";

function UpdatePasswordPage() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function checkRecoverySession() {
      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");
        const hashParams = new URLSearchParams(
          url.hash.substring(1)
        );

        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        // Check whether Supabase already established a session.
        let { data } = await supabase.auth.getSession();

        // Handle a PKCE confirmation or recovery code.
        if (!data.session && code) {
          const result =
            await supabase.auth.exchangeCodeForSession(code);

          if (result.error) {
            throw result.error;
          }

          data = { session: result.data.session };
        }

        // Handle token-based recovery links.
        if (!data.session && accessToken && refreshToken) {
          const result = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (result.error) {
            throw result.error;
          }

          data = { session: result.data.session };
        }

        if (!data.session) {
          setErrorMessage(
            "Your password-reset link is invalid, expired, or has already been used. Please request a new one."
          );
          return;
        }

        setSessionReady(true);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "We could not verify your password-reset link."
        );
      } finally {
        setCheckingSession(false);
      }
    }

    checkRecoverySession();
  }, []);

  async function handleUpdatePassword(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (password.length < 8) {
      setErrorMessage(
        "Your password must be at least 8 characters long."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage(
      "Your password has been updated successfully. You can now sign in."
    );

    setPassword("");
    setConfirmPassword("");

    await supabase.auth.signOut();

    setTimeout(() => {
      navigate("/login", { replace: true });
    }, 2000);
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <h1>Set a new password</h1>

        {checkingSession ? (
          <p className="auth-intro">
            Checking your password-reset link...
          </p>
        ) : sessionReady ? (
          <>
            <p className="auth-intro">
              Choose a new password for your account.
            </p>

            <form
              onSubmit={handleUpdatePassword}
              className="auth-form"
            >
              <label htmlFor="newPassword">
                New password
              </label>

              <input
                id="newPassword"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <label htmlFor="confirmNewPassword">
                Confirm new password
              </label>

              <input
                id="confirmNewPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Enter your password again"
                autoComplete="new-password"
                minLength={8}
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
                {loading ? "Updating..." : "Update password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="auth-message auth-error">
              {errorMessage}
            </p>

            <Link to="/forgot-password" className="auth-home-link">
              Request a new password-reset link
            </Link>
          </>
        )}
      </section>
    </main>
  );
}

export default UpdatePasswordPage;
