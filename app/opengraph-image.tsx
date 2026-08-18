import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name} — Data Engineer & Backend Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social preview card, generated at build time.
 * Uses system fonts only — no remote font fetch, so the build never depends
 * on network availability.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#08090a",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              color: "#5c9dff",
              fontSize: 24,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            Data Engineer · Backend Developer
          </div>

          <div
            style={{
              display: "flex",
              color: "#e9ebee",
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              marginTop: 28,
            }}
          >
            {profile.name}
          </div>

          <div
            style={{
              display: "flex",
              color: "#9aa1ac",
              fontSize: 30,
              lineHeight: 1.45,
              marginTop: 28,
              maxWidth: 900,
            }}
          >
            Python data pipelines, web crawlers, document-processing workflows
            and search systems on PostgreSQL and OpenSearch.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            borderTop: "1px solid #21252b",
            paddingTop: "28px",
            color: "#6b727d",
            fontSize: 24,
          }}
        >
          <span>Python</span>
          <span>·</span>
          <span>Selenium</span>
          <span>·</span>
          <span>PostgreSQL</span>
          <span>·</span>
          <span>OpenSearch</span>
          <span>·</span>
          <span>{profile.location}</span>
        </div>
      </div>
    ),
    size
  );
}
