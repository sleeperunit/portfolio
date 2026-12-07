import React from "react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { Button } from "../components/Button";
import { ArrowLeftIcon, ArrowRightIcon } from "../components/Icons";

export const NotFound: React.FC = () => {
  const viewNavigate = useViewNavigate();

  useDocumentMeta({
    title: "404: Page Not Found | Precious Iheanyi (sleeperunit)",
    description: "Requested page was not found on sleeperunit.cv.",
    path: "/404",
    robots: "noindex, nofollow",
  });

  return (
    <div className="container notfound-wrap">
      <div className="notfound-code">404 / ROUTE NOT FOUND</div>
      <h1 id="page-main-heading" tabIndex={-1} className="notfound-title">
        Nothing archived at this route.
      </h1>
      <p className="section-sub" style={{ marginBottom: "2rem" }}>
        Return to the main portfolio index or open the project documentation
        hub.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
        <Button variant="primary" onClick={() => viewNavigate("/")}>
          <ArrowLeftIcon /> Return Home
        </Button>
        <Button variant="secondary" onClick={() => viewNavigate("/docs")}>
          Read Docs <ArrowRightIcon />
        </Button>
      </div>
    </div>
  );
};
