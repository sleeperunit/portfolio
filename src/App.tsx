import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { ProjectPage } from "./pages/ProjectPage";
import { Docs } from "./pages/Docs";
import { NotFound } from "./pages/NotFound";

const ScrollHandler: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "auto", block: "start" });
        }
      });
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

const AppContent: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:id" element={<ProjectPage />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/docs/:projectId" element={<Docs />} />
        <Route path="/docs/:projectId/:pageId" element={<Docs />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <ScrollHandler />
        <AppContent />
      </ThemeProvider>
    </Router>
  );
}

export default App;
