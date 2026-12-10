
import { newsArticles } from "../data/news";
import "./TrendingNews.css";

function TrendingNews() {
  const trendingArticles = newsArticles.slice(0, 5);

  return (
    <section className="trending-section container">
      <div className="trending-heading">
        <span className="trending-icon">↗</span>
        <h2>Trending Now</h2>
      </div>

      <div className="trending-list">
        {trendingArticles.map((article, index) => (
          <a
            href={`/article/${article.id}`}
            className="trending-item"
            key={article.id}
          >
            <span className="trending-number">
              {String(index + 1).padStart(2, "0")}
            </span>

            <span className="trending-title">
              {article.title}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default TrendingNews;
