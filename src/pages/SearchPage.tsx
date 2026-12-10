
import { useSearchParams, Link } from "react-router-dom";
import { newsArticles } from "../data/news";
import NewsCard from "../components/NewsCard";
import "./SearchPage.css";

function SearchPage() {
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("q")?.trim() || "";

  const results = newsArticles.filter((article) => {
    const searchableText = [
      article.title,
      article.category,
      article.excerpt,
      article.author,
      ...article.content,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(searchTerm.toLowerCase());
  });

  return (
    <main className="search-page container">
      <div className="search-page-heading">
        <Link to="/" className="search-home-link">
          ← Back to Homepage
        </Link>

        <span className="section-kicker">GROUP 13 WEB</span>

        <h1>Search Results</h1>

        {searchTerm ? (
          <p>
            Results for: <strong>"{searchTerm}"</strong>
          </p>
        ) : (
          <p>Enter a keyword in the search box to find a story.</p>
        )}
      </div>

      {searchTerm && results.length > 0 ? (
        <>
          <p className="search-results-count">
            {results.length} {results.length === 1 ? "story" : "stories"} found
          </p>

          <div className="search-results-grid">
            {results.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </>
      ) : searchTerm ? (
        <div className="search-empty-state">
          <h2>No stories found</h2>
          <p>
            We couldn't find any stories matching "{searchTerm}".
            Try another keyword.
          </p>
        </div>
      ) : null}
    </main>
  );
}

export default SearchPage;
