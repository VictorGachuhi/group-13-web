
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { newsArticles } from "../data/news";
import { getPublishedArticles } from "../services/articles";
import type { NewsArticle } from "../types/news";
import "./TrendingNews.css";

function TrendingNews() {
  const [trendingArticles, setTrendingArticles] = useState<NewsArticle[]>(
    newsArticles.slice(0, 5)
  );

  useEffect(() => {
    let active = true;

    async function loadTrendingArticles() {
      try {
        const publishedArticles = await getPublishedArticles();

        if (active && publishedArticles.length > 0) {
          setTrendingArticles(publishedArticles.slice(0, 5));
        }
      } catch (error) {
        console.error("Trending articles loading failed:", error);
      }
    }

    loadTrendingArticles();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="trending-section container">
      <div className="trending-heading">
        <span className="trending-icon">↗</span>
        <h2>Trending Now</h2>
      </div>

      <div className="trending-list">
        {trendingArticles.map((article, index) => (
          <Link
            to={`/article/${article.id}`}
            className="trending-item"
            key={article.id}
          >
            <span className="trending-number">
              {String(index + 1).padStart(2, "0")}
            </span>

            <span className="trending-title">{article.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default TrendingNews;
