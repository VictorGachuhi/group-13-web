
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { newsArticles } from "../data/news";
import { getPublishedArticles } from "../services/articles";
import type { NewsArticle } from "../types/news";
import "./PopularSidebar.css";

function PopularSidebar() {
  const [popularArticles, setPopularArticles] = useState<NewsArticle[]>(
    newsArticles.slice(0, 4)
  );

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPopularArticles() {
      try {
        const publishedArticles = await getPublishedArticles();

        if (active && publishedArticles.length > 0) {
          setPopularArticles(publishedArticles.slice(0, 4));
        }
      } catch (error) {
        console.error("Popular articles loading failed:", error);
      }
    }

    loadPopularArticles();

    return () => {
      active = false;
    };
  }, []);

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (email.trim()) {
      setSubscribed(true);
    }
  }

  return (
    <aside className="popular-sidebar">
      <section className="popular-stories">
        <div className="sidebar-heading">
          <span className="section-kicker">READERS' PICKS</span>
          <h2>Popular Stories</h2>
        </div>

        <div className="popular-list">
          {popularArticles.map((article, index) => (
            <article className="popular-item" key={article.id}>
              <span className="popular-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="popular-item-content">
                <span className="popular-category">
                  {article.category}
                </span>

                <h3>
                  <Link to={`/article/${article.id}`}>
                    {article.title}
                  </Link>
                </h3>

                <span className="popular-date">
                  {article.publishedAt}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="newsletter-panel">
        <span className="newsletter-icon" aria-hidden="true">
          ✉
        </span>

        <h2>Stay Informed</h2>

        <p>
          Get the latest headlines and important stories delivered to your
          inbox.
        </p>

        {subscribed ? (
          <p className="newsletter-success" role="status">
            Thank you! Your email has been recorded for this demo.
          </p>
        ) : (
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <label htmlFor="newsletter-email">Email address</label>

            <input
              id="newsletter-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <button type="submit">Subscribe</button>
          </form>
        )}

        <span className="newsletter-note"></span>
      </section>
    </aside>
  );
}

export default PopularSidebar;
