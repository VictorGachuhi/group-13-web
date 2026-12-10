
import { useEffect, useState } from "react";
import { newsArticles as sampleArticles } from "../data/news";
import {
  getPublishedArticles,
  type ArticleRecord,
} from "../services/articles";
import NewsCard from "./NewsCard";
import "./LatestNews.css";

function LatestNews() {
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadArticles() {
      try {
        const publishedArticles = await getPublishedArticles();

        if (active) {
          setArticles(publishedArticles);
        }
      } catch (error) {
        console.error("Latest news loading failed:", error);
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

  const displayedArticles =
    articles.length > 0 ? articles : sampleArticles;

  return (
    <section className="latest-news-section container" id="news">
      <div className="latest-news-heading">
        <div>
          <span className="section-kicker">STAY INFORMED</span>
          <h2>Latest News</h2>
          <p>Catch up on the latest stories and developments.</p>
        </div>

        <a href="#news" className="view-all-news">
          Explore News →
        </a>
      </div>

      {loading ? (
        <p>Loading latest stories...</p>
      ) : displayedArticles.length === 0 ? (
        <p>No published stories are available yet.</p>
      ) : (
        <div className="latest-news-grid">
          {displayedArticles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}

export default LatestNews;
