import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { PORTFOLIO } from "../../data";
import { useViewNavigate } from "../../hooks/useViewNavigate";
import { CommandPalette } from "../CommandPalette";
import { RadarGlyph, CloseIcon, MenuIcon, SearchIcon } from "../Icons";
import { SheetKeywayStrip } from "./BlueprintPlate";
import { IdentityBlock } from "./IdentityBlock";
import { LadybugWalker } from "./LadybugWalker";
import { SocialLinks } from "./LeftSpine";
import { RoleTypewriter } from "./RoleTypewriter";
import { SpiralBindingScrollbar } from "./SpiralBindingScrollbar";
import { SECTIONS, type SectionId } from "./types";

type PageNavId = SectionId | "docs";

interface PageNavItem {
  id: PageNavId;
  label: string;
  to: string;
}

const PAGE_NAV_ITEMS: ReadonlyArray<PageNavItem> = [
  ...SECTIONS.map((sec) => ({
    id: sec.id,
    label: sec.label,
    to: `/#${sec.id}`,
  })),
  { id: "docs", label: "Docs", to: "/docs" },
];

interface PageNavProps {
  className: string;
  activeNav: PageNavId | null;
  onNavigate: (to: string) => void;
}

const PageNav: React.FC<PageNavProps> = ({
  className,
  activeNav,
  onNavigate,
}) => (
  <nav className={className} aria-label="Site sections">
    <div className="bp-spine-nav-label">Sections</div>
    <ul className="bp-spine-toc-list">
      {PAGE_NAV_ITEMS.map((section) => {
        if (activeNav === "docs" && section.id === "docs") return null;
        const active = activeNav === section.id;
        return (
          <li key={section.id} className="bp-spine-toc-item">
            <a
              href={section.to}
              className={`bp-spine-toc-btn${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onNavigate(section.to);
              }}
            >
              <span className="bp-spine-bullet" aria-hidden="true" />
              <span className="bp-spine-toc-label">{section.label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  </nav>
);

interface GuideMenuProps {
  children: React.ReactNode;
  search: React.ReactNode;
}

function GuideMenu({ children, search }: GuideMenuProps) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = React.useId();
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const fitPanel = () => {
      const toolbar = menu.current;
      if (!toolbar) return;
      toolbar.style.setProperty("--guide-panel-top", `${toolbar.getBoundingClientRect().bottom}px`);
    };
    fitPanel();
    document.addEventListener("pointerdown", dismiss);
    window.addEventListener("scroll", fitPanel, { passive: true });
    window.addEventListener("resize", fitPanel);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("scroll", fitPanel);
      window.removeEventListener("resize", fitPanel);
    };
  }, [open]);

  return (
    <div
      ref={menu}
      className="bp-guide-menu"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        trigger.current?.focus();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="bp-guide-toolbar">
        <div className="bp-spine-nav-label">Guide index</div>
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          className="bp-guide-toggle"
          onClick={() => setOpen(visible => !visible)}
        >
          {open ? <CloseIcon /> : <MenuIcon />} Guide index
        </button>
        {search}
      </div>
      <div
        id={menuId}
        className={`bp-guide-panel${open ? " is-open" : ""}`}
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface BlueprintPageShellProps {
  children: React.ReactNode;
  guideIndex?: React.ReactNode;
  activeNav?: PageNavId | null;
  wide?: boolean;
}

interface PageSpineProps {
  activeNav: PageNavId | null;
  guideIndex?: React.ReactNode;
  search: React.ReactNode;
}

function PageSpine({ activeNav, guideIndex, search }: PageSpineProps) {
  const viewNavigate = useViewNavigate();
  const { pathname } = useLocation();
  return (
    <>
      <aside className="bp-spine" aria-label="Identity and navigation">
        <div className="bp-spine-top">
          <IdentityBlock primary={false} />
          <RoleTypewriter text={PORTFOLIO.heroHeadline} />
          <p className="bp-spine-bio">{PORTFOLIO.heroSubcopy}</p>
        </div>
        {guideIndex ? (
          <GuideMenu search={search} key={pathname}>
            {guideIndex}
            <PageNav className="bp-guide-sections" activeNav={activeNav} onNavigate={viewNavigate} />
          </GuideMenu>
        ) : (
          <PageNav className="bp-spine-nav" activeNav={activeNav} onNavigate={viewNavigate} />
        )}
        <div className="bp-spine-footer">
          <SocialLinks />
          {!guideIndex && search}
        </div>
      </aside>
      {!guideIndex && (
        <PageNav className="bp-mobile-nav" activeNav={activeNav} onNavigate={viewNavigate} />
      )}
    </>
  );
}

export const BlueprintPageShell: React.FC<BlueprintPageShellProps> = ({
  children,
  activeNav = null,
  guideIndex,
  wide = false,
}) => {
  const location = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  const paletteButton = (
    <button
      type="button"
      className="bp-social-link"
      aria-label="Open command palette (Cmd+K)"
      title="Search (Cmd+K)"
      onClick={() => setPaletteOpen(true)}
    >
      <RadarGlyph><SearchIcon size={19} /></RadarGlyph>
    </button>
  );

  return (
    <main className={`bp-shell${guideIndex ? " is-docs" : ""}`}>
      <PageSpine activeNav={activeNav} guideIndex={guideIndex} search={paletteButton} />

      <SpiralBindingScrollbar scrollRef={scrollRef} />

      <div className="bp-workspace">
        <div className="bp-index-scroll" id="bp-workspace-scroll" ref={scrollRef}>
          <div className="bp-page-sheet">
            <SheetKeywayStrip />
            {!guideIndex && <div id="page-main-heading" tabIndex={-1} className="bp-page-focus" />}
            <div className={`bp-page-inner${wide ? " is-wide" : ""}`}>
              {children}
            </div>
          </div>
        </div>
      </div>

      <footer className="bp-mobile-footer" aria-label="Social links">
        <SocialLinks />
        {!guideIndex && paletteButton}
      </footer>

      {guideIndex && <LadybugWalker scrollRef={scrollRef} />}

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </main>
  );
};
