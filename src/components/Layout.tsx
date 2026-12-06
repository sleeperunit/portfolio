import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { PORTFOLIO } from "../data";
import { useTheme } from "../context/ThemeContext";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { CommandPalette } from "./CommandPalette";
import { ArrowUpRightIcon, CloseIcon, MenuIcon, SearchIcon } from "./Icons";

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: "Work", to: "/#projects", hash: "#projects" },
  { label: "Skills", to: "/#skills", hash: "#skills" },
  { label: "Experience", to: "/#experience", hash: "#experience" },
  { label: "Honors", to: "/#honors", hash: "#honors" },
  { label: "Docs", to: "/docs", hash: "" },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { theme, toggleTheme } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const viewNavigate = useViewNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const isNavActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.to === "/docs") {
      return location.pathname.startsWith("/docs");
    }
    return location.pathname === "/" && location.hash === item.hash;
  };

  return (
    <div className="site-shell">
      <div className="scroll-progress-bar" aria-hidden="true" />

      <header className="site-header">
        <div className="container header-inner">
          <a
            href="/"
            className="brand-mark"
            onClick={(e) => {
              e.preventDefault();
              viewNavigate("/");
            }}
          >
            <span className="brand-dot" aria-hidden="true" />
            <span>SLEEPERUNIT</span>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.to}
                className={`nav-link ${isNavActive(item) ? "is-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  viewNavigate(item.to);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-controls">
            <button
              type="button"
              className="ctrl-btn is-accent-hover"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
            >
              <SearchIcon size={13} />
              <span>Cmd+K</span>
            </button>

            <button
              type="button"
              className="ctrl-btn"
              onClick={toggleTheme}
              aria-label="Toggle color theme between Paper and Ink"
            >
              <span>{theme === "paper" ? "Paper" : "Ink"}</span>
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer" role="region" aria-label="Mobile menu">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.to}
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                viewNavigate(item.to);
              }}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setPaletteOpen(true);
            }}
          >
            Command Palette (Cmd+K)
          </button>
        </div>
      )}

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <div className="footer-identity">
              {PORTFOLIO.name} / {PORTFOLIO.handle}
            </div>
            <p className="footer-note">
              {PORTFOLIO.domain} (formerly {PORTFOLIO.formerHandle}). Systems in
              Rust and Python.
            </p>
          </div>

          <div className="footer-links">
            <a
              href={PORTFOLIO.contact.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <ArrowUpRightIcon size={12} />
            </a>
            <a
              href={PORTFOLIO.contact.x}
              target="_blank"
              rel="noopener noreferrer"
            >
              X <ArrowUpRightIcon size={12} />
            </a>
            <a href={`mailto:${PORTFOLIO.contact.email}`}>
              Email <ArrowUpRightIcon size={12} />
            </a>
          </div>
        </div>
      </footer>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  );
};
