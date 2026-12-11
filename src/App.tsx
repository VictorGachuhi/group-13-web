
import { Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import LatestNews from "./components/LatestNews";
import TrendingNews from "./components/TrendingNews";
import PopularSidebar from "./components/PopularSidebar";
import ProtectedRoute from "./components/ProtectedRoute";

import ArticlePage from "./pages/ArticlePage";
import CategoryPage from "./pages/CategoryPage";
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
      </main>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public homepage */}
        <Route path="/" element={<HomePage />} />

        {/* Individual category pages */}
        <Route
          path="/category/:slug"
          element={<CategoryPage />}
        />

        {/* Individual articles */}
        <Route
          path="/article/:id"
          element={
            <>
              <Header />
              <ArticlePage />
            </>
          }
        />

        {/* Search */}
        <Route
          path="/search"
          element={
            <>
              <Header />
              <SearchPage />
            </>
          }
        />

        {/* Authentication */}
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/update-password" element={<UpdatePasswordPage />} />

        {/* Journalist dashboard */}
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

        {/* Administrator dashboard */}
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
