import React from "react";
import { useParams } from "react-router-dom";
import { PORTFOLIO } from "../data";
import { SITE_URL, useDocumentMeta } from "../hooks/useDocumentMeta";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { BlueprintNotFound } from "../components/blueprint/BlueprintNotFound";
import { BlueprintPageShell } from "../components/blueprint/BlueprintPageShell";
import { ProjectPlateBody } from "../components/blueprint/BlueprintPlate";
import { PROJECT_INDEX_PATH } from "../components/blueprint/guideMotion";

export const ProjectPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const viewNavigate = useViewNavigate();

  const project = PORTFOLIO.projects.find(candidate => candidate.id === id);

  useDocumentMeta(
    project
      ? {
          title: `${project.name} | Precious Iheanyi (sleeperunit)`,
          description: project.desc,
          path: `/projects/${project.id}`,
          type: "article",
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": project.github ? "SoftwareSourceCode" : "SoftwareApplication",
              name: project.name,
              description: project.desc,
              url: `${SITE_URL}/projects/${project.id}`,
              ...(project.github ? { codeRepository: project.github } : {}),
              ...(project.url ? { sameAs: project.url } : {}),
              programmingLanguage: project.tags,
              author: {
                "@type": "Person",
                name: PORTFOLIO.name,
                alternateName: PORTFOLIO.handle,
                url: `${SITE_URL}/`,
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: `${SITE_URL}/`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: project.name,
                  item: `${SITE_URL}/projects/${project.id}`,
                },
              ],
            },
          ],
        }
      : {
          title: "Project Not Found | Precious Iheanyi (sleeperunit)",
          description: "The requested project entry could not be found.",
          path: id ? `/projects/${id}` : "/projects",
          robots: "noindex, nofollow",
        },
  );

  if (!project) {
    return (
      <BlueprintPageShell activeNav="projects">
        <BlueprintNotFound
          code="Project / Not found"
          title="Project archive entry does not exist."
          body="Inspect the main portfolio ledger or browse all project documentation."
          primaryLabel="Back to portfolio"
          primaryTo={PROJECT_INDEX_PATH}
        />
      </BlueprintPageShell>
    );
  }

  return (
    <BlueprintPageShell activeNav="projects" wide>
      <ProjectPlateBody
        project={project}
        backLabel="Back to work"
        onClose={() => viewNavigate(PROJECT_INDEX_PATH)}
        onSelectPlate={(next) =>
          viewNavigate(next ? `/projects/${next.id}` : PROJECT_INDEX_PATH)
        }
      />
    </BlueprintPageShell>
  );
};
