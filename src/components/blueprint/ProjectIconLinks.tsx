import React from "react";
import type { Project } from "../../data";
import { CratesIcon, GitHubIcon, GlobeIcon, PyPIIcon } from "../Icons";

interface ProjectIconLinksProps {
  project: Project;
}

interface IconLinkItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

export const ProjectIconLinks: React.FC<ProjectIconLinksProps> = ({
  project,
}) => {
  const items: IconLinkItem[] = [];

  if (project.url) {
    items.push({
      id: "demo",
      label: "Live Demo",
      href: project.url,
      icon: <GlobeIcon size={21} />,
    });
  }

  if (project.github) {
    items.push({
      id: "github",
      label: "GitHub",
      href: project.github,
      icon: <GitHubIcon size={21} />,
    });
  }

  if (project.crates) {
    items.push({
      id: "crates",
      label: "Crates.io",
      href: project.crates,
      icon: <CratesIcon size={21} />,
    });
  }

  if (project.pypi) {
    items.push({
      id: "pypi",
      label: "PyPI",
      href: project.pypi,
      icon: <PyPIIcon size={21} />,
    });
  }

  return (
    <div className="bp-proj-links">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="bp-proj-icon-link"
          aria-label={item.label}
        >
          <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
          <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
          <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
          <span className="bp-social-glyph">{item.icon}</span>
          <span className="bp-icon-tooltip" aria-hidden="true">
            {item.label}
          </span>
        </a>
      ))}
    </div>
  );
};
