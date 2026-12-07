import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface RoleTypewriterProps {
  text: string;
}

export const RoleTypewriter: React.FC<RoleTypewriterProps> = ({ text }) => {
  const reducedMotion = useReducedMotion() ?? false;
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    reducedMotion ? text.length : 0,
  );

  const delayTimerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const clearTimers = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTyping = useCallback(
    (speedMs: number, initialDelayMs = 0) => {
      clearTimers();

      if (reducedMotion) {
        setVisibleCount(text.length);
        return;
      }

      setVisibleCount(0);

      const beginInterval = () => {
        let count = 0;
        intervalRef.current = window.setInterval(() => {
          count += 1;
          setVisibleCount(count);
          if (count >= text.length && intervalRef.current !== null) {
            window.clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }, speedMs);
      };

      if (initialDelayMs > 0) {
        delayTimerRef.current = window.setTimeout(beginInterval, initialDelayMs);
      } else {
        beginInterval();
      }
    },
    [clearTimers, reducedMotion, text],
  );

  useEffect(() => {
    startTyping(42, 120);
    return clearTimers;
  }, [clearTimers, startTyping]);

  return (
    <p className="bp-role-title">
      <button
        type="button"
        className="bp-role-type-trigger"
        aria-label={text}
        onPointerDown={(e) => {
          lastPointerTypeRef.current = e.pointerType;
        }}
        onMouseEnter={() => {
          lastPointerTypeRef.current = "mouse";
          startTyping(32);
        }}
        onFocus={() => {
          startTyping(32);
        }}
        onClick={() => {
          if (lastPointerTypeRef.current !== "mouse") {
            startTyping(32);
          }
        }}
      >
        <span className="bp-role-type-grid" aria-hidden="true">
          <span className="bp-role-type-slot bp-role-type-measure">
            {text}
          </span>
          <span className="bp-role-type-slot">
            <span>{text.slice(0, visibleCount)}</span>
          </span>
        </span>
      </button>
    </p>
  );
};
