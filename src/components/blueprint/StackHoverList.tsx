import type { SkillGroup } from "../../data";
import { HoverCardRow } from "./HoverCardRow";
import { TechIcon } from "./TechIcon";
import { useHoverCardList } from "./useHoverCardList";

interface StackHoverListProps {
  groups: SkillGroup[];
}

const CARD_TILTS = [1.6, -1.4, 1.5];
const CARD_POSITIONS = ["top", "mid", "bottom"] as const;
const SINGLE_COLUMN_LIMIT = 4;

export function StackHoverList({ groups }: StackHoverListProps) {
  const controls = useHoverCardList();
  return (
    <div ref={controls.listRef} className="bp-stack-list">
      {groups.map((group, index) => {
        const twoColumns = group.items.length > SINGLE_COLUMN_LIMIT;
        const position = CARD_POSITIONS[index % CARD_POSITIONS.length];
        return (
          <HoverCardRow
            key={group.id}
            controls={controls}
            id={group.id}
            title={group.title}
            label={`${group.title} technologies`}
            frameClass={`is-pos-${position} ${twoColumns ? "is-wide" : "is-compact"}`}
            tilt={CARD_TILTS[index % CARD_TILTS.length]}
          >
            <ul className={`bp-stack-card-grid ${twoColumns ? "is-two-col" : "is-one-col"}`}>
              {group.items.map(technology => (
                <li key={technology} className="bp-stack-card-item">
                  <span className="bp-stack-card-icon" aria-hidden="true">
                    <TechIcon name={technology} size={16} />
                  </span>
                  <span className="bp-stack-card-name">{technology}</span>
                </li>
              ))}
            </ul>
          </HoverCardRow>
        );
      })}
    </div>
  );
}
