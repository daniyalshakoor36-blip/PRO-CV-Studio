import { useEffect, useRef, useState } from "react";
import type { CVDocument } from "../../types/cv";
import { CVDocumentRenderer } from "./CVDocumentRenderer";

// Exact pixel dimensions of A4 at 96dpi (210mm x 297mm)
const A4_WIDTH_PX = 793.7;
const A4_HEIGHT_PX = 1122.5;

interface ScaledCVPreviewProps {
  cv: CVDocument;
  className?: string;
  interactive?: boolean;
}

export function ScaledCVPreview({
  cv,
  className = "",
  interactive = false,
}: ScaledCVPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / A4_WIDTH_PX);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-white ${
        interactive ? "" : "pointer-events-none select-none"
      } ${className}`}
      style={{
        aspectRatio: "210 / 297",
      }}
    >
      <div
        className="origin-top-left"
        style={{
          width: `${A4_WIDTH_PX}px`,
          height: `${A4_HEIGHT_PX}px`,
          transform: `scale(${scale})`,
        }}
      >
        <CVDocumentRenderer cv={cv} />
      </div>
    </div>
  );
}
