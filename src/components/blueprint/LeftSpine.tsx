import React from "react";
import { PORTFOLIO } from "../../data";
import { GitHubIcon, MailIcon, XIcon } from "../Icons";
import { IdentityBlock } from "./IdentityBlock";
import { RoleTypewriter } from "./RoleTypewriter";
import { SECTIONS, type SectionId } from "./types";

interface SectionNavProps {
  activeSection: SectionId;
  onNavigateSection: (section: SectionId) => void;
  className?: string;
}

export const SectionNav: React.FC<SectionNavProps> = ({
  activeSection,
  onNavigateSection,
  className = "bp-spine-nav",
}) => (
  <nav className={className} aria-label="Sections">
    <div className="bp-spine-nav-label">Sections</div>
    <ul className="bp-spine-toc-list">
      {SECTIONS.map((sec) => {
        const active = activeSection === sec.id;
        return (
          <li key={sec.id} className="bp-spine-toc-item">
            <button
              type="button"
              className={`bp-spine-toc-btn${active ? " is-active" : ""}`}
              aria-current={active ? "location" : undefined}
              onClick={() => onNavigateSection(sec.id)}
            >
              <span className="bp-spine-bullet" aria-hidden="true" />
              <span className="bp-spine-toc-label">{sec.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
);

interface LeftSpineProps {
  activeSection: SectionId;
  onNavigateSection: (section: SectionId) => void;
}

export const SocialLinks: React.FC = () => (
  <>
    <a
      href={PORTFOLIO.contact.github}
      target="_blank"
      rel="noopener noreferrer"
      className="bp-social-link"
      aria-label="GitHub"
      title="GitHub"
    >
      <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
      <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
      <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
      <span className="bp-social-glyph">
        <GitHubIcon size={20} />
      </span>
    </a>
    <a
      href={PORTFOLIO.contact.x}
      target="_blank"
      rel="noopener noreferrer"
      className="bp-social-link"
      aria-label="X"
      title="X"
    >
      <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
      <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
      <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
      <span className="bp-social-glyph">
        <XIcon size={18} />
      </span>
    </a>
    <a
      href={`mailto:${PORTFOLIO.contact.email}`}
      className="bp-social-link"
      aria-label="Email"
      title="Email"
    >
      <span className="bp-radar-ring bp-radar-1" aria-hidden="true" />
      <span className="bp-radar-ring bp-radar-2" aria-hidden="true" />
      <span className="bp-radar-ring bp-radar-3" aria-hidden="true" />
      <span className="bp-social-glyph">
        <MailIcon size={20} />
      </span>
    </a>
  </>
);

export const LeftSpine: React.FC<LeftSpineProps> = ({
  activeSection,
  onNavigateSection,
}) => {
  return (
    <aside className="bp-spine" aria-label="Identity and overview">
      <div className="bp-spine-top">
        <IdentityBlock />
        <RoleTypewriter text={PORTFOLIO.heroHeadline} />
        <p className="bp-spine-bio">{PORTFOLIO.heroSubcopy}</p>
      </div>

      <SectionNav
        className="bp-spine-nav"
        activeSection={activeSection}
        onNavigateSection={onNavigateSection}
      />

      <div className="bp-spine-footer">
        <SocialLinks />
      </div>
    </aside>
  );
};
