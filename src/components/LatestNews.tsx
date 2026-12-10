
import { newsArticles } from "../data/news";
import NewsCard from "./NewsCard";
import "./LatestNews.css";

function LatestNews() {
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

      <div className="latest-news-grid">
        {newsArticles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}

export default LatestNews;
