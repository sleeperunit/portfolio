import { useEffect } from "react";

export const SITE_URL = "https://sleeperunit.cv";

export const DEFAULT_SEO = {
  title: "Precious Iheanyi (sleeperunit) | Backend Engineer",
  description:
    "Precious Iheanyi (sleeperunit). Backend Engineer building resilient distributed systems, real-time infrastructure, and high-throughput APIs in Rust and Python.",
  image: `${SITE_URL}/og-image.png`,
  imageAlt:
    "Precious Iheanyi (sleeperunit) portfolio showing Rust, Python, Solana projects and Raiku Ideathon 1st place recognition",
};

export interface DocumentMetaOptions {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  robots?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(
  attr: "name" | "property",
  key: string,
  content: string,
): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

const ROUTE_JSONLD_ID = "bp-route-jsonld";

export function useDocumentMeta({
  title,
  description,
  path = "/",
  type = "website",
  robots = "index, follow",
  jsonLd,
}: DocumentMetaOptions): void {
  const jsonLdPayload = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl =
      normalizedPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalizedPath}`;

    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robots);
    upsertCanonical(canonicalUrl);

    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonicalUrl);

    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);

    const existingScript = document.getElementById(ROUTE_JSONLD_ID);
    if (jsonLdPayload) {
      let script = existingScript as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = ROUTE_JSONLD_ID;
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = jsonLdPayload;
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const stale = document.getElementById(ROUTE_JSONLD_ID);
      if (stale) {
        stale.remove();
      }
    };
  }, [title, description, path, type, robots, jsonLdPayload]);
}
