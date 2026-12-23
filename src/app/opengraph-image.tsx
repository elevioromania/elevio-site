import { ImageResponse } from "next/og";

// Imaginea Open Graph a site-ului (1200×630), generată la build.
// Albastrul e cel din site (.blue din globals.css). Fontul implicit al
// ImageResponse (Geist) are diacriticele românești (ă, â, î, ș, ț).
export const alt = "Elevio AI, recepționer vocal AI în limba română, 24/7";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#0066e6",
          backgroundImage: "linear-gradient(135deg, #0052c4 0%, #0066e6 55%, #2f93f5 100%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 54, letterSpacing: -2 }}>
          <svg width="76" height="64" viewBox="12 8 76 68">
            <polygon points="16,58 50,44 84,58 50,72" fill="white" fillOpacity="0.5" />
            <polygon points="16,42 50,28 84,42 50,56" fill="white" fillOpacity="0.75" />
            <polygon points="16,26 50,12 84,26 50,40" fill="white" />
          </svg>
          Elevio AI
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, lineHeight: 1.08, letterSpacing: -4 }}>
          <span>Niciun apel ratat.</span>
          <span>Niciun client pierdut.</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, letterSpacing: -0.5 }}>
          <span>Recepționer vocal AI în limba română, 24/7</span>
          <span>elevio-agency.ro</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
