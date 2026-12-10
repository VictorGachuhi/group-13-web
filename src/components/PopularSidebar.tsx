import { useState, type FormEvent } from "react";
import { newsArticles } from "../data/news";
import "./PopularSidebar.css";

function PopularSidebar() {
  const popularArticles = newsArticles.slice(0, 4);

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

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
                  <a href={`/article/${article.id}`}>
                    {article.title}
                  </a>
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

        <span className="newsletter-note">

        </span>
      </section>
    </aside>
  );
}

export default PopularSidebar;