
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/Header";
import NewsCard from "../components/NewsCard";
import {
  getArticleCategories,
  getPublishedArticles,
} from "../services/articles";
import type { NewsArticle } from "../types/news";
import "./CategoryPage.css";

const descriptions: Record<string, string> = {
  news: "The latest stories, updates and developments from Kenya and around the world.",
  politics: "Leadership, governance, elections and political developments across Kenya.",
  business: "Business developments, entrepreneurship, markets and the economy.",
  entertainment: "Music, film, culture and the creative industry.",
  sports: "The latest in football, athletics and sporting events.",
  technology: "Digital innovation, science and emerging technologies.",
  lifestyle: "Culture, wellbeing and everyday living.",
  opinion: "Commentary, perspectives and informed public debate.",
};

function CategoryPage() {
  const { slug = "" } = useParams();

  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCategory() {
      setLoading(true);
      setError("");

      try {
        const [allArticles, categories] = await Promise.all([
          getPublishedArticles(),
          getArticleCategories(),
        ]);

        if (!active) return;

        if (slug.toLowerCase() === "news") {
          setCategoryName("Latest News");
          setDescription(descriptions.news);
          setArticles(allArticles);
        } else {
          const category = categories.find(
            (item) => item.slug.toLowerCase() === slug.toLowerCase()
          );

          const name = category?.name ?? slug
            .replace(/-/g, " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase());

          const filteredArticles = allArticles.filter((article) => {
            const articleCategory = article.category.trim().toLowerCase();
            return category
              ? articleCategory === category.name.trim().toLowerCase()
              : articleCategory.replace(/\s+/g, "-") === slug.toLowerCase();
          });

          setCategoryName(name);
          setDescription(
            category?.description ||
            descriptions[slug.toLowerCase()] ||
            `The latest ${name.toLowerCase()} stories and developments.`
          );
          setArticles(filteredArticles);
        }
      } catch (err) {
        console.error("Category page loading failed:", err);

        if (active) {
          setError("We couldn't load these stories. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategory();

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <>
      <Header />

      <main className="category-page container">
        <div className="category-page-heading">
          <span className="category-page-kicker">GROUP 13 WEB / NEWSROOM</span>

          <h1>{categoryName || "News"}</h1>

          <p>{description}</p>

          {!loading && !error && (
            <span className="category-article-count">
              {articles.length} {articles.length === 1 ? "STORY" : "STORIES"}
            </span>
          )}
        </div>

        {loading && (
          <div className="category-loading">
            Loading stories...
          </div>
        )}

        {error && (
          <div className="category-error">
            {error}
          </div>
        )}

        {!loading && !error && articles.length > 0 && (
          <div className="category-page-grid">
            {articles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="category-empty">
            <h2>No stories published yet</h2>
            <p>
              There are currently no published articles in this category.
              Please check back later.
            </p>
          </div>
        )}
      </main>
    </>
  );
}

export default CategoryPage;
