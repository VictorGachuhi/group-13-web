
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { newsArticles } from "../data/news";
import { getPublishedArticles } from "../services/articles";
import type { NewsArticle } from "../types/news";
import NewsCard from "../components/NewsCard";
import "./SearchPage.css";

function SearchPage() {
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("q")?.trim() || "";

  const [articles, setArticles] = useState<NewsArticle[]>(newsArticles);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      try {
        setError("");

        const publishedArticles = await getPublishedArticles();

        if (active && publishedArticles.length > 0) {
          setArticles(publishedArticles);
        } else if (active) {
          setArticles(newsArticles);
        }
      } catch (err) {
        console.error("Search articles loading failed:", err);

        if (active) {
          setArticles(newsArticles);
          setError(
            "Live stories could not be loaded. Showing available sample stories instead."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadArticles();

    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    if (!searchTerm) return [];

    const normalizedTerm = searchTerm.toLowerCase();

    return articles.filter((article) => {
      const searchableText = [
        article.title,
        article.category,
        article.excerpt,
        article.author,
        ...article.content,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedTerm);
    });
  }, [articles, searchTerm]);

  return (
    <main className="search-page container">
      <div className="search-page-heading">
        <Link to="/" className="search-home-link">
          ← Back to Home
        </Link>

        <h1>Search Results</h1>

        {searchTerm ? (
          <p>
            Showing results for: <strong>"{searchTerm}"</strong>
          </p>
        ) : (
          <p>Enter a keyword in the search box to find a story.</p>
        )}
      </div>

      {error && (
        <p role="status" className="search-error">
          {error}
        </p>
      )}

      {loading && searchTerm ? (
        <p>Searching published stories...</p>
      ) : searchTerm && results.length > 0 ? (
        <>
          <p className="search-results-count">
            {results.length} {results.length === 1 ? "story" : "stories"} found
          </p>

          <div className="search-results-grid">
            {results.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </>
      ) : searchTerm && !loading ? (
        <div className="search-empty-state">
          <h2>No stories found</h2>
          <p>
            We couldn't find any stories matching "{searchTerm}".
            Try another keyword.
          </p>
        </div>
      ) : null}
    </main>
  );
}

export default SearchPage;
