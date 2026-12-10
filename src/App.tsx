
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { newsArticles } from "./data/news";
import { getPublishedArticles } from "./services/articles";
import type { NewsArticle } from "./types/news";

import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import LatestNews from "./components/LatestNews";
import TrendingNews from "./components/TrendingNews";
import CategorySection from "./components/CategorySection";
import PopularSidebar from "./components/PopularSidebar";
import SupabaseTest from "./components/SupabaseTest";
import ProtectedRoute from "./components/ProtectedRoute";

import ArticlePage from "./pages/ArticlePage";
import SearchPage from "./pages/SearchPage";
import RegisterPage from "./pages/RegisterPage";
import AuthCallback from "./pages/AuthCallback";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import UpdatePasswordPage from "./pages/UpdatePasswordPage";
import DashboardPage from "./pages/DashboardPage";
import JournalistArticlesPage from "./pages/JournalistArticlesPage";
import ArticleEditorPage from "./pages/ArticleEditorPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

import "./App.css";

function HomePage() {
  const [publishedArticles, setPublishedArticles] =
    useState<NewsArticle[]>(newsArticles);

  useEffect(() => {
    let active = true;

    async function loadHomepageArticles() {
      try {
        const articles = await getPublishedArticles();

        if (active && articles.length > 0) {
          setPublishedArticles(articles);
        }
      } catch (error) {
        console.error("Homepage category articles loading failed:", error);
      }
    }

    loadHomepageArticles();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Header />

      <main>
        <HeroSection />
        <TrendingNews />

        <div className="news-content-layout container">
          <div className="news-main-column">
            <LatestNews />
          </div>
          <PopularSidebar />
        </div>

        <CategorySection
          articles={publishedArticles}
          category="Business"
          title="Business News"
          description="Business developments, entrepreneurship and the economy."
        />

        <CategorySection
          articles={publishedArticles}
          category="Sports"
          title="Sports News"
          description="The latest in football, athletics and sporting events."
        />

        <CategorySection
          articles={publishedArticles}
          category="Technology"
          title="Technology News"
          description="Digital innovation, science and emerging technologies."
        />

        <CategorySection
          articles={publishedArticles}
          category="Politics"
          title="Politics"
          description="Leadership, governance and political developments across Kenya."
        />

        <CategorySection
          articles={publishedArticles}
          category="Entertainment"
          title="Entertainment"
          description="Music, film, culture and the creative industry."
        />

        <CategorySection
          articles={publishedArticles}
          category="Lifestyle"
          title="Lifestyle"
          description="Culture, wellbeing and everyday living."
        />

        <CategorySection
          articles={publishedArticles}
          category="Opinion"
          title="Opinion"
          description="Commentary, perspectives and informed public debate."
        />

        {/* Temporary Supabase connection test */}
        <SupabaseTest />
      </main>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public website routes */}
        <Route path="/" element={<HomePage />} />

        <Route
          path="/article/:id"
          element={
            <>
              <Header />
              <ArticlePage />
            </>
          }
        />

        <Route
          path="/search"
          element={
            <>
              <Header />
              <SearchPage />
            </>
          }
        />

        {/* Authentication routes */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/update-password" element={<UpdatePasswordPage />} />

        {/* Authenticated newsroom routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route
            path="/dashboard/articles"
            element={<JournalistArticlesPage />}
          />

          <Route
            path="/dashboard/articles/new"
            element={<ArticleEditorPage />}
          />

          <Route
            path="/dashboard/articles/:id/edit"
            element={<ArticleEditorPage />}
          />
        </Route>

        {/* Administrator-only routes */}
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route
            path="/dashboard/admin"
            element={<AdminDashboardPage />}
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
