
import type { NewsArticle } from "../types/news";
import "./NewsCard.css";

interface NewsCardProps {
  article: NewsArticle;
}

function NewsCard({ article }: NewsCardProps) {
  return (
    <article className="news-card">
      <a
        href={`/article/${article.id}`}
        className="news-card-image-link"
        aria-label={`Read ${article.title}`}
      >
        <img
          src={article.image}
          alt={article.imageAlt}
          className="news-card-image"
          loading="lazy"
        />
      </a>

      <div className="news-card-content">
        <span className="news-card-category">
          {article.category}
        </span>

        <h3>
          <a href={`/article/${article.id}`}>
            {article.title}
          </a>
        </h3>

        <p className="news-card-excerpt">
          {article.excerpt}
        </p>

        <div className="news-card-meta">
          <span>{article.author}</span>
          <span>{article.publishedAt}</span>
        </div>

        <a
          href={`/article/${article.id}`}
          className="news-card-read-more"
        >
          Read More <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

export default NewsCard;
