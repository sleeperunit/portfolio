import React from "react";

interface TechIconProps {
  name: string;
  size?: number;
  className?: string;
}

const renderTechGlyph = (name: string): React.ReactNode => {
  switch (name) {
    case "Rust":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="6.2" />
          <circle cx="12" cy="12" r="2.2" />
          <path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M18.2 5.8l-1.7 1.7M7.5 16.5l-1.7 1.7" />
        </g>
      );

    case "Python":
      return (
        <g fill="currentColor">
          <path d="M11.9 3C8.8 3 9 4.3 9 4.3v1.5h3v.6H6.9C4.7 6.4 3.5 7.9 3.5 10.6v2.7c0 2.5 1.2 3.9 3.4 3.9h1.2v-2.1c0-1.6 1.3-2.9 3-2.9h4.1c1.3 0 2.3-1 2.3-2.3V5.4C17.5 3.9 15.9 3 11.9 3zm-1.4 1.3a.85.85 0 1 1 0 1.7.85.85 0 0 1 0-1.7z" />
          <path
            opacity="0.72"
            d="M12.1 21c3.1 0 2.9-1.3 2.9-1.3v-1.5h-3v-.6h5.1c2.2 0 3.4-1.5 3.4-4.2v-2.7c0-2.5-1.2-3.9-3.4-3.9h-1.2v2.1c0 1.6-1.3 2.9-3 2.9H8.8c-1.3 0-2.3 1-2.3 2.3v4.5c0 1.5 1.6 2.4 5.6 2.4zm1.4-1.3a.85.85 0 1 1 0-1.7.85.85 0 0 1 0 1.7z"
          />
        </g>
      );

    case "SQL":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="12" cy="6.2" rx="7" ry="2.6" />
          <path d="M5 6.2v11.6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6.2" />
          <path d="M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6" />
        </g>
      );

    case "Axum":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 19L12 4.5L19.5 19" />
          <path d="M7.6 13.5h8.8" />
          <circle cx="12" cy="4.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="19" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="19.5" cy="19" r="1.4" fill="currentColor" stroke="none" />
        </g>
      );

    case "FastAPI":
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.75">
          <circle cx="12" cy="12" r="8.5" />
          <path
            d="M12.8 6.8L8.6 12.6h3.2l-.7 4.6l4.3-5.8h-3.2z"
            fill="currentColor"
            stroke="none"
          />
        </g>
      );

    case "Django":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10.5 4.5v13H6.8c-1.8 0-3-1.2-3-3v-1.2c0-1.8 1.2-3 3-3h3.7" />
          <path d="M16.5 9.8v7.6c0 2.1-1.3 3.4-3.4 3.4" />
          <circle cx="16.5" cy="5.6" r="1.2" fill="currentColor" stroke="none" />
        </g>
      );

    case "SeaORM":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 9.2c1.9-2 3.8-2 5.7 0s3.8 2 5.7 0s3.8-2 5.6 0" />
          <path d="M3.5 13.8h17" />
          <path d="M5.5 18.2h13" />
        </g>
      );

    case "Solana":
      return (
        <g fill="currentColor">
          <path d="M6.2 5h13.3l-2.4 3.1H3.8z" />
          <path d="M3.8 10.5h13.3l2.4 3.1H6.2z" />
          <path d="M6.2 16h13.3l-2.4 3.1H3.8z" />
        </g>
      );

    case "Anchor":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="5.6" r="2.1" />
          <path d="M12 7.7v11.8" />
          <path d="M8.5 11.2h7" />
          <path d="M5 14.2c0 3.2 3.1 5.3 7 5.3s7-2.1 7-5.3" />
          <path d="M3.8 15.2L5 13.8l1.6 1.2M17.4 15l1.6-1.2l1.2 1.4" />
        </g>
      );

    case "WebSockets":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 8.8h15M15.8 5.2L19.5 8.8l-3.7 3.6" />
          <path d="M19.5 15.2h-15M8.2 11.6L4.5 15.2l3.7 3.6" />
        </g>
      );

    case "Docker":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="6.5" y="9.2" width="3" height="2.6" />
          <rect x="10.2" y="9.2" width="3" height="2.6" />
          <rect x="13.9" y="9.2" width="3" height="2.6" />
          <rect x="10.2" y="5.8" width="3" height="2.6" />
          <path d="M3.2 13.6h14.6c1.5 0 2.6-.7 3.2-1.8c-.2 3.8-3 7.2-8.2 7.2c-5.4 0-9-2.1-9.6-5.4z" />
        </g>
      );

    case "Celery":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20V8.2" />
          <path d="M12 16L6.8 9.2" />
          <path d="M12 16l5.2-6.8" />
          <circle cx="12" cy="5.8" r="1.9" fill="currentColor" stroke="none" />
          <circle cx="6.2" cy="7.6" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="17.8" cy="7.6" r="1.7" fill="currentColor" stroke="none" />
        </g>
      );

    case "Git":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="7.2" cy="6" r="2.1" />
          <circle cx="7.2" cy="18" r="2.1" />
          <circle cx="17.2" cy="9.2" r="2.1" />
          <path d="M7.2 8.1v7.8M9.1 16.8c4.4-1.1 7.6-2.8 8.1-5.5" />
        </g>
      );

    case "PostgreSQL":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.68"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 14.5c-2.2-1.2-3.2-3.8-2.4-6.4c.8-2.6 3.5-4.1 7.4-4.1s6.6 1.5 7.4 4.1c.8 2.6-.2 5.2-2.4 6.4" />
          <path d="M9.6 12.2v4.8c0 1.9 1 3 2.4 3s2.2-.9 2.4-2.3" />
          <circle cx="9.2" cy="9.4" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="9.4" r="0.9" fill="currentColor" stroke="none" />
        </g>
      );

    case "SQLx":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="9.6" cy="6.4" rx="5.2" ry="2.2" />
          <path d="M4.4 6.4v10.2c0 1.2 2.3 2.2 5.2 2.2c1.2 0 2.3-.2 3.2-.5" />
          <path d="M4.4 11.5c0 1.2 2.3 2.2 5.2 2.2" />
          <path d="M15.4 14.2l4.4 4.4M19.8 14.2l-4.4 4.4" />
        </g>
      );

    case "Redis":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 4.2l7.8 3.4L12 11l-7.8-3.4z" />
          <path d="M4.2 12l7.8 3.4l7.8-3.4" />
          <path d="M4.2 16.4L12 19.8l7.8-3.4" />
        </g>
      );

    case "MySQL":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.2 16.8c1.5-5.6 5.6-9.8 10.6-9.8c2.6 0 4.5 1.3 5 3.1c-1.8-.3-3.1.2-3.9 1.4c-.9 1.4-.3 3.7 1.6 5.1" />
          <path d="M10.4 7l-1.4-2.8l2.8.8" />
        </g>
      );

    case "MongoDB":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3.4c3.6 3.5 5 6.8 5 10.1c0 3.2-2 5.5-5 6.6c-3-1.1-5-3.4-5-6.6c0-3.3 1.4-6.6 5-10.1z" />
          <path d="M12 8.2v12.8" />
        </g>
      );

    case "SQLite":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4.2" y="4.2" width="12.2" height="15.6" rx="1.8" />
          <path d="M19.8 4.4c-4.5 1.8-8.3 6.2-10.2 12.6" />
          <path d="M11.6 10.4h2.8M11 13.8h1.8" />
        </g>
      );

    case "Moka":
      return (
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.6 19.6l1.1-5.6h6.6l1.1 5.6z" />
          <path d="M8.8 14L7.4 7.6h9.2L15.2 14" />
          <path d="M7.4 7.6L12 5.4l4.6 2.2" />
          <path d="M12 4v1.4" />
          <path d="M16 9.2h2.4c1 0 1.4.8 1.2 1.8l-.6 2.6" />
          <path d="M7.6 8.6L5.2 7.4" />
        </g>
      );

    default:
      return (
        <rect
          x="7"
          y="7"
          width="10"
          height="10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          transform="rotate(45 12 12)"
        />
      );
  }
};

export const TechIcon: React.FC<TechIconProps> = ({
  name,
  size = 16,
  className,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={className}
  >
    {renderTechGlyph(name)}
  </svg>
);
