
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./Header.css";

const navigationItems = [
  { name: "Home", path: "/" },
  { name: "News", path: "/category/news" },
  { name: "Politics", path: "/category/politics" },
  { name: "Business", path: "/category/business" },
  { name: "Entertainment", path: "/category/entertainment" },
  { name: "Sports", path: "/category/sports" },
  { name: "Technology", path: "/category/technology" },
  { name: "Lifestyle", path: "/category/lifestyle" },
  { name: "Opinion", path: "/category/opinion" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <header className="site-header">
        <div className="container header-main">
          <Link
            to="/"
            className="brand"
            aria-label="GROUP 13 WEB homepage"
            onClick={closeMenu}
          >
            <span className="brand-name">
              GROUP <span>13</span>
            </span>

            <span className="brand-subtitle">WEB · KENYA</span>
          </Link>

          <div className="header-tagline">
            Your Voice. Your Stories. Your Kenya.
          </div>

          <form
            className="header-search"
            action="/search"
            method="get"
            role="search"
          >
            <input
              type="search"
              name="q"
              placeholder="Search news..."
              aria-label="Search news"
            />

            <button type="submit" aria-label="Search news">
              Search
            </button>
          </form>

          <button
            className="mobile-menu-button"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <div
          className={`navigation-wrap ${
            menuOpen ? "navigation-open" : ""
          }`}
        >
          <nav
            className="container main-navigation"
            id="main-navigation"
            aria-label="Main navigation"
          >
            {navigationItems.map((item) => (
              <NavLink
                to={item.path}
                key={item.name}
                end={item.name === "Home"}
                className={({ isActive }) =>
                  isActive ? "active" : ""
                }
                onClick={closeMenu}
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="newsroom-access-wrap">
            <div className="container newsroom-access">
              <span className="newsroom-access-label">
                NEWSROOM ACCESS
              </span>

              <Link
                to="/login"
                className="access-link journalist-access"
                onClick={closeMenu}
              >
                Journalist Login
              </Link>

              <Link
                to="/login"
                className="access-link admin-access"
                onClick={closeMenu}
              >
                Administrator Login
              </Link>

              <Link
                to="/register"
                className="access-link register-access"
                onClick={closeMenu}
              >
                Create an Account
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="breaking-bar" aria-label="Breaking news">
        <div className="container breaking-content">
          <span className="breaking-label">BREAKING NEWS</span>

          <p>
            Welcome to GROUP 13 WEB — bringing you the latest stories from
            Kenya and beyond.
          </p>
        </div>
      </section>
    </>
  );
}

export default Header;
