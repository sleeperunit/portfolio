import React, { useEffect, useMemo, useRef, useState } from "react";
import { PORTFOLIO } from "../data";
import { GUIDES } from "../docsData";
import { PROJECT_INDEX_PATH } from "./blueprint/guideMotion";
import { useTheme } from "../context/ThemeContext";
import { useViewNavigate } from "../hooks/useViewNavigate";
import { SearchIcon } from "./Icons";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  group: "Sections" | "Projects" | "Documentation" | "Actions";
  label: string;
  meta: string;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const viewNavigate = useViewNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      setQuery("");
      setSelectedIndex(0);
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    const sections: PaletteItem[] = [
      {
        id: "sec-home",
        group: "Sections",
        label: "Home Overview",
        meta: "/",
        run: () => viewNavigate("/"),
      },
      {
        id: "sec-projects",
        group: "Sections",
        label: "Selected Work",
        meta: PROJECT_INDEX_PATH,
        run: () => viewNavigate(PROJECT_INDEX_PATH),
      },
      {
        id: "sec-skills",
        group: "Sections",
        label: "Stack and Skills",
        meta: "/#stack",
        run: () => viewNavigate("/#stack"),
      },
      {
        id: "sec-experience",
        group: "Sections",
        label: "Experience Ledger",
        meta: "/#experience",
        run: () => viewNavigate("/#experience"),
      },
      {
        id: "sec-honors",
        group: "Sections",
        label: "Honors and Recognition",
        meta: "/#honors",
        run: () => viewNavigate("/#honors"),
      },
      {
        id: "sec-docs",
        group: "Sections",
        label: "Developer Documentation",
        meta: "/docs",
        run: () => viewNavigate("/docs"),
      },
    ];

    const projects: PaletteItem[] = PORTFOLIO.projects.map(project => ({
      id: `proj-${project.id}`,
      group: "Projects",
      label: project.name,
      meta: `${project.type.toUpperCase()} / ${project.tags[0]}`,
      run: () => viewNavigate(`/projects/${project.id}`),
    }));

    const docs: PaletteItem[] = [
      ...PORTFOLIO.projects
        .filter((project) => Boolean(project.docsUrl) && !project.docsPath)
        .map((project) => ({
          id: `doc-${project.id}-external`,
          group: "Documentation" as const,
          label: `${project.name}: Documentation`,
          meta: "EXTERNAL",
          run: () => window.open(project.docsUrl, "_blank", "noopener"),
        })),
      ...GUIDES.map(({ projectId, project, page, path }) => ({
        id: `doc-${projectId}-${page.id}`,
        group: "Documentation" as const,
        label: `${project.name}: ${page.title}`,
        meta: path,
        run: () => viewNavigate(path),
      })),
    ];

    const actions: PaletteItem[] = [
      {
        id: "act-email",
        group: "Actions",
        label: copiedEmail ? "Copied Email Address" : "Copy Email Address",
        meta: PORTFOLIO.contact.email,
        run: () => {
          navigator.clipboard?.writeText(PORTFOLIO.contact.email);
          setCopiedEmail(true);
          window.setTimeout(() => setCopiedEmail(false), 1800);
        },
      },
      {
        id: "act-theme",
        group: "Actions",
        label:
          theme === "paper" ? "Switch to Ink Theme" : "Switch to Paper Theme",
        meta: `CURRENT: ${theme.toUpperCase()}`,
        run: () => toggleTheme(),
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub (@sleeperunit)",
        meta: "EXTERNAL",
        run: () => window.open(PORTFOLIO.contact.github, "_blank", "noopener"),
      },
      {
        id: "act-x",
        group: "Actions",
        label: "Open X (@sleeperunit_)",
        meta: "EXTERNAL",
        run: () => window.open(PORTFOLIO.contact.x, "_blank", "noopener"),
      },
    ];

    return [...sections, ...projects, ...docs, ...actions];
  }, [copiedEmail, theme, toggleTheme, viewNavigate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items.filter(
        (item) =>
          item.group !== "Documentation" ||
          item.id.endsWith("-overview") ||
          item.id.endsWith("-external"),
      );
    }
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const order: PaletteItem["group"][] = [
      "Sections",
      "Projects",
      "Documentation",
      "Actions",
    ];
    return order
      .map((group) => ({
        group,
        entries: filtered.filter((item) => item.group === group),
      }))
      .filter((g) => g.entries.length > 0);
  }, [filtered]);

  const flatVisible = useMemo(
    () => grouped.flatMap((g) => g.entries),
    [grouped],
  );

  const safeIndex =
    flatVisible.length === 0
      ? 0
      : Math.min(selectedIndex, flatVisible.length - 1);

  const handleSelect = (item: PaletteItem) => {
    item.run();
    if (item.id !== "act-email" && item.id !== "act-theme") {
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flatVisible.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % flatVisible.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flatVisible.length > 0) {
        setSelectedIndex(
          (prev) => (prev - 1 + flatVisible.length) % flatVisible.length,
        );
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = flatVisible[safeIndex];
      if (target) handleSelect(target);
    }
  };

  let runningIndex = -1;

  return (
    <dialog
      ref={dialogRef}
      className="cmd-dialog"
      aria-label="Command palette"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="cmd-head">
        <SearchIcon size={16} />
        <input
          ref={inputRef}
          type="text"
          className="cmd-input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          placeholder="Jump to a project, guide, section, or action..."
          aria-label="Search navigation and actions"
        />
        <button type="button" className="ctrl-btn" onClick={onClose}>
          ESC
        </button>
      </div>

      <div className="cmd-results">
        {grouped.length === 0 ? (
          <div className="cmd-item">
            <span>No matching commands or pages</span>
          </div>
        ) : (
          grouped.map((section) => (
            <div key={section.group}>
              <div className="cmd-group-label">{section.group}</div>
              {section.entries.map((entry) => {
                runningIndex += 1;
                const isSelected = runningIndex === safeIndex;
                const idx = runningIndex;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    className={`cmd-item ${isSelected ? "is-selected" : ""}`}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleSelect(entry)}
                  >
                    <span>{entry.label}</span>
                    <span className="cmd-item-meta">{entry.meta}</span>
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="cmd-foot">
        <span>UP / DOWN NAVIGATE</span>
        <span>ENTER OPEN</span>
      </div>
    </dialog>
  );
};
