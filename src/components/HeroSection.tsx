
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { newsArticles } from "../data/news";
import {
  getFeaturedArticles,
  type ArticleRecord,
} from "../services/articles";
import type { NewsArticle } from "../types/news";
import "./HeroSection.css";

interface HeroStory {
  id: string | number;
  slug?: string;
  category: string;
  title: string;
  summary: string;
  image: string;
  alt: string;
  author: string;
  date: string;
}

function HeroSection() {
  const [featuredStories, setFeaturedStories] = useState<HeroStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadFeaturedStories() {
      try {
        const articles = await getFeaturedArticles();

        if (!active) return;

        const databaseStories: HeroStory[] = articles.map(
          (article: ArticleRecord) => ({
            id: article.id,
            slug: article.slug,
            category: article.category,
            title: article.title,
            summary: article.excerpt,
            image: article.image,
            alt: article.imageAlt,
            author: article.author,
            date: article.publishedAt,
          })
        );

        setFeaturedStories(databaseStories);
      } catch (error) {
        console.error("Featured stories loading failed:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFeaturedStories();

    return () => {
      active = false;
    };
  }, []);

  // Existing sample stories remain available as a fallback.
  const fallbackStories: HeroStory[] = ["POLITICS", "BUSINESS", "TECHNOLOGY"]
    .map((category) =>
      newsArticles.find((article: NewsArticle) => article.category === category)
    )
    .filter((article): article is NewsArticle => Boolean(article))
    .map((article) => ({
      id: article.id,
      category: article.category,
      title: article.title,
      summary: article.excerpt,
      image: article.image,
      alt: article.imageAlt,
      author: article.author,
      date: article.publishedAt,
    }));

  // Use database stories first, then fill any empty spaces with samples.
  const stories = [
    ...featuredStories,
    ...fallbackStories.filter(
      (sample) =>
        !featuredStories.some(
          (featured) => featured.title === sample.title
        )
    ),
  ].slice(0, 3);

  const mainStory = stories[0];
  const sideStories = stories.slice(1);

  return (
    <section className="hero-section container">
      <div className="section-heading">
        <div>
          <span className="section-kicker">THE LATEST</span>
          <h2>Top Stories</h2>
        </div>
        <span className="section-heading-line" />
      </div>

      {loading && stories.length === 0 ? (
        <p>Loading top stories...</p>
      ) : mainStory ? (
        <div className="hero-grid">
          <article className="hero-main-story">
            <Link
              to={`/article/${mainStory.slug ?? mainStory.id}`}
              className="hero-image-link"
            >
              <img
                src={mainStory.image}
                alt={mainStory.alt}
                className="hero-main-image"
              />
            </Link>

            <div className="hero-main-content">
              <span className="story-category">
                {mainStory.category}
              </span>

              <h1>
                <Link to={`/article/${mainStory.slug ?? mainStory.id}`}>
                  {mainStory.title}
                </Link>
              </h1>

              <p className="hero-summary">{mainStory.summary}</p>

              <div className="story-meta">
                <span>{mainStory.author}</span>
                <span>{mainStory.date}</span>
              </div>

              <Link
                to={`/article/${mainStory.slug ?? mainStory.id}`}
                className="read-story-link"
              >
                Read Full Story <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>

          <div className="hero-side-stories">
            {sideStories.map((story) => (
              <article className="hero-side-story" key={story.id}>
                <Link
                  to={`/article/${story.slug ?? story.id}`}
                  className="hero-side-image-link"
                >
                  <img
                    src={story.image}
                    alt={story.alt}
                    className="hero-side-image"
                  />
                </Link>

                <div className="hero-side-content">
                  <span className="story-category">
                    {story.category}
                  </span>

                  <h3>
                    <Link to={`/article/${story.slug ?? story.id}`}>
                      {story.title}
                    </Link>
                  </h3>

                  <Link
                    to={`/article/${story.slug ?? story.id}`}
                    className="side-read-link"
                  >
                    Read story →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <p>No featured stories are available yet.</p>
      )}
    </section>
  );
}

export default HeroSection;
