
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import "./DashboardPage.css";

interface ArticleStats {
  total: number;
  published: number;
  drafts: number;
}

function DashboardPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<ArticleStats>({
    total: 0,
    published: 0,
    drafts: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadStats() {
      if (!user || !profile) return;

      setLoadingStats(true);
      setStatsError("");

      try {
        let authorId: string | null = null;

        if (profile.role !== "admin") {
          const { data: author, error: authorError } = await supabase
            .from("authors")
            .select("id")
            .eq("user_id", user.id)
            .maybeSingle();

          if (authorError) throw authorError;

          if (!author) {
            throw new Error("Your author profile could not be found.");
          }

          authorId = author.id;
        }

        async function getCount(status?: string) {
          let query = supabase
            .from("articles")
            .select("id", { count: "exact", head: true });

          if (authorId) {
            query = query.eq("author_id", authorId);
          }

          if (status) {
            query = query.eq("status", status);
          }

          const { count, error } = await query;

          if (error) throw error;

          return count ?? 0;
        }

        const [total, published, drafts] = await Promise.all([
          getCount(),
          getCount("published"),
          getCount("draft"),
        ]);

        if (active) {
          setStats({ total, published, drafts });
        }
      } catch (error) {
        if (active) {
          setStatsError(
            error instanceof Error
              ? error.message
              : "Could not load article statistics."
          );
        }
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    loadStats();

    return () => {
      active = false;
    };
  }, [user, profile]);

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Could not sign out: " + error.message);
      return;
    }

    navigate("/login", { replace: true });
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/" className="dashboard-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <div className="dashboard-header-actions">
          <Link to="/">View website</Link>
          <button type="button" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </header>

      <div className="dashboard-container">
        <section className="dashboard-welcome">
          <div>
            <p className="dashboard-eyebrow">GROUP 13 WEB / NEWSROOM</p>
            <h1>Newsroom Dashboard</h1>
            <p>
              Welcome back, {profile?.full_name || user?.email}.
              Manage your stories and publishing activity here.
            </p>
          </div>

          <span className="dashboard-role">
            {profile?.role === "admin" ? "Administrator" : "Journalist"}
          </span>
        </section>

        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <span>Total articles</span>
            <strong>
              {loadingStats ? "..." : stats.total}
            </strong>
            <small>Articles in the newsroom</small>
          </div>

          <div className="dashboard-stat-card">
            <span>Published stories</span>
            <strong>
              {loadingStats ? "..." : stats.published}
            </strong>
            <small>Stories available to readers</small>
          </div>

          <div className="dashboard-stat-card">
            <span>Drafts</span>
            <strong>
              {loadingStats ? "..." : stats.drafts}
            </strong>
            <small>Stories saved for later</small>
          </div>
        </section>

        {statsError && (
          <div className="dashboard-error">
            {statsError}
          </div>
        )}

        <section className="dashboard-workspace">
          <div className="dashboard-section-heading">
            <div>
              <h2>Publishing workspace</h2>
              <p>Manage your newsroom content.</p>
            </div>
          </div>

          <div className="dashboard-actions">
            <Link
              to="/dashboard/articles/new"
              className="dashboard-action-card dashboard-action-primary"
            >
              <span className="dashboard-action-icon">+</span>
              <div>
                <h3>Create an article</h3>
                <p>Write a story and publish it or save it as a draft.</p>
              </div>
              <span className="dashboard-action-arrow">→</span>
            </Link>

            <Link
              to="/dashboard/articles"
              className="dashboard-action-card"
            >
              <span className="dashboard-action-icon">▤</span>
              <div>
                <h3>Manage articles</h3>
                <p>View and edit your existing stories.</p>
              </div>
              <span className="dashboard-action-arrow">→</span>
            </Link>

            {profile?.role === "admin" && (
              <Link
                to="/dashboard/admin"
                className="dashboard-action-card"
              >
                <span className="dashboard-action-icon">⚙</span>
                <div>
                  <h3>Administration</h3>
                  <p>Access newsroom administration tools.</p>
                </div>
                <span className="dashboard-action-arrow">→</span>
              </Link>
            )}
          </div>
        </section>

        <section className="dashboard-account-section">
          <h2>Account information</h2>

          <div className="dashboard-account">
            <div>
              <span>Full name</span>
              <strong>{profile?.full_name || "Not available"}</strong>
            </div>

            <div>
              <span>Email address</span>
              <strong>{user?.email || "Not available"}</strong>
            </div>

            <div>
              <span>Account role</span>
              <strong>
                {profile?.role === "admin" ? "Administrator" : "Journalist"}
              </strong>
            </div>

            <div>
              <span>Account status</span>
              <strong className="dashboard-active-status">
                {profile?.is_active ? "Active" : "Inactive"}
              </strong>
            </div>
          </div>
        </section>

        <footer className="dashboard-footer">
          GROUP 13 WEB · Newsroom Management
        </footer>
      </div>
    </main>
  );
}

export default DashboardPage;
