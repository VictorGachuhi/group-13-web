
import { Link } from "react-router-dom";
import type { NewsArticle } from "../types/news";
import "./NewsCard.css";

interface NewsCardProps {
  article: NewsArticle;
}

function NewsCard({ article }: NewsCardProps) {
  const articleUrl = `/article/${article.id}`;

  return (
    <article className="news-card">
      <Link
        to={articleUrl}
        className="news-card-image-link"
        aria-label={`Read ${article.title}`}
      >
        <img
          src={article.image}
          alt={article.imageAlt}
          className="news-card-image"
          loading="lazy"
        />
      </Link>

      <div className="news-card-content">
        <span className="news-card-category">
          {article.category}
        </span>

        <h3>
          <Link to={articleUrl}>
            {article.title}
          </Link>
        </h3>

        <p className="news-card-excerpt">
          {article.excerpt}
        </p>

        <div className="news-card-meta">
          <span>{article.author}</span>
          <span>{article.publishedAt}</span>
        </div>

        <Link
          to={articleUrl}
          className="news-card-read-more"
        >
          Read More <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export default NewsCard;
