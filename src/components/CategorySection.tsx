
import type { NewsArticle } from "../types/news";
import NewsCard from "./NewsCard";
import "./CategorySection.css";

interface CategorySectionProps {
  articles: NewsArticle[];
  category: string;
  title: string;
  description: string;
}

function CategorySection({
  articles,
  category,
  title,
  description,
}: CategorySectionProps) {
  const categoryArticles = articles.filter(
    (article) =>
      article.category.trim().toUpperCase() === category.trim().toUpperCase()
  );

  if (categoryArticles.length === 0) {
    return null;
  }

  return (
    <section
      className="category-section container"
      id={category.toLowerCase()}
    >
      <div className="category-heading">
        <div>
          <span className="section-kicker">{category}</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        <a href="#news" className="category-view-all">
          More Stories →
        </a>
      </div>

      <div className="category-grid">
        {categoryArticles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}

export default CategorySection;
