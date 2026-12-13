import { useEffect, useState } from "react";

/**
 * Archival paper grain & warm-chromatic diffused atmospheric wash:
 * - Procedural 128x128 Canvas PNG data-URL noise (zero SVG feTurbulence).
 * - Static hardware-light radial gradient washes (coral-apricot & lilac mist)
 *   for an organic risograph-inspired editorial finish without compositor lag.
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
        data[i + 3] = 34;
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
      {/* Subtle upper-right warm coral & peach atmospheric bloom */}
      <div
        className="absolute -right-[14vw] -top-[16vw] h-[58vw] w-[58vw] max-h-[760px] max-w-[760px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(232, 93, 67, 0.11) 0%, rgba(217, 107, 150, 0.06) 38%, rgba(244, 243, 240, 0) 70%)",
        }}
      />
      {/* Subtle mid-left lilac-violet atmospheric mist */}
      <div
        className="absolute -left-[18vw] top-[28vh] h-[52vw] w-[52vw] max-h-[680px] max-w-[680px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(138, 122, 232, 0.09) 0%, rgba(217, 107, 150, 0.04) 44%, rgba(244, 243, 240, 0) 72%)",
        }}
      />

      {grainUrl && (
        <div
          className="absolute inset-0 opacity-[0.048]"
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
