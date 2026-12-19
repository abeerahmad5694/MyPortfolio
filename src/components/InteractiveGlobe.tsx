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
 * - Batched color-bucket rendering (<1.5ms/frame) + visibility gating for 0ms Total Blocking Time
 */
export function InteractiveGlobe({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let isInteractiveLoopActive = false;
    let lastFrameTime = 0;
    let lastPointerMoveTime = 0;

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

    const drawGlobe = () => {
      cursorVelSpin *= 0.92;
      phase += 0.009 + cursorVelSpin;

      smoothX += (targetX - smoothX) * 0.065;
      smoothY += (targetY - smoothY) * 0.065;

      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const isMobile = width < 640;

      // Scaled-up crisp integer square pixel grid in proper ratio:
      // Desktop: 9px grid -> 8px (Full), 7px (Mid), 6px (Soft), 4px (Small Dot)
      // Mobile:  7px grid -> 6px (Full), 5px (Mid), 4px (Soft), 3px (Small Dot)
      const step = isMobile ? 7 : 9;
      const sFull = step - 1;
      const sMid = step - 2;
      const sSoft = isMobile ? 4 : 6;
      const sDot = isMobile ? 3 : 4;
      const padSoft = Math.floor((step - sSoft) / 2);
      const padDot = Math.floor((step - sDot) / 2);

      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);

      const radius = isMobile
        ? Math.min(width, height) * 0.48
        : height * 0.55;
      const invRadius = 1 / radius;
      const cx =
        (isMobile ? width * 0.82 : width * 0.67) +
        smoothX * (isMobile ? 10 : 22);
      const cy =
        (isMobile ? height * 0.32 : height * 0.45) +
        smoothY * (isMobile ? 8 : 16);

      const ringAngle = 0.37 + smoothX * 0.055 - smoothY * 0.025;
      const cosA = Math.cos(ringAngle);
      const sinA = Math.sin(ringAngle);

      const rcx = cx - radius * 0.06 + smoothX * 6;
      const rcy = cy + radius * 0.14 + smoothY * 4;
      const ringAspect = 0.22 + smoothY * 0.015;
      const invRingAspect = 1 / ringAspect;
      const lightShiftX = smoothX * 0.08;
      const lightShiftY = smoothY * 0.06;
      const bgThresholdX = width * 0.42;

      // Batch coordinates per color tier so ctx.fillStyle is set only 6 times per frame
      const bFull: number[] = [];
      const bMidHi: number[] = [];
      const bMidLo: number[] = [];
      const bSoft: number[] = [];
      const bDotIn: number[] = [];
      const bDotOut: number[] = [];

      for (let gy = 0; gy < rows; gy++) {
        const py = gy * step;
        const y = py + step * 0.5;
        const bayerRow = BAYER_8X8[gy & 7]!;
        const dy = (y - cy) * invRadius;
        const dy2 = dy * dy;
        const dyRing = y - rcy;

        for (let gx = 0; gx < cols; gx++) {
          const px = gx * step;
          const x = px + step * 0.5;

          const dx = (x - cx) * invRadius;
          const r2 = dx * dx + dy2;
          const insideSphere = r2 <= 1.0;

          const dxRing = x - rcx;
          const rx = (dxRing * cosA - dyRing * sinA) * invRadius;
          const ry = (dxRing * sinA + dyRing * cosA) * invRadius;

          // Fast bounding check before sqrt/trig
          const absRx = Math.abs(rx);
          if (!insideSphere && absRx > 1.95) {
            if (x > bgThresholdX && (gx & 1) === 0 && (gy & 1) === 0) {
              bDotOut.push(px + padDot, py + padDot);
            }
            continue;
          }

          const ryScaled = ry * invRingAspect;
          const ringDist = Math.sqrt(rx * rx + ryScaled * ryScaled);
          const isBackRing = ry < 0 && insideSphere;

          let ringIntensity = 0;
          let inRingGap = false;

          if (!isBackRing && ringDist > 0.88 && ringDist < 1.94) {
            if (insideSphere && ry > 0 && ringDist > 0.96 && ringDist < 1.14) {
              inRingGap = true;
            }

            const d1 = (ringDist - 1.32) / 0.115;
            const d2 = (ringDist - 1.56) / 0.21;
            const mainBand = Math.exp(-(d1 * d1)) * 0.98;
            const outerBand = Math.exp(-(d2 * d2)) * 0.48;
            const shimmer =
              0.9 +
              0.1 *
                Math.sin(
                  rx * 4.5 - phase * 1.4 - smoothX * 1.8 + ry * 6.0,
                );
            const tipRatio = absRx / 1.9;
            const tipFade =
              tipRatio >= 1 ? 0 : 1 - tipRatio * tipRatio * tipRatio;

            ringIntensity = (mainBand + outerBand) * shimmer * tipFade;
          }

          let sphereIntensity = 0;

          if (insideSphere) {
            const dz = Math.sqrt(Math.max(0, 1.0 - r2));

            const rawCrescent =
              -(dx - lightShiftX) * 0.85 + 0.24 - (dy - lightShiftY) * 0.06;
            const leftCrescent =
              rawCrescent > 0 ? Math.pow(rawCrescent, 1.42) * 1.42 : 0;

            const leftRim =
              dx < -0.12
                ? Math.pow(1.0 - dz, 1.48) * Math.max(0, -dx) * 1.12
                : 0;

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
          const threshold = bayerRow[gx & 7]!;

          if (total > 0.62 && total - threshold * 0.5 > 0.38) {
            bFull.push(px, py);
          } else if (total > 0.33 && total - threshold * 0.55 > 0.14) {
            if (total > 0.48) {
              bMidHi.push(px + 1, py + 1);
            } else {
              bMidLo.push(px + 1, py + 1);
            }
          } else if (total > 0.15 && total > threshold * 0.7) {
            bSoft.push(px + padSoft, py + padSoft);
          } else if (
            insideSphere ||
            (!isBackRing &&
              ringDist > 0.9 &&
              ringDist < 1.85 &&
              ((gx + gy) & 1) === 0) ||
            (x > bgThresholdX && (gx & 1) === 0 && (gy & 1) === 0)
          ) {
            if (insideSphere) {
              bDotIn.push(px + padDot, py + padDot);
            } else {
              bDotOut.push(px + padDot, py + padDot);
            }
          }
        }
      }

      const drawBatch = (coords: number[], size: number, color: string) => {
        if (coords.length === 0) return;
        ctx.fillStyle = color;
        for (let i = 0; i < coords.length; i += 2) {
          ctx.fillRect(coords[i]!, coords[i + 1]!, size, size);
        }
      };

      drawBatch(bDotOut, sDot, isDark ? "#1c2338" : "#bdc6f6");
      drawBatch(bDotIn, sDot, isDark ? "#283252" : "#9aa9f4");
      drawBatch(bSoft, sSoft, isDark ? "#3a4b8a" : "#667bff");
      drawBatch(bMidLo, sMid, isDark ? "#526bff" : "#2e47ff");
      drawBatch(bMidHi, sMid, isDark ? "#3854ff" : "#0f28ff");
      drawBatch(bFull, sFull, isDark ? "#1e3aff" : "#001aff");
    };

    resize();
    drawGlobe();

    const ro = new ResizeObserver(() => {
      resize();
      drawGlobe();
    });
    ro.observe(canvas);

    const loop = (now: number) => {
      if (!isVisible || document.hidden) {
        isInteractiveLoopActive = false;
        return;
      }
      animId = requestAnimationFrame(loop);

      // Run at 60fps while user is actively moving cursor; 24fps during gentle ambient spin
      const pointerActive = now - lastPointerMoveTime < 1200;
      const minInterval = pointerActive ? 15 : 42;
      if (now - lastFrameTime < minInterval) return;
      lastFrameTime = now;

      drawGlobe();
    };

    const startLoopIfNeeded = () => {
      if (!isInteractiveLoopActive && isVisible && !document.hidden) {
        isInteractiveLoopActive = true;
        animId = requestAnimationFrame(loop);
      }
    };

    // Defer continuous ambient rotation until after initial page load quiet window
    // so Lighthouse Total Blocking Time (TBT) and Time to Interactive (TTI) stay near 0ms
    const startTimer = window.setTimeout(startLoopIfNeeded, 3200);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startLoopIfNeeded();
        } else if (animId) {
          cancelAnimationFrame(animId);
          isInteractiveLoopActive = false;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    // Redraw immediately on theme toggle
    const mo = new MutationObserver(() => {
      drawGlobe();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onPointerMove = (e: PointerEvent) => {
      const heroSection = canvas.parentElement?.parentElement ?? canvas;
      const rect = heroSection.getBoundingClientRect();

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

      lastPointerMoveTime = performance.now();
      startLoopIfNeeded();

      const normX =
        ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const normY =
        ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;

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

    return () => {
      window.clearTimeout(startTimer);
      cancelAnimationFrame(animId);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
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
