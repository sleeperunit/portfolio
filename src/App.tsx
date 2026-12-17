import React from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
} from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { PaperRoutes } from "./components/blueprint/PaperRoutes";

import { Home } from "./pages/Home";
import { ProjectPage } from "./pages/ProjectPage";
import { Docs } from "./pages/Docs";
import { NotFound } from "./pages/NotFound";


const AppContent: React.FC = () => (
  <PaperRoutes>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/projects/:id" element={<ProjectPage />} />
      <Route path="/docs" element={<Docs />} />
      <Route path="/docs/:projectId" element={<Docs />} />
      <Route path="/docs/:projectId/:pageId" element={<Docs />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </PaperRoutes>
);

function App() {
  return (
    <Router>
      <ThemeProvider>

        <AppContent />
      </ThemeProvider>
    </Router>
  );
}

export default App;
