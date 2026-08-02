import { ImageResponse } from "next/og";
import { SITE } from "@/lib/constants";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: 72,
          background:
            "linear-gradient(135deg,#2f3496 0%,#4b3fa8 45%,#8a4fa0 78%,#d9a441 130%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 22,
              background: "rgba(255,255,255,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="48" height="48" viewBox="0 0 40 40" fill="none">
              <path
                d="M9 22.2 20 12l11 10.2"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.4 22.4v7.1h13.2v-7.1"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="20" cy="26.4" r="2.4" fill="white" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "white", fontSize: 38, fontWeight: 800 }}>
              Cloudaise
            </span>
            <span
              style={{
                color: "rgba(255,255,255,0.72)",
                fontSize: 17,
                letterSpacing: 6,
                fontWeight: 600,
              }}
            >
              PROPERTY
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              color: "white",
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            Find the address
          </span>
          <span
            style={{
              color: "rgba(255,255,255,0.85)",
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            you actually deserve
          </span>
        </div>

        <div style={{ display: "flex", gap: 44 }}>
          {[
            ["1.1 Lakh+", "Verified listings"],
            ["8", "Metro markets"],
            ["4,200+", "Verified agents"],
          ].map(([value, label]) => (
            <div key={label} style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ color: "white", fontSize: 34, fontWeight: 800 }}>
                {value}
              </span>
              <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 19 }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
