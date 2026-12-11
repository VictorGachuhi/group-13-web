
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Header from "../components/Header";

import {
  getArticleCategories,
  getPublishedArticles,
} from "../services/articles";

import type { ArticleRecord } from "../services/articles";

import "./CategoryPage.css";

const descriptions: Record<string, string> = {
  news: "The latest stories, updates and developments from Kenya and around the world.",
  politics: "Leadership, governance, elections and political developments across Kenya.",
  business: "Business developments, entrepreneurship, markets and the economy.",
  entertainment: "Music, film, culture and the creative industry.",
  sports: "The latest in football, athletics and sporting events.",
  technology: "Digital innovation, science and emerging technologies.",
  lifestyle: "Culture, wellbeing and everyday living.",
  opinion: "Commentary, perspectives and informed public debate.",
};

function StoryMeta({ article }: { article: ArticleRecord }) {
  return (
    <div className="category-story-meta">
      <span>{article.author}</span>

      {article.publishedAt && (
        <>
          <span className="category-meta-divider">•</span>
          <span>{article.publishedAt}</span>
        </>
      )}
    </div>
  );
}

function CategoryPage() {
  const { slug = "" } = useParams();

  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCategory() {
      setLoading(true);
      setError("");

      try {
        const [allArticles, categories] = await Promise.all([
          getPublishedArticles(),
          getArticleCategories(),
        ]);

        if (!active) return;

        if (slug.toLowerCase() === "news") {
          setCategoryName("Latest News");
          setDescription(descriptions.news);
          setArticles(allArticles);
        } else {
          const category = categories.find(
            (item) =>
              item.slug.toLowerCase() === slug.toLowerCase()
          );

          const name =
            category?.name ??
            slug
              .replace(/-/g, " ")
              .replace(/\b\w/g, (letter) => letter.toUpperCase());

          const filteredArticles = allArticles.filter(
            (article) =>
              article.category.trim().toLowerCase() ===
              name.trim().toLowerCase()
          );

          setCategoryName(name);

          setDescription(
            category?.description ||
              descriptions[slug.toLowerCase()] ||
              `The latest ${name.toLowerCase()} stories and developments.`
          );

          setArticles(filteredArticles);
        }
      } catch (err) {
        console.error("Category page loading failed:", err);

        if (active) {
          setError("We couldn't load these stories. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      active = false;
    };
  }, [slug]);

  const leadArticle =
    articles.find((article) => article.isFeatured) ??
    articles[0] ??
    null;

  const supportingArticles = articles
    .filter((article) => article.id !== leadArticle?.id)
    .slice(0, 2);

  const supportingIds = new Set(
    supportingArticles.map((article) => article.id)
  );

  const latestArticles = articles.filter(
    (article) =>
      article.id !== leadArticle?.id &&
      !supportingIds.has(article.id)
  );

  return (
    <>
      {/* Main website navigation */}
      <Header />

      <main className="category-page">
        <div className="container">
          <header className="category-masthead">
            <div className="category-masthead-top">
              <Link
                to="/"
                className="category-home-link"
                aria-label="Return to GROUP 13 WEB homepage"
              >
                GROUP 13 WEB
              </Link>

              <span>YOUR NEWSROOM</span>
            </div>

            <p className="category-kicker">
              NEWS / {categoryName.toUpperCase()}
            </p>

            <h1>{categoryName}</h1>

            <p className="category-description">
              {description}
            </p>

            {!loading && !error && (
              <div className="category-story-count">
                {articles.length}{" "}
                {articles.length === 1 ? "STORY" : "STORIES"}
              </div>
            )}
          </header>

          {loading && (
            <div className="category-state">
              Loading stories...
            </div>
          )}

          {error && (
            <div className="category-state category-error">
              {error}
            </div>
          )}

          {!loading && !error && articles.length === 0 && (
            <div className="category-state">
              <h2>No stories published yet</h2>

              <p>
                There are currently no published articles in this
                category. Please check back later.
              </p>

              <Link to="/" className="category-read-link">
                Return to Homepage →
              </Link>
            </div>
          )}

          {!loading && !error && leadArticle && (
            <>
              <section className="category-lead-section">
                <div className="category-section-heading">
                  <h2>TOP STORY</h2>
                  <span>EDITOR'S PICK</span>
                </div>

                <div className="category-lead-layout">
                  <article className="category-lead-story">
                    <Link
                      to={`/article/${leadArticle.id}`}
                      className="category-lead-image"
                    >
                      {leadArticle.image ? (
                        <img
                          src={leadArticle.image}
                          alt={leadArticle.imageAlt}
                        />
                      ) : (
                        <div className="category-image-placeholder">
                          GROUP 13 WEB
                        </div>
                      )}
                    </Link>

                    <div className="category-lead-content">
                      <span className="category-story-label">
                        {leadArticle.category}
                      </span>

                      <h2>
                        <Link to={`/article/${leadArticle.id}`}>
                          {leadArticle.title}
                        </Link>
                      </h2>

                      <p>{leadArticle.excerpt}</p>

                      <StoryMeta article={leadArticle} />

                      <Link
                        to={`/article/${leadArticle.id}`}
                        className="category-read-link"
                      >
                        Read Full Story →
                      </Link>
                    </div>
                  </article>

                  <aside className="category-supporting">
                    <h3>MORE TOP STORIES</h3>

                    {supportingArticles.length > 0 ? (
                      supportingArticles.map((article, index) => (
                        <article
                          className="category-supporting-story"
                          key={article.id}
                        >
                          <span className="category-supporting-number">
                            0{index + 1}
                          </span>

                          <div>
                            <span className="category-story-label">
                              {article.category}
                            </span>

                            <h4>
                              <Link to={`/article/${article.id}`}>
                                {article.title}
                              </Link>
                            </h4>

                            <StoryMeta article={article} />
                          </div>
                        </article>
                      ))
                    ) : (
                      <p className="category-supporting-empty">
                        More stories will appear here as they are published.
                      </p>
                    )}
                  </aside>
                </div>
              </section>

              {latestArticles.length > 0 && (
                <section className="category-latest-section">
                  <div className="category-section-heading">
                    <h2>Latest Stories</h2>
                    <span>{categoryName.toUpperCase()}</span>
                  </div>

                  <div className="category-latest-grid">
                    {latestArticles.map((article) => (
                      <article
                        className="category-latest-card"
                        key={article.id}
                      >
                        <Link
                          to={`/article/${article.id}`}
                          className="category-latest-image"
                        >
                          {article.image ? (
                            <img
                              src={article.image}
                              alt={article.imageAlt}
                              loading="lazy"
                            />
                          ) : (
                            <div className="category-image-placeholder">
                              GROUP 13 WEB
                            </div>
                          )}
                        </Link>

                        <div className="category-latest-content">
                          <span className="category-story-label">
                            {article.category}
                          </span>

                          <h3>
                            <Link to={`/article/${article.id}`}>
                              {article.title}
                            </Link>
                          </h3>

                          <p>{article.excerpt}</p>

                          <StoryMeta article={article} />

                          <Link
                            to={`/article/${article.id}`}
                            className="category-card-link"
                          >
                            Read More →
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default CategoryPage;
