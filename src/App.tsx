
import { Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import LatestNews from "./components/LatestNews";
import TrendingNews from "./components/TrendingNews";
import CategorySection from "./components/CategorySection";
import PopularSidebar from "./components/PopularSidebar";
import SupabaseTest from "./components/SupabaseTest";

import ArticlePage from "./pages/ArticlePage";
import SearchPage from "./pages/SearchPage";
import RegisterPage from "./pages/RegisterPage";
import AuthCallback from "./pages/AuthCallback";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import UpdatePasswordPage from "./pages/UpdatePasswordPage";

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

        <CategorySection
          category="Business"
          title="Business News"
          description="Business developments, entrepreneurship and the economy."
        />

        <CategorySection
          category="Sports"
          title="Sports News"
          description="The latest in football, athletics and sporting events."
        />

        <CategorySection
          category="Technology"
          title="Technology News"
          description="Digital innovation, science and emerging technologies."
        />

        <CategorySection
          category="Politics"
          title="Politics"
          description="Leadership, governance and political developments across Kenya."
        />

        <CategorySection
          category="Entertainment"
          title="Entertainment"
          description="Music, film, culture and the creative industry."
        />

        <CategorySection
          category="Lifestyle"
          title="Lifestyle"
          description="Culture, wellbeing and everyday living."
        />

        <CategorySection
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
    <Routes>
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

      <Route path="/register" element={<RegisterPage />} />
      <Route
  path="/auth/callback"
  element={<AuthCallback />}
/>
<Route path="/login" element={<LoginPage />} />
<Route path="/forgot-password" element={<ForgotPasswordPage />} />
<Route
  path="/update-password"
  element={<UpdatePasswordPage />}
/>
    </Routes>
  );
}

export default App;
