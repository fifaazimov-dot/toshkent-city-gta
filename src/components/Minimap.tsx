"use client";

import React, { useEffect, useRef } from "react";
import { Home, Map as MapIcon, Navigation } from "lucide-react";
import {
  BUSINESS_TEMPLATES,
  LANDMARKS,
  ROAD_STEP,
  WORLD_HALF_SIZE,
} from "@/data/toshkentData";

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  gpsTarget: { name: string; x: number; z: number } | null;
  onRouteHome: () => void;
  onOpenFullMap: () => void;
  onClearGps: () => void;
}

export function Minimap({
  playerX,
  playerZ,
  playerYaw,
  gpsTarget,
  onRouteHome,
  onOpenFullMap,
  onClearGps,
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 176;
    const scale = 0.24; // World units -> pixels around player
    const cx = size / 2;
    const cy = size / 2;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#0b1322";
    ctx.fillRect(0, 0, size, size);

    const toMini = (wx: number, wz: number) => ({
      x: cx + (wx - playerX) * scale,
      y: cy + (wz - playerZ) * scale,
    });

    // Draw avenues
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 5;
    for (let r = -560; r <= 560; r += ROAD_STEP) {
      const hStart = toMini(-WORLD_HALF_SIZE, r);
      const hEnd = toMini(WORLD_HALF_SIZE, r);
      ctx.beginPath();
      ctx.moveTo(hStart.x, hStart.y);
      ctx.lineTo(hEnd.x, hEnd.y);
      ctx.stroke();

      const vStart = toMini(r, -WORLD_HALF_SIZE);
      const vEnd = toMini(r, WORLD_HALF_SIZE);
      ctx.beginPath();
      ctx.moveTo(vStart.x, vStart.y);
      ctx.lineTo(vEnd.x, vEnd.y);
      ctx.stroke();
    }

    // GPS path line
    if (gpsTarget) {
      const cornerX = Math.round(playerX / ROAD_STEP) * ROAD_STEP;
      const p0 = toMini(playerX, playerZ);
      const p1 = toMini(cornerX, playerZ);
      const p2 = toMini(cornerX, gpsTarget.z);
      const p3 = toMini(gpsTarget.x, gpsTarget.z);

      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.stroke();

      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(p3.x, p3.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Business dots
    BUSINESS_TEMPLATES.forEach((b) => {
      const pt = toMini(b.x, b.z);
      ctx.fillStyle = b.color;
      ctx.fillRect(pt.x - 2.5, pt.y - 2.5, 5, 5);
    });

    // Landmark dots
    LANDMARKS.forEach((lm) => {
      const pt = toMini(lm.x, lm.z);
      // Clamp indicator to edge if off-minimap for Home
      if (lm.id === "home") {
        const clampedX = Math.max(8, Math.min(size - 8, pt.x));
        const clampedY = Math.max(8, Math.min(size - 8, pt.y));
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("U", clampedX, clampedY + 3);
        return;
      }
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player directional triangle
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [playerX, playerZ, playerYaw, gpsTarget]);

  return (
    <div className="flex items-end gap-2.5">
      <div className="relative overflow-hidden rounded-2xl border-2 border-slate-600/80 bg-[#0b1322] shadow-2xl">
        <canvas ref={canvasRef} width={176} height={176} className="block h-[176px] w-[176px]" />
        <div className="pointer-events-none absolute top-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-sky-300">
          TOSHKENT GPS
        </div>
        {gpsTarget && (
          <button
            type="button"
            onClick={onClearGps}
            className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-emerald-300 hover:bg-black"
          >
            GPS ×
          </button>
        )}
      </div>

      {/* Prominent Home & Map Buttons right beside the Minimap */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onRouteHome}
          title="Uyga qaytadigan yo'lni ko'rsatish"
          className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-600/90 px-3.5 py-2.5 text-xs font-bold text-white shadow-lg backdrop-blur transition hover:bg-emerald-500 active:scale-95"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Uyga yo&apos;l</span>
        </button>

        <button
          type="button"
          onClick={onOpenFullMap}
          className="flex items-center gap-2 rounded-xl border border-slate-500/60 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-100 shadow-lg backdrop-blur transition hover:bg-slate-800"
        >
          <MapIcon className="h-4 w-4 shrink-0 text-sky-400" />
          <span>Katta xarita</span>
        </button>

        {gpsTarget && (
          <div className="flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] text-emerald-300 backdrop-blur">
            <Navigation className="h-3 w-3 shrink-0" />
            <span className="max-w-[115px] truncate">{gpsTarget.name}</span>
          </div>
        )}
      </div>
    </div>
  );
}
