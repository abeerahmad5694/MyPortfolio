import { useEffect } from "react";
import {
  buildStructuredDataGraph,
  getRouteSeo,
  PRIMARY_SEO_KEYWORDS,
  PUBLIC_SITE_ORIGIN,
} from "../data/seo";

function upsertMeta(
  selector: string,
  attrName: "name" | "property",
  attrValue: string,
  content: string,
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string) {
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

/**
 * Sets complete SEO metadata (title, description, keywords, canonical URL,
 * Open Graph, Twitter Cards, robots directives, and Schema.org JSON-LD)
 * for the current page route using https://abeer-portfolio-three.vercel.app.
 */
export function usePageMeta(
  title?: string,
  description?: string,
  extraKeywords?: string[],
) {
  useEffect(() => {
    const pathname = window.location.pathname || "/";
    const origin = PUBLIC_SITE_ORIGIN;
    const routeSeo = getRouteSeo(pathname);

    const finalTitle = title || routeSeo.title;
    const finalDescription = description || routeSeo.description;
    const mergedKeywords = Array.from(
      new Set([
        ...(extraKeywords ?? []),
        ...routeSeo.keywords,
        ...PRIMARY_SEO_KEYWORDS,
      ]),
    ).join(", ");
    const canonicalUrl = `${origin}${routeSeo.path === "/" ? "/" : routeSeo.path}`;
    const imageUrl = routeSeo.image?.startsWith("http")
      ? routeSeo.image
      : `${origin}${routeSeo.image ?? "/images/abeer-ahmad.jpg"}`;
    const imageAlt =
      routeSeo.imageAlt ??
      "Abeer Ahmad — Full-Stack Software Developer in Rawalpindi, Pakistan";
    const robotsValue = routeSeo.noindex
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

    document.title = finalTitle;

    upsertMeta('meta[name="description"]', "name", "description", finalDescription);
    upsertMeta('meta[name="keywords"]', "name", "keywords", mergedKeywords);
    upsertMeta('meta[name="robots"]', "name", "robots", robotsValue);
    upsertMeta('meta[name="googlebot"]', "name", "googlebot", robotsValue);
    upsertMeta('meta[name="thumbnail"]', "name", "thumbnail", imageUrl);
    upsertCanonical(canonicalUrl);

    // Open Graph
    upsertMeta(
      'meta[property="og:type"]',
      "property",
      "og:type",
      routeSeo.ogType ?? "profile",
    );
    upsertMeta('meta[property="og:title"]', "property", "og:title", finalTitle);
    upsertMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      finalDescription,
    );
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[property="og:image"]', "property", "og:image", imageUrl);
    upsertMeta(
      'meta[property="og:image:secure_url"]',
      "property",
      "og:image:secure_url",
      imageUrl,
    );
    upsertMeta(
      'meta[property="og:image:alt"]',
      "property",
      "og:image:alt",
      imageAlt,
    );

    // Twitter Cards
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", finalTitle);
    upsertMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      finalDescription,
    );
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);
    upsertMeta(
      'meta[name="twitter:image:alt"]',
      "name",
      "twitter:image:alt",
      imageAlt,
    );

    // Dynamic Route JSON-LD
    let ldScript = document.getElementById(
      "seo-structured-data",
    ) as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement("script");
      ldScript.id = "seo-structured-data";
      ldScript.type = "application/ld+json";
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(buildStructuredDataGraph(pathname));
  }, [title, description, extraKeywords]);
}
