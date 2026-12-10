import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboardPage.css";

type Article = {
  id: string;
  title: string;
  slug: string;
  status: string;
  created_at: string;
  published_at: string | null;
  category: { name: string } | { name: string }[] | null;
  author: { full_name: string } | { full_name: string }[] | null;
};

type Journalist = {
  id: string;
  full_name: string;
  role: "journalist" | "admin";
  is_active: boolean;
};

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

type Tab = "overview" | "articles" | "journalists" | "categories";

function relatedName(
  relation:
    | { name?: string; full_name?: string }
    | { name?: string; full_name?: string }[]
    | null
) {
  if (!relation) return "—";
  const item = Array.isArray(relation) ? relation[0] : relation;
  return item?.name ?? item?.full_name ?? "—";
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function AdminDashboardPage() {
  const { profile } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [articles, setArticles] = useState<Article[]>([]);
  const [journalists, setJournalists] = useState<Journalist[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError("");

    const [articleResult, journalistResult, categoryResult] =
      await Promise.all([
        supabase
          .from("articles")
          .select(`
            id,
            title,
            slug,
            status,
            created_at,
            published_at,
            category:categories(name),
            author:authors(full_name)
          `)
          .order("created_at", { ascending: false }),

        supabase
          .from("user_profiles")
          .select("id, full_name, role, is_active")
          .order("full_name", { ascending: true }),

        supabase
          .from("categories")
          .select("id, name, slug, description")
          .order("name", { ascending: true }),
      ]);

    if (articleResult.error) {
      setError(articleResult.error.message);
    } else if (journalistResult.error) {
      setError(journalistResult.error.message);
    } else if (categoryResult.error) {
      setError(categoryResult.error.message);
    } else {
      setArticles((articleResult.data ?? []) as unknown as Article[]);
      setJournalists((journalistResult.data ?? []) as Journalist[]);
      setCategories((categoryResult.data ?? []) as Category[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  async function changeArticleStatus(
    article: Article,
    status: "draft" | "published" | "archived"
  ) {
    setSaving(true);
    setError("");
    setMessage("");

    const updates: {
      status: string;
      published_at?: string | null;
    } = { status };

    if (status === "published" && article.status !== "published") {
      updates.published_at = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from("articles")
      .update(updates)
      .eq("id", article.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(`"${article.title}" is now ${status}.`);
      await loadWorkspace();
    }

    setSaving(false);
  }

  async function deleteArticle(article: Article) {
    const confirmed = window.confirm(
      `Permanently delete "${article.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("articles")
      .delete()
      .eq("id", article.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setMessage("Article permanently deleted.");
      await loadWorkspace();
    }

    setSaving(false);
  }

  async function toggleJournalist(journalist: Journalist) {
    if (journalist.id === profile?.id) {
      setError("You cannot deactivate your own administrator account.");
      return;
    }

    const action = journalist.is_active ? "deactivate" : "activate";
    const confirmed = window.confirm(
      `${action.charAt(0).toUpperCase() + action.slice(1)} ${journalist.full_name}'s account?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("user_profiles")
      .update({ is_active: !journalist.is_active })
      .eq("id", journalist.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(`${journalist.full_name}'s account has been ${action}d.`);
      await loadWorkspace();
    }

    setSaving(false);
  }

  function resetCategoryForm() {
    setCategoryName("");
    setCategoryDescription("");
    setEditingCategoryId(null);
  }

  function startCategoryEdit(category: Category) {
    setEditingCategoryId(category.id);
    setCategoryName(category.name);
    setCategoryDescription(category.description ?? "");
    setMessage("");
    setError("");
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = categoryName.trim();

    if (!name) {
      setError("Enter a category name.");
      return;
    }

    const slug = makeSlug(name);

    if (!slug) {
      setError("Enter a valid category name.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const categoryData = {
      name,
      slug,
      description: categoryDescription.trim() || null,
    };

    const result = editingCategoryId
      ? await supabase
          .from("categories")
          .update(categoryData)
          .eq("id", editingCategoryId)
      : await supabase.from("categories").insert(categoryData);

    if (result.error) {
      setError(result.error.message);
    } else {
      setMessage(
        editingCategoryId
          ? "Category updated successfully."
          : "Category created successfully."
      );
      resetCategoryForm();
      await loadWorkspace();
    }

    setSaving(false);
  }

  async function deleteCategory(category: Category) {
    const confirmed = window.confirm(
      `Delete the "${category.name}" category?`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");

    const { count, error: countError } = await supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("category_id", category.id);

    if (countError) {
      setError(countError.message);
      setSaving(false);
      return;
    }

    if ((count ?? 0) > 0) {
      setError(
        `Cannot delete "${category.name}" because ${count} article(s) use it. Reassign those articles first.`
      );
      setSaving(false);
      return;
    }

    const { error: deleteError } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setMessage("Category deleted successfully.");
      await loadWorkspace();
    }

    setSaving(false);
  }

  const publishedCount = articles.filter(
    (article) => article.status === "published"
  ).length;

  const draftCount = articles.filter(
    (article) => article.status === "draft"
  ).length;

  const activeJournalists = journalists.filter(
    (journalist) => journalist.role === "journalist" && journalist.is_active
  ).length;

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "articles", label: "Articles" },
    { id: "journalists", label: "Journalists" },
    { id: "categories", label: "Categories" },
  ];

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link to="/" className="admin-brand">
          GROUP 13 <span>WEB</span>
        </Link>

        <nav className="admin-header-nav">
          <Link to="/dashboard">Journalist dashboard</Link>
          <Link to="/">View website</Link>
        </nav>
      </header>

      <div className="admin-container">
        <div className="admin-welcome">
          <div>
            <p className="admin-eyebrow">GROUP 13 WEB / ADMINISTRATION</p>
            <h1>Administration</h1>
            <p>Manage newsroom content, accounts and categories.</p>
          </div>

          <span className="admin-role">Administrator</span>
        </div>

        <nav className="admin-tabs" aria-label="Administration sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "active" : ""}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {error && <div className="admin-alert admin-alert-error">{error}</div>}
        {message && (
          <div className="admin-alert admin-alert-success">{message}</div>
        )}

        {loading ? (
          <div className="admin-panel">Loading administration data...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <>
                <section className="admin-stat-grid">
                  <article className="admin-stat">
                    <span>Total articles</span>
                    <strong>{articles.length}</strong>
                  </article>
                  <article className="admin-stat">
                    <span>Published articles</span>
                    <strong>{publishedCount}</strong>
                  </article>
                  <article className="admin-stat">
                    <span>Draft articles</span>
                    <strong>{draftCount}</strong>
                  </article>
                  <article className="admin-stat">
                    <span>Active journalists</span>
                    <strong>{activeJournalists}</strong>
                  </article>
                </section>

                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>Recent articles</h2>
                      <p>Latest content submitted to the newsroom.</p>
                    </div>
                    <button
                      type="button"
                      className="admin-text-button"
                      onClick={() => setActiveTab("articles")}
                    >
                      Manage articles →
                    </button>
                  </div>

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Article</th>
                          <th>Author</th>
                          <th>Status</th>
                          <th>Date added</th>
                        </tr>
                      </thead>
                      <tbody>
                        {articles.slice(0, 6).map((article) => (
                          <tr key={article.id}>
                            <td>{article.title}</td>
                            <td>{relatedName(article.author)}</td>
                            <td>
                              <span
                                className={`admin-status status-${article.status}`}
                              >
                                {article.status}
                              </span>
                            </td>
                            <td>
                              {new Date(article.created_at).toLocaleDateString(
                                "en-KE"
                              )}
                            </td>
                          </tr>
                        ))}
                        {articles.length === 0 && (
                          <tr>
                            <td colSpan={4}>No articles found.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {activeTab === "articles" && (
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Article management</h2>
                    <p>Review and manage all newsroom articles.</p>
                  </div>
                  <Link
                    to="/dashboard/articles/new"
                    className="admin-primary-button"
                  >
                    Create article
                  </Link>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Article</th>
                        <th>Author</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {articles.map((article) => (
                        <tr key={article.id}>
                          <td>
                            <strong>{article.title}</strong>
                          </td>
                          <td>{relatedName(article.author)}</td>
                          <td>{relatedName(article.category)}</td>
                          <td>
                            <span
                              className={`admin-status status-${article.status}`}
                            >
                              {article.status}
                            </span>
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <Link
                                to={`/dashboard/articles/${article.id}/edit`}
                              >
                                Edit
                              </Link>
                              <select
                                aria-label={`Change status for ${article.title}`}
                                value={article.status}
                                disabled={saving}
                                onChange={(event) =>
                                  void changeArticleStatus(
                                    article,
                                    event.target.value as
                                      | "draft"
                                      | "published"
                                      | "archived"
                                  )
                                }
                              >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                className="admin-delete-button"
                                disabled={saving}
                                onClick={() => void deleteArticle(article)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {articles.length === 0 && (
                        <tr>
                          <td colSpan={5}>No articles found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "journalists" && (
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Journalist accounts</h2>
                    <p>Manage access to the newsroom dashboard.</p>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Account status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {journalists.map((journalist) => (
                        <tr key={journalist.id}>
                          <td>{journalist.full_name}</td>
                          <td>{journalist.role}</td>
                          <td>
                            <span
                              className={`admin-status ${
                                journalist.is_active
                                  ? "status-published"
                                  : "status-archived"
                              }`}
                            >
                              {journalist.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td>
                            {journalist.role === "admin" ? (
                              <span className="admin-muted">Administrator</span>
                            ) : (
                              <button
                                type="button"
                                className={
                                  journalist.is_active
                                    ? "admin-deactivate-button"
                                    : "admin-activate-button"
                                }
                                disabled={saving}
                                onClick={() =>
                                  void toggleJournalist(journalist)
                                }
                              >
                                {journalist.is_active
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {journalists.length === 0 && (
                        <tr>
                          <td colSpan={4}>No accounts found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "categories" && (
              <section className="admin-category-layout">
                <div className="admin-panel">
                  <h2>
                    {editingCategoryId ? "Edit category" : "Add a category"}
                  </h2>
                  <p className="admin-panel-description">
                    Categories help organise stories across the website.
                  </p>

                  <form
                    className="admin-category-form"
                    onSubmit={saveCategory}
                  >
                    <label htmlFor="category-name">Category name</label>
                    <input
                      id="category-name"
                      value={categoryName}
                      onChange={(event) =>
                        setCategoryName(event.target.value)
                      }
                      placeholder="e.g. Education"
                      required
                    />

                    <label htmlFor="category-description">
                      Description
                    </label>
                    <textarea
                      id="category-description"
                      value={categoryDescription}
                      onChange={(event) =>
                        setCategoryDescription(event.target.value)
                      }
                      placeholder="Briefly describe this category"
                      rows={4}
                    />

                    <div className="admin-form-actions">
                      <button
                        type="submit"
                        className="admin-primary-button"
                        disabled={saving}
                      >
                        {saving
                          ? "Saving..."
                          : editingCategoryId
                            ? "Save changes"
                            : "Create category"}
                      </button>

                      {editingCategoryId && (
                        <button
                          type="button"
                          className="admin-secondary-button"
                          onClick={resetCategoryForm}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>Website categories</h2>
                      <p>{categories.length} categories available</p>
                    </div>
                  </div>

                  <div className="admin-category-list">
                    {categories.map((category) => (
                      <div className="admin-category-item" key={category.id}>
                        <div>
                          <strong>{category.name}</strong>
                          <span>/{category.slug}</span>
                        </div>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            onClick={() => startCategoryEdit(category)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-delete-button"
                            disabled={saving}
                            onClick={() => void deleteCategory(category)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}

                    {categories.length === 0 && (
                      <p>No categories have been created.</p>
                    )}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <footer className="admin-footer">
          GROUP 13 WEB · Administration
        </footer>
      </div>
    </main>
  );
}

export default AdminDashboardPage;