import React from "react";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { BlueprintNotFound } from "../components/blueprint/BlueprintNotFound";
import { BlueprintPageShell } from "../components/blueprint/BlueprintPageShell";

export const NotFound: React.FC = () => {
  useDocumentMeta({
    title: "404: Page Not Found | Precious Iheanyi (sleeperunit)",
    description: "Requested page was not found on sleeperunit.cv.",
    path: "/404",
    robots: "noindex, nofollow",
  });

  return (
    <BlueprintPageShell>
      <BlueprintNotFound
        code="404 / Route not found"
        title="Nothing archived at this route."
        body="Return to the main portfolio index or open the project documentation hub."
      />
    </BlueprintPageShell>
  );
};
