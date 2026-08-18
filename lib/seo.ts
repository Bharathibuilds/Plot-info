import type { Metadata } from "next";
import { profile } from "@/data/profile";

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL in the deploy environment. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://bharathi-d.vercel.app"
).replace(/\/$/, "");

export const SITE_NAME = `${profile.name} — Data Engineer & Backend Developer`;

/** Terms recruiters actually search for. */
export const KEYWORDS = [
  "Bharathi D",
  "Bharathi D Data Engineer",
  "Bharathi D Python Developer",
  "Bharathi D Backend Developer",
  "Data Engineer Chennai",
  "Python Data Engineer Chennai",
  "Backend Developer Chennai",
  "Web Scraping Engineer",
  "Python Backend Developer",
  "Data Pipeline Engineer",
  "ETL Engineer Python",
  "OpenSearch Engineer",
  "PostgreSQL Data Engineer",
  "Selenium Web Scraping",
  "Document Processing Pipeline",
  "FastAPI Developer",
];

interface PageMetaOptions {
  title: string;
  description: string;
  path: string;
  /** Additional keywords merged with the site-wide set. */
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
}

/** Builds per-page metadata with canonical URL, Open Graph and Twitter cards. */
export function pageMetadata({
  title,
  description,
  path,
  keywords = [],
  type = "website",
  publishedTime,
}: PageMetaOptions): Metadata {
  const url = `${SITE_URL}${path}`;
  const ogImage = `${SITE_URL}/opengraph-image`;

  return {
    title,
    description,
    keywords: [...KEYWORDS, ...keywords],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

/** schema.org Person — helps a name search resolve to this site. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "Data Engineer & Backend Developer",
    description: profile.shortBio,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    sameAs: [profile.github, profile.linkedin],
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "RMD Engineering College",
    },
    knowsAbout: [
      "Data Engineering",
      "Python",
      "Web Scraping",
      "ETL Pipelines",
      "PostgreSQL",
      "OpenSearch",
      "FastAPI",
      "Document Processing",
      "Backend Development",
    ],
  };
}

export function articleJsonLd(a: {
  title: string;
  abstract: string;
  date: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: a.title,
    description: a.abstract,
    datePublished: a.date,
    dateModified: a.date,
    author: { "@type": "Person", name: profile.name, url: SITE_URL },
    publisher: { "@type": "Person", name: profile.name },
    mainEntityOfPage: `${SITE_URL}/notes/${a.slug}`,
  };
}

export function projectJsonLd(p: {
  name: string;
  summary: string;
  slug: string;
  tech: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    description: p.summary,
    url: `${SITE_URL}/projects/${p.slug}`,
    creator: { "@type": "Person", name: profile.name, url: SITE_URL },
    keywords: p.tech.join(", "),
  };
}
