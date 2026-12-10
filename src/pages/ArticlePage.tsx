
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { newsArticles } from "../data/news";
import { getPublishedArticle, getPublishedArticles } from "../services/articles";
import type { NewsArticle } from "../types/news";
import "./ArticlePage.css";

function ArticlePage() {
  const { id } = useParams();

  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadArticle() {
      setLoading(true);
      setError("");
      setArticle(null);
      setRelatedArticles([]);

      if (!id) {
        setLoading(false);
        return;
      }

      // Keep the existing sample articles accessible by their numeric IDs.
      if (/^\d+$/.test(id)) {
        const sampleArticle = newsArticles.find(
          (item) => String(item.id) === id
        );

        if (active) {
          setArticle(sampleArticle ?? null);

          if (sampleArticle) {
            setRelatedArticles(
              newsArticles
                .filter(
                  (item) =>
                    item.category === sampleArticle.category &&
                    item.id !== sampleArticle.id
                )
                .slice(0, 3)
            );
          }

          setLoading(false);
        }

        return;
      }

      // Published Supabase articles can be opened using their UUID or slug.
      try {
        const [publishedArticle, allPublishedArticles] = await Promise.all([
          getPublishedArticle(id),
          getPublishedArticles(),
        ]);

        if (!active) return;

        setArticle(publishedArticle);

        if (publishedArticle) {
          setRelatedArticles(
            allPublishedArticles
              .filter(
                (item) =>
                  item.category === publishedArticle.category &&
                  item.id !== publishedArticle.id
              )
              .slice(0, 3)
          );
        }
      } catch (err) {
        console.error("Article page loading failed:", err);

        if (active) {
          setError(
            "We couldn't load this article. Please check your connection and try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadArticle();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="article-not-found container">
        <p>Loading article...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="article-not-found container">
        <h1>Unable to Load Article</h1>
        <p>{error}</p>
        <Link to="/">Return to Homepage</Link>
      </main>
    );
  }

  if (!article) {
    return (
      <main className="article-not-found container">
        <h1>Article Not Found</h1>
        <p>The story you are looking for could not be found.</p>
        <Link to="/">Return to Homepage</Link>
      </main>
    );
  }

  return (
    <main className="article-page container">
      <div className="article-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{article.category}</span>
      </div>

      <div className="article-layout">
        <article className="article-main">
          <header className="article-header">
            <span className="article-category">{article.category}</span>

            <h1>{article.title}</h1>

            <p className="article-excerpt">{article.excerpt}</p>

            <div className="article-meta">
              <span>By {article.author}</span>
              <span>{article.publishedAt}</span>
            </div>
          </header>

          {article.image && (
            <figure className="article-featured-image">
              <img src={article.image} alt={article.imageAlt} />
              <figcaption>{article.imageAlt}</figcaption>
            </figure>
          )}

          <div className="article-body">
            {article.content.length > 0 ? (
              article.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))
            ) : (
              <p>Article content is not available yet.</p>
            )}
          </div>

          <div className="article-footer">
            <Link to="/">← Back to Homepage</Link>
          </div>

          {relatedArticles.length > 0 && (
            <section className="related-articles">
              <h2>Related Stories</h2>

              <div className="related-articles-grid">
                {relatedArticles.map((related) => (
                  <Link
                    to={`/article/${related.id}`}
                    className="related-article-card"
                    key={related.id}
                  >
                    {related.image && (
                      <img src={related.image} alt={related.imageAlt} />
                    )}

                    <span>{related.category}</span>
                    <h3>{related.title}</h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    </main>
  );
}

export default ArticlePage;
