
import { Link, useParams } from "react-router-dom";
import { newsArticles } from "../data/news";
import "./ArticlePage.css";

function ArticlePage() {
  const { id } = useParams();

  const article = newsArticles.find(
    (item) => item.id === Number(id)
  );

  if (!article) {
    return (
      <main className="article-not-found container">
        <h1>Article Not Found</h1>
        <p>The story you are looking for could not be found.</p>
        <Link to="/">Return to Homepage</Link>
      </main>
    );
  }

  const relatedArticles = newsArticles
    .filter(
      (item) =>
        item.category === article.category && item.id !== article.id
    )
    .slice(0, 3);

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

          <figure className="article-featured-image">
            <img src={article.image} alt={article.imageAlt} />
            <figcaption>{article.imageAlt}</figcaption>
          </figure>

          <div className="article-body">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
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
                    <img src={related.image} alt={related.imageAlt} />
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
