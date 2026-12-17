import type { HonorItem } from "../../data";
import { ArticleIcon, RadarGlyph, XIcon } from "../Icons";
import { HoverCardRow } from "./HoverCardRow";
import { useHoverCardList } from "./useHoverCardList";

interface HonorsHoverListProps {
  items: HonorItem[];
}

const CARD_TILTS = [1.4, -1.3, 1.5];

export function HonorsHoverList({ items }: HonorsHoverListProps) {
  const controls = useHoverCardList();
  return (
    <div ref={controls.listRef} className="bp-stack-list">
      {items.map((honor, index) => (
        <HoverCardRow
          key={honor.id}
          controls={controls}
          id={honor.id}
          title={honor.title}
          label={honor.title}
          frameClass="is-honor is-interactive is-pos-bottom"
          cardClass="bp-honor-card-inner"
          tilt={CARD_TILTS[index % CARD_TILTS.length]}
        >
          <HonorDetails honor={honor} />
        </HoverCardRow>
      ))}
    </div>
  );
}

function HonorDetails({ honor }: { honor: HonorItem }) {
  return (
    <>
      <div className="bp-honor-head">
        <h3 className="bp-honor-title">{honor.title}</h3>
        <span className="bp-honor-award">{honor.award}</span>
      </div>
      <dl className="bp-honor-meta-grid">
        <div className="bp-honor-meta-item">
          <dt className="bp-honor-meta-label">Track</dt>
          <dd className="bp-honor-meta-value">{honor.track}</dd>
        </div>
        <div className="bp-honor-meta-item">
          <dt className="bp-honor-meta-label">Project</dt>
          <dd className="bp-honor-meta-value">{honor.project}</dd>
        </div>
        <div className="bp-honor-meta-item">
          <dt className="bp-honor-meta-label">Year</dt>
          <dd className="bp-honor-meta-value is-accent">{honor.year}</dd>
        </div>
      </dl>
      <p className="bp-honor-summary">{honor.summary}</p>
      <div className="bp-honor-tags-group">
        <div className="bp-honor-tags-label">Technologies & Focus</div>
        <ul className="bp-honor-tags" aria-label="Technologies & Focus">
          {honor.tags.map(tag => <li key={tag} className="bp-honor-tag">{tag}</li>)}
        </ul>
      </div>
      <div className="bp-honor-actions">
        <a href={honor.announcementUrl} target="_blank" rel="noopener noreferrer"
          className="bp-proj-icon-link is-compact" aria-label="Announcement (X)">
          <RadarGlyph><XIcon size={17} /></RadarGlyph>
          <span className="bp-icon-tooltip" aria-hidden="true">Announcement (X)</span>
        </a>
        <a href={honor.chronicleUrl} target="_blank" rel="noopener noreferrer"
          className="bp-proj-icon-link is-compact" aria-label="Superteam Chronicle">
          <RadarGlyph><ArticleIcon size={18} /></RadarGlyph>
          <span className="bp-icon-tooltip" aria-hidden="true">Superteam Chronicle</span>
        </a>
      </div>
    </>
  );
}
