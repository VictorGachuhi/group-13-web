
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import "./JournalistArticlesPage.css";

interface ManagedArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  status: "draft" | "published" | "archived";
  published_at: string | null;
  created_at: string;
  category: { name: string } | { name: string }[] | null;
}

type StatusFilter = "all" | "draft" | "published" | "archived";

function formatDate(date: string | null) {
  if (!date) return "Not published";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCategoryName(
  category: ManagedArticle["category"]
) {
  if (!category) return "Uncategorised";

  if (Array.isArray(category)) {
    return category[0]?.name ?? "Uncategorised";
  }

  return category.name;
}

function JournalistArticlesPage() {
  const { user, profile } = useAuth();

  const [articles, setArticles] = useState<ManagedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      if (!user || !profile) {
        if (active) setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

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
            throw new Error("Your newsroom author profile could not be found.");
          }

          authorId = author.id;
        }

        let query = supabase
          .from("articles")
          .select(`
            id,
            title,
            slug,
            excerpt,
            status,
            published_at,
            created_at,
            category:categories(name)
          `)
          .order("created_at", { ascending: false });

        if (authorId) {
          query = query.eq("author_id", authorId);
        }

        const { data, error: articlesError } = await query;

        if (articlesError) throw articlesError;

        if (active) {
          setArticles((data ?? []) as unknown as ManagedArticle[]);
        }
      } catch (err) {
        console.error("Journalist articles loading failed:", err);

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "We could not load your articles. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadArticles();

    return () => {
      active = false;
    };
  }, [user, profile]);

  const filteredArticles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return articles.filter((article) => {
      const matchesStatus =
        statusFilter === "all" || article.status === statusFilter;

      const matchesSearch =
        !term ||
        article.title.toLowerCase().includes(term) ||
        (article.excerpt ?? "").toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [articles, searchTerm, statusFilter]);

  return (
    <main className="managed-articles-page">
      <header className="managed-articles-header">
        <Link to="/dashboard" className="managed-articles-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/">View website</Link>
        </nav>
      </header>

      <div className="managed-articles-container">
        <div className="managed-articles-top">
          <div>
            <p className="managed-articles-eyebrow">
              GROUP 13 WEB / NEWSROOM
            </p>

            <h1>
              {profile?.role === "admin"
                ? "All Newsroom Articles"
                : "My Articles"}
            </h1>

            <p className="managed-articles-intro">
              View and keep track of your newsroom stories and their
              publication status.
            </p>
          </div>

          <Link
            to="/dashboard/articles/new"
            className="managed-articles-create"
          >
            + Create article
          </Link>
        </div>

        <section className="managed-articles-panel">
          <div className="managed-articles-summary">
            <div>
              <strong>{articles.length}</strong>
              <span>
                {articles.length === 1 ? "Article" : "Articles"}
              </span>
            </div>

            <div>
              <strong>
                {articles.filter((article) => article.status === "published").length}
              </strong>
              <span>Published</span>
            </div>

            <div>
              <strong>
                {articles.filter((article) => article.status === "draft").length}
              </strong>
              <span>Drafts</span>
            </div>
          </div>

          <div className="managed-articles-toolbar">
            <input
              type="search"
              aria-label="Search your articles"
              placeholder="Search article titles..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              aria-label="Filter articles by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
            >
              <option value="all">All statuses</option>
              <option value="draft">Drafts</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {loading ? (
            <p className="managed-articles-message">
              Loading newsroom articles...
            </p>
          ) : error ? (
            <div className="managed-articles-error" role="alert">
              {error}
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="managed-articles-empty">
              <h2>
                {articles.length === 0
                  ? "No articles yet"
                  : "No matching articles"}
              </h2>

              <p>
                {articles.length === 0
                  ? "Your newsroom articles will appear here when you create and save a story."
                  : "Try a different search term or status filter."}
              </p>

              {articles.length === 0 && (
                <Link to="/dashboard/articles/new">
                  Create your first article
                </Link>
              )}
            </div>
          ) : (
            <div className="managed-articles-table-wrap">
              <table className="managed-articles-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredArticles.map((article) => (
                    <tr key={article.id}>
                      <td>
                        <div className="managed-article-title">
                          <strong>{article.title}</strong>
                          {article.excerpt && (
                            <span>{article.excerpt}</span>
                          )}
                        </div>
                      </td>

                      <td>{getCategoryName(article.category)}</td>

                      <td>
                        <span
                          className={`managed-article-status status-${article.status}`}
                        >
                          {article.status}
                        </span>
                      </td>

                      <td>
                        {formatDate(
                          article.published_at ?? article.created_at
                        )}
                      </td>

                      <td>
                        <div className="managed-article-actions">
                          <Link
                            to={`/dashboard/articles/${article.id}/edit`}
                            className="managed-article-view"
                          >
                            Edit
                          </Link>

                          {article.status === "published" && (
                            <Link
                              to={`/article/${article.id}`}
                              className="managed-article-view"
                            >
                              View
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="managed-articles-footer">
          GROUP 13 WEB · Newsroom Management
        </footer>
      </div>
    </main>
  );
}

export default JournalistArticlesPage;
