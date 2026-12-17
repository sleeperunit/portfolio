import React from "react";
import { useViewNavigate } from "../../hooks/useViewNavigate";
import { RadarGlyph, ArticleIcon, GridIndexIcon } from "../Icons";

interface BlueprintNotFoundProps {
  code: string;
  title: string;
  body: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

export const BlueprintNotFound: React.FC<BlueprintNotFoundProps> = ({
  code,
  title,
  body,
  primaryLabel = "Return home",
  primaryTo = "/",
  secondaryLabel = "Read docs",
  secondaryTo = "/docs",
}) => {
  const viewNavigate = useViewNavigate();

  return (
    <div className="bp-plate-inner">
      <div className="bp-plate-header">
        <span className="bp-kicker">{code}</span>
      </div>
      <div className="bp-plate-body">
        <div className="bp-proj-hero">
          <h1 className="bp-proj-title">{title}</h1>
          <p className="bp-proj-desc">{body}</p>
        </div>
        <div className="bp-proj-links">
          <button
            type="button"
            className="bp-proj-icon-link"
            aria-label={primaryLabel}
            onClick={() => viewNavigate(primaryTo)}
          >
            <RadarGlyph><GridIndexIcon size={19} /></RadarGlyph>
            <span className="bp-icon-tooltip" aria-hidden="true">
              {primaryLabel}
            </span>
          </button>
          <button
            type="button"
            className="bp-proj-icon-link"
            aria-label={secondaryLabel}
            onClick={() => viewNavigate(secondaryTo)}
          >
            <RadarGlyph><ArticleIcon size={20} /></RadarGlyph>
            <span className="bp-icon-tooltip" aria-hidden="true">
              {secondaryLabel}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
