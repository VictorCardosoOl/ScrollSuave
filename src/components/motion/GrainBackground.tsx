import { useEffect, useState } from "react";

/**
 * Tactile Editorial Atmosphere (`GrainBackground`):
 * - Low-cost 128x128 monochrome PNG data-URL film grain (`opacity-[0.05]`, `mix-blend-multiply`)
 *   animated in 4 discrete steps (`2s steps(4) infinite`) — zero SVG `<feTurbulence>`.
 * - Dual volumetric corner orbs (`55vw–60vw`, `blur-[120px] md:blur-[180px]`, `opacity-[0.05]`)
 *   breathing slowly on 8s and 10s GPU cycles.
 */
export function GrainBackground() {
  const [grainUrl, setGrainUrl] = useState<string>("");

  useEffect(() => {
    if (typeof document === "undefined") return;
    try {
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(size, size);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 42;
      }
      ctx.putImageData(img, 0, 0);
      setGrainUrl(canvas.toDataURL("image/png"));
    } catch {
      // Ignore in non-canvas environments (e.g. jsdom unit tests)
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      {/* Volumetric Orb 1 — Upper-right warm coral/rose bloom (8s cycle) */}
      <div
        className="animate-orb-8s absolute -right-[14vw] -top-[16vw] h-[58vw] w-[58vw] max-h-[820px] max-w-[820px] rounded-full bg-[#E85D43]/[0.055] blur-[120px] md:blur-[180px]"
      />
      {/* Volumetric Orb 2 — Lower-left violet/lilac mist (10s cycle) */}
      <div
        className="animate-orb-10s absolute -bottom-[16vw] -left-[16vw] h-[54vw] w-[54vw] max-h-[760px] max-w-[760px] rounded-full bg-[#8A7AE8]/[0.055] blur-[120px] md:blur-[180px]"
      />

      {grainUrl && (
        <div
          className="animate-grain-noise absolute -inset-[12%] opacity-[0.05] mix-blend-multiply will-change-transform"
          style={{
            backgroundImage: `url(${grainUrl})`,
            backgroundRepeat: "repeat",
            backgroundSize: "128px 128px",
          }}
        />
      )}
    </div>
  );
}
