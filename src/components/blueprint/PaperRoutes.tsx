import React from "react";
import { useLocation } from "react-router-dom";
import { findGuide, GUIDES } from "../../docsData";
import { isGuidePath, routeTurn, type SheetRoute } from "./guideMotion";
import { captureSheet, playTurn, type SheetSnapshot } from "./routePaper";

interface RouteProps extends SheetRoute {
  children: React.ReactNode;
}

// React replaces the Markdown and can unmount the entire workspace in one commit.
// This lifecycle sees the outgoing print and its scroll position before either changes.
class SheetBoundary extends React.Component<RouteProps, unknown, SheetSnapshot | null> {
  private turn: AbortController | null = null;

  getSnapshotBeforeUpdate(previous: RouteProps) {
    const motion = routeTurn(previous, this.props);
    return motion ? captureSheet(motion) : null;
  }

  componentDidUpdate(previous: RouteProps, _state: unknown, snapshot?: SheetSnapshot | null) {
    if (!snapshot && previous.position === this.props.position && previous.hash === this.props.hash) return;
    this.turn?.abort();
    this.turn = snapshot ? playTurn(snapshot) : null;
  }

  componentWillUnmount() {
    this.turn?.abort();
  }

  scrollToFragment(hash: string) {
    // A transformed heading has the wrong scroll offset. Wait for the paper to settle,
    // including when the reader interrupts the turn or enables reduced motion.
    const signal = this.props.position !== null ? this.turn?.signal : undefined;
    let frame = 0;
    const scroll = () => {
      frame = requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
      });
    };
    if (signal && !signal.aborted) signal.addEventListener("abort", scroll, { once: true });
    else scroll();
    return () => {
      signal?.removeEventListener("abort", scroll);
      cancelAnimationFrame(frame);
    };
  }

  render() {
    return this.props.children;
  }
}

export function PaperRoutes({ children }: React.PropsWithChildren) {
  const { pathname, hash } = useLocation();
  const boundary = React.useRef<SheetBoundary>(null);
  const [, , projectId, pageId] = pathname.split("/");
  const position = isGuidePath(pathname) ? GUIDES.indexOf(findGuide(projectId, pageId)) : null;

  React.useEffect(() => {
    if (hash) return boundary.current?.scrollToFragment(hash);
    // Guides align the new sheet with the mobile toolbar before the first animation frame.
    if (!isGuidePath(pathname)) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <SheetBoundary ref={boundary} pathname={pathname} position={position} hash={hash}>
      {children}
    </SheetBoundary>
  );
}
