"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Car,
  Megaphone,
  Moon,
  Phone,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ElevatorModal } from "@/components/ElevatorModal";
import { Minimap } from "@/components/Minimap";
import { PhoneOverlay } from "@/components/PhoneOverlay";
import { ShopModal, type ShopMode } from "@/components/ShopModal";
import { formatSom } from "@/data/toshkentData";
import { gameAudio } from "@/engine/audioSystem";
import { GameEngine } from "@/engine/GameEngine";
import type { GameHudState } from "@/types/game";

export function ToshkentGame() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [hud, setHud] = useState<GameHudState | null>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneStartApp, setPhoneStartApp] = useState<
    "home" | "calls" | "taxi" | "map" | "transit" | "business" | "bag"
  >("home");
  const [shopModal, setShopModal] = useState<{
    mode: ShopMode;
    targetId?: string;
  } | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new GameEngine(
      el,
      (nextHud) => setHud(nextHud),
      (kind, payload) => {
        if (
          kind === "autosalon" ||
          kind === "bozor" ||
          kind === "market" ||
          kind === "clothing" ||
          kind === "bandit" ||
          kind === "business" ||
          kind === "interior_wardrobe" ||
          kind === "interior_fridge"
        ) {
          setShopModal({ mode: kind, targetId: payload });
        } else if (kind === "metro") {
          setPhoneStartApp("transit");
          setPhoneOpen(true);
        } else if (kind === "city" || kind === "teleminora" || kind === "airport") {
          engineRef.current?.addSpeechLog(
            "Toshkent City",
            `${
              kind === "teleminora"
                ? "Toshkent Teleminorasi (375m) oldidasiz!"
                : kind === "airport"
                  ? "Toshkent Xalqaro Aeroportidasiz!"
                  : "Toshkent City markazidasiz!"
            }`,
          );
        }
      },
    );
    engineRef.current = engine;

    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "p") {
        setPhoneStartApp("home");
        setPhoneOpen((p) => !p);
      } else if (e.key.toLowerCase() === "m") {
        setPhoneStartApp("map");
        setPhoneOpen((p) => !p);
      } else if (e.key === "Escape") {
        setPhoneOpen(false);
        setShopModal(null);
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    gameAudio.muted = next;
    setMuted(next);
  };

  const formatClock = (tod: number) => {
    const h = Math.floor(tod) % 24;
    const m = Math.floor((tod - Math.floor(tod)) * 60);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050811]">
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* 3D Floating Speech Bubbles above Friends */}
      {hud?.friendBubbles.map(
        (b) =>
          b.visible && (
            <div
              key={b.id}
              style={{ left: b.screenX, top: b.screenY }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full pb-2"
            >
              <div className="max-w-[230px] rounded-2xl border border-sky-400/50 bg-slate-950/90 px-3 py-2 text-xs text-white shadow-xl backdrop-blur">
                <p className="text-[10px] font-bold text-sky-400">{b.name}</p>
                <p className="leading-snug">{b.text}</p>
              </div>
            </div>
          ),
      )}

      {hud && (
        <>
          {/* Top-Left Title, Location & Controls Guide */}
          <div className="pointer-events-none absolute top-4 left-4 z-30 flex flex-col gap-2">
            <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-slate-700/80 bg-slate-950/85 px-3.5 py-2 shadow-xl backdrop-blur">
              <span className="text-lg">🇺🇿</span>
              <div>
                <h1 className="text-sm font-extrabold tracking-tight text-white">
                  TOSHKENT CITY: OPEN WORLD
                </h1>
                <p className="text-[10px] text-sky-300">
                  {hud.scene === "apartment"
                    ? "🏠 Uyim (7-qavat) • Mebel & Krovat"
                    : hud.inVehicle
                      ? `🚗 ${hud.vehicleName} • ${hud.speedKmh} km/soat`
                      : "🚶 Piyoda • Boshqarish: WASD + Sichqoncha"}
                </p>
              </div>
            </div>

            {/* Speech / Event Feed */}
            {hud.speechLog.length > 0 && (
              <div className="flex max-w-[310px] flex-col gap-1">
                {hud.speechLog.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-700/60 bg-slate-950/75 px-3 py-1.5 text-[11px] text-slate-100 backdrop-blur"
                  >
                    <span className="font-bold text-sky-400">{item.speaker}: </span>
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top-Right GTA Stats & Graphics Bar */}
          <div className="absolute top-4 right-4 z-30 flex flex-col items-end gap-2">
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  engineRef.current?.setGraphicsMode(
                    hud.graphics === "ultra4k" ? "high" : "ultra4k",
                  )
                }
                className="flex items-center gap-1 rounded-xl border border-amber-400/40 bg-slate-950/85 px-2.5 py-1.5 text-[11px] font-bold text-amber-300 backdrop-blur hover:bg-slate-900"
                title="Grafika sifati"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {hud.graphics === "ultra4k" ? "ULTRA 4K" : "HIGH"}
              </button>

              <button
                type="button"
                onClick={() => engineRef.current?.toggleDayNight()}
                className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950/85 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 backdrop-blur hover:bg-slate-900"
              >
                {hud.timeOfDay >= 6 && hud.timeOfDay < 19 ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-400" />
                )}
                {formatClock(hud.timeOfDay)}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="rounded-xl border border-slate-700 bg-slate-950/85 p-1.5 text-slate-200 backdrop-blur hover:bg-slate-900"
                title="Ovoz"
              >
                {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPhoneStartApp("home");
                  setPhoneOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg hover:bg-sky-500"
              >
                <Phone className="h-3.5 w-3.5" />
                Telefon (P)
              </button>
            </div>

            <div className="w-[220px] rounded-2xl border border-slate-700/80 bg-slate-950/85 p-3 shadow-xl backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Pul:</span>
                <span className="text-sm font-extrabold text-emerald-400">
                  {formatSom(hud.money)}
                </span>
              </div>

              {hud.wantedStars > 0 && (
                <div className="mt-1 flex items-center justify-between text-xs font-bold text-rose-400">
                  <span>YPX Qidiruv:</span>
                  <span>{"★".repeat(hud.wantedStars)}</span>
                </div>
              )}

              <div className="mt-2 space-y-1.5 text-[10px]">
                <div>
                  <div className="mb-0.5 flex justify-between text-slate-300">
                    <span>Jon</span>
                    <span>{Math.round(hud.hp)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${hud.hp}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-0.5 flex justify-between text-slate-300">
                    <span>To&apos;qlik (Ro&apos;zg&apos;or)</span>
                    <span>{Math.round(hud.hunger)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${hud.hunger}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {hud.activeMission && (
              <div className="w-[220px] rounded-xl border border-amber-400/50 bg-amber-500/15 p-2.5 text-xs text-amber-200 backdrop-blur">
                <p className="font-bold">🎯 {hud.activeMission.def.title}</p>
                <p className="text-[10px] opacity-90">
                  Mukofot: +{formatSom(hud.activeMission.def.reward)}
                </p>
              </div>
            )}
          </div>

          {/* Bottom-Left Minimap + "Uyga yo'l" Button right beside it */}
          {hud.scene === "outside" && (
            <div className="absolute bottom-4 left-4 z-30">
              <Minimap
                playerX={hud.playerX}
                playerZ={hud.playerZ}
                playerYaw={hud.playerYaw}
                gpsTarget={hud.gpsTarget}
                onRouteHome={() => engineRef.current?.routeHome()}
                onOpenFullMap={() => {
                  setPhoneStartApp("map");
                  setPhoneOpen(true);
                }}
                onClearGps={() => engineRef.current?.setGpsTarget(null)}
              />
            </div>
          )}

          {/* Center-Bottom Interactive Prompt */}
          {hud.nearbyPrompt && (
            <div className="absolute bottom-24 left-1/2 z-30 -translate-x-1/2">
              <button
                type="button"
                onClick={() => engineRef.current?.triggerNearestInteraction()}
                className="flex items-center gap-2 rounded-2xl border border-emerald-400/60 bg-slate-950/90 px-4 py-2.5 text-xs font-bold text-white shadow-2xl backdrop-blur transition hover:scale-105"
              >
                <span className="rounded-md bg-emerald-500 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
                  {hud.nearbyPrompt.actionKey}
                </span>
                <span>{hud.nearbyPrompt.label}</span>
              </button>
            </div>
          )}

          {/* Bottom-Right Vehicle / Quick Action Buttons */}
          <div className="absolute right-4 bottom-4 z-30 flex flex-col items-end gap-2">
            {hud.inVehicle && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => gameAudio.playHorn()}
                  className="flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 shadow"
                >
                  <Megaphone className="h-4 w-4" />
                  Signal (H)
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.triggerNearestInteraction()}
                  className="flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white shadow"
                >
                  <Car className="h-4 w-4" />
                  Tushish (E)
                </button>
              </div>
            )}

            <div className="rounded-xl border border-slate-700/70 bg-slate-950/80 px-3 py-1.5 text-[10px] text-slate-300 backdrop-blur">
              WASD: Yurish/Haydash • Shift: Yugurish • E: Kirish/Minish • P: Telefon • M: Xarita
            </div>
          </div>

          {/* Elevator Modal */}
          {hud.scene === "elevator" && (
            <ElevatorModal
              currentFloor={hud.elevatorFloor}
              onSelectFloor={(f) => engineRef.current?.selectElevatorFloor(f)}
            />
          )}

          {/* Phone Overlay */}
          {phoneOpen && (
            <PhoneOverlay
              hud={hud}
              initialApp={phoneStartApp}
              onClose={() => setPhoneOpen(false)}
              onRouteTo={(name, x, z) => engineRef.current?.setGpsTarget({ name, x, z })}
              onRouteHome={() => engineRef.current?.routeHome()}
              onCallFriend={(id) => engineRef.current?.callFriend(id) ?? null}
              onHangUpFriend={(name, bye) => engineRef.current?.hangUpFriend(name, bye)}
              onTaxiTo={(id) =>
                engineRef.current?.takeTaxiTo(id) ?? { ok: false, msg: "Xato" }
              }
              onRideTransit={(x, z, label, fare) =>
                engineRef.current?.rideTransitTo(x, z, label, fare)
              }
              onBuildBusiness={(id) =>
                engineRef.current?.buildOrUpgradeBusiness(id) ?? {
                  ok: false,
                  msg: "Xato",
                }
              }
              onCollectIncome={() => engineRef.current?.collectBusinessIncome() ?? 0}
              onStartMission={(def) => engineRef.current?.startMission(def)}
              onEatGrocery={(id, h, hp, label) =>
                engineRef.current?.eatGrocery(id, h, hp, label) ?? false
              }
            />
          )}

          {/* Shops / Interior Wardrobe / Fridge / Businesses Modal */}
          {shopModal && (
            <ShopModal
              mode={shopModal.mode}
              targetId={shopModal.targetId}
              hud={hud}
              onClose={() => setShopModal(null)}
              onBuyCar={(id) =>
                engineRef.current?.buyCar(id) ?? { ok: false, msg: "Xato" }
              }
              onBuyOrEquipOutfit={(id) =>
                engineRef.current?.buyOrEquipOutfit(id) ?? { ok: false, msg: "Xato" }
              }
              onBuyGrocery={(id, price, label) =>
                engineRef.current?.buyGrocery(id, price, label) ?? {
                  ok: false,
                  msg: "Xato",
                }
              }
              onEatGrocery={(id, h, hp, label) =>
                engineRef.current?.eatGrocery(id, h, hp, label) ?? false
              }
              onBuildBusiness={(id) =>
                engineRef.current?.buildOrUpgradeBusiness(id) ?? {
                  ok: false,
                  msg: "Xato",
                }
              }
              onCollectIncome={() => engineRef.current?.collectBusinessIncome() ?? 0}
              onStartMission={(def) => engineRef.current?.startMission(def)}
              onClearWanted={() => engineRef.current?.clearWantedWithFine() ?? false}
            />
          )}
        </>
      )}
    </div>
  );
}
