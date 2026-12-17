import type { ExperienceItem } from "../../data";
import { GitHubIcon, RadarGlyph } from "../Icons";
import { HoverCardRow } from "./HoverCardRow";
import { useHoverCardList } from "./useHoverCardList";

interface ExperienceHoverListProps {
  items: ExperienceItem[];
}

const CARD_TILTS = [1.6, -1.4, 1.5, -1.3, 1.4];

export function ExperienceHoverList({ items }: ExperienceHoverListProps) {
  const controls = useHoverCardList();
  return (
    <div ref={controls.listRef} className="bp-stack-list">
      {items.map((experience, index) => {
        const position = index === 0 ? "top" : index >= items.length - 2 ? "bottom" : "mid";
        return (
          <HoverCardRow
            key={experience.id}
            controls={controls}
            id={experience.id}
            title={<CompanyName experience={experience} />}
            label={`${experience.company} experience`}
            frameClass={`is-experience is-interactive is-pos-${position}`}
            tilt={CARD_TILTS[index % CARD_TILTS.length]}
          >
            <ExperienceDetails experience={experience} />
          </HoverCardRow>
        );
      })}
    </div>
  );
}

function CompanyName({ experience }: { experience: ExperienceItem }) {
  if (!experience.redacted) return experience.company;
  return (
    <span className="bp-redact-mark" aria-label={experience.company}>
      <span className="bp-redact-bar is-long" aria-hidden="true" />
      <span className="bp-redact-bar is-short" aria-hidden="true" />
    </span>
  );
}

function ExperienceDetails({ experience }: { experience: ExperienceItem }) {
  return (
    <>
      <div className="bp-exp-card-head">
        <span className="bp-exp-card-role">{experience.role}</span>
        <span className="bp-exp-card-period">{experience.period}</span>
      </div>
      <div className="bp-exp-card-meta">{experience.type} · {experience.location}</div>
      {Boolean(experience.cohorts?.length) && (
        <ul className="bp-exp-card-cohorts">
          {experience.cohorts?.map(cohort => (
            <li key={cohort.period} className="bp-exp-cohort-row">
              <span className="bp-exp-cohort-role">{cohort.title}</span>
              <span className="bp-exp-cohort-period">{cohort.period}</span>
            </li>
          ))}
        </ul>
      )}
      {experience.repoUrl && (
        <div className="bp-proj-card-actions">
          <a
            href={experience.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bp-proj-icon-link is-compact"
            aria-label={`${experience.company} GitHub repository`}
          >
            <RadarGlyph><GitHubIcon size={20} /></RadarGlyph>
            <span className="bp-icon-tooltip is-right" aria-hidden="true">GitHub</span>
          </a>
        </div>
      )}
    </>
  );
}
