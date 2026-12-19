import { useEffect, useRef } from "react";

// Classic 8x8 Bayer ordered dithering matrix normalized to [0, 1)
const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((v) => (v + 0.5) / 64));

/**
 * Legency Media's signature Bayer-dithered electric-blue (#001AFF) ringed planet graphic.
 * - Scaled-up integer pixel grid (9px desktop / 7px mobile) with proportional 8:7:6:4 square tiers
 * - Smooth parallax glide, ring tilt, and orbital rotation when cursor moves inside the Hero scope
 */
export function InteractiveGlobe({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Target and smoothed cursor state inside the Hero scope
    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let cursorVelSpin = 0;
    let lastClientX = -1;
    let phase = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(Math.round(rect.width), 280);
      height = Math.max(Math.round(rect.height), 360);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const heroSection = canvas.parentElement?.parentElement ?? canvas;
      const rect = heroSection.getBoundingClientRect();

      // Check if cursor is inside the Hero section scope
      const insideScope =
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right;

      if (!insideScope) {
        targetX = 0;
        targetY = 0;
        lastClientX = -1;
        return;
      }

      const normX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const normY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;

      if (lastClientX >= 0) {
        const dx = e.clientX - lastClientX;
        cursorVelSpin = Math.max(
          -0.045,
          Math.min(0.045, cursorVelSpin + dx * 0.00038),
        );
      }
      lastClientX = e.clientX;

      targetX = normX;
      targetY = normY;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const renderFrame = () => {
      animId = requestAnimationFrame(renderFrame);
      cursorVelSpin *= 0.92;
      phase += 0.009 + cursorVelSpin;

      smoothX += (targetX - smoothX) * 0.065;
      smoothY += (targetY - smoothY) * 0.065;

      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const isMobile = width < 640;

      // Scaled-up crisp integer square pixel grid in proper ratio:
      // Desktop: 9px grid -> 8px (Full), 7px (Mid), 5px (Soft), 4px (Small Dot)
      // Mobile:  7px grid -> 6px (Full), 5px (Mid), 4px (Soft), 3px (Small Dot)
      const step = isMobile ? 7 : 9;
      const sFull = step - 1;               // 8px desktop / 6px mobile
      const sMid = step - 2;                // 7px desktop / 5px mobile
      const sSoft = isMobile ? 4 : 6;       // 6px desktop / 4px mobile
      const sDot = isMobile ? 3 : 4;        // 4px desktop / 3px mobile
      const padSoft = Math.floor((step - sSoft) / 2);
      const padDot = Math.floor((step - sDot) / 2);

      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);

      // Sphere position with smooth cursor-responsive glide inside the Hero scope
      const radius = isMobile
        ? Math.min(width, height) * 0.48
        : height * 0.55;
      const cx =
        (isMobile ? width * 0.82 : width * 0.67) + smoothX * (isMobile ? 10 : 22);
      const cy =
        (isMobile ? height * 0.32 : height * 0.45) + smoothY * (isMobile ? 8 : 16);

      // Positive angle (+0.37 rad = +21 deg) sweeps ring from BOTTOM-LEFT (/) to TOP-RIGHT,
      // subtly tilting with cursor movement inside the Hero scope
      const ringAngle = 0.37 + smoothX * 0.055 - smoothY * 0.025;
      const cosA = Math.cos(ringAngle);
      const sinA = Math.sin(ringAngle);

      const rcx = cx - radius * 0.06 + smoothX * 6;
      const rcy = cy + radius * 0.14 + smoothY * 4;

      for (let gy = 0; gy < rows; gy++) {
        const py = gy * step;
        const y = py + step * 0.5;
        const bayerRow = BAYER_8X8[gy & 7]!;

        for (let gx = 0; gx < cols; gx++) {
          const px = gx * step;
          const x = px + step * 0.5;
          const threshold = bayerRow[gx & 7]!;

          // 1. Sphere coordinates normalized to radius
          const dx = (x - cx) / radius;
          const dy = (y - cy) / radius;
          const r2 = dx * dx + dy * dy;
          const insideSphere = r2 <= 1.0;

          // 2. Tilted Planetary Ring coordinates (sweeping bottom-left `/` to top-right)
          const dxRing = x - rcx;
          const dyRing = y - rcy;
          const rx = (dxRing * cosA - dyRing * sinA) / radius;
          const ry = (dxRing * sinA + dyRing * cosA) / radius;

          const ringAspect = 0.22 + smoothY * 0.015;
          const ringDist = Math.sqrt(
            rx * rx + (ry / ringAspect) * (ry / ringAspect),
          );

          const isBackRing = ry < 0 && insideSphere;

          let ringIntensity = 0;
          let inRingGap = false;

          if (!isBackRing && ringDist > 0.88 && ringDist < 1.94) {
            if (insideSphere && ry > 0 && ringDist > 0.96 && ringDist < 1.14) {
              inRingGap = true;
            }

            const mainBand =
              Math.exp(-Math.pow((ringDist - 1.32) / 0.115, 2)) * 0.98;
            const outerBand =
              Math.exp(-Math.pow((ringDist - 1.56) / 0.21, 2)) * 0.48;
            const shimmer =
              0.9 +
              0.1 *
                Math.sin(
                  rx * 4.5 - phase * 1.4 - smoothX * 1.8 + ry * 6.0,
                );
            const tipFade = Math.max(0, 1 - Math.pow(Math.abs(rx) / 1.9, 3.2));

            ringIntensity = (mainBand + outerBand) * shimmer * tipFade;
          }

          let sphereIntensity = 0;

          if (insideSphere) {
            const dz = Math.sqrt(Math.max(0, 1.0 - r2));

            // Sharp, high-contrast left-crescent shadow that subtly shifts with cursor
            const lightShiftX = smoothX * 0.08;
            const lightShiftY = smoothY * 0.06;
            const leftCrescent =
              Math.pow(
                Math.max(
                  0,
                  -(dx - lightShiftX) * 0.85 + 0.24 - (dy - lightShiftY) * 0.06,
                ),
                1.42,
              ) * 1.42;

            // Crisp electric-blue rim along the left silhouette of the sphere
            const leftRim =
              dx < -0.12
                ? Math.pow(1.0 - dz, 1.48) * Math.max(0, -dx) * 1.12
                : 0;

            // Rotating planetary texture patches reactive to cursor
            const lon = Math.atan2(dx, dz) + phase * 0.34 + smoothX * 0.35;
            const lat =
              Math.asin(Math.max(-1, Math.min(1, dy))) + smoothY * 0.18;
            const patch =
              Math.sin(lon * 2.8 + Math.cos(lat * 3.2)) *
              Math.cos(lat * 3.0) *
              0.14;

            sphereIntensity = Math.max(
              0.09,
              Math.min(
                1.0,
                leftCrescent +
                  leftRim +
                  patch * Math.max(0.18, -dx + 0.38),
              ),
            );

            if (inRingGap) {
              sphereIntensity *= 0.25;
            }
          }

          const total = Math.max(sphereIntensity, ringIntensity);

          // Integer-snapped Bayer dithering with proportional 8:7:6:4 square sizes
          if (total > 0.62 && total - threshold * 0.5 > 0.38) {
            // Level 4: Crisp Saturated Electric Blue (#001AFF) — 8x8px (desktop)
            ctx.fillStyle = isDark ? "#1e3aff" : "#001aff";
            ctx.fillRect(px, py, sFull, sFull);
          } else if (total > 0.33 && total - threshold * 0.55 > 0.14) {
            // Level 3: High-contrast Royal / Cobalt Blue — 7x7px (desktop)
            ctx.fillStyle = isDark
              ? total > 0.48
                ? "#3854ff"
                : "#526bff"
              : total > 0.48
                ? "#0f28ff"
                : "#2e47ff";
            ctx.fillRect(px + 1, py + 1, sMid, sMid);
          } else if (total > 0.15 && total > threshold * 0.7) {
            // Level 2: Crisp Periwinkle Blue — 6x6px (desktop)
            ctx.fillStyle = isDark ? "#3a4b8a" : "#667bff";
            ctx.fillRect(px + padSoft, py + padSoft, sSoft, sSoft);
          } else if (
            insideSphere ||
            (!isBackRing &&
              ringDist > 0.9 &&
              ringDist < 1.85 &&
              (gx + gy) % 2 === 0) ||
            (x > width * 0.42 && gx % 2 === 0 && gy % 2 === 0)
          ) {
            // Level 1: Proportional 4x4px Halftone Square Dots (desktop) / 3x3px (mobile)
            ctx.fillStyle = isDark
              ? insideSphere
                ? "#283252"
                : "#1c2338"
              : insideSphere
                ? "#9aa9f4"
                : "#bdc6f6";
            ctx.fillRect(px + padDot, py + padDot, sDot, sDot);
          }
        }
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
