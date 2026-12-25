"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Car,
  Home,
  MapPin,
  Phone,
  PhoneOff,
  ShoppingBag,
  TrainFront,
  X,
} from "lucide-react";
import {
  BUS_ROUTES,
  BUSINESS_TEMPLATES,
  FRIENDS_DATA,
  GROCERIES,
  LANDMARKS,
  METRO_STATIONS,
  MISSIONS,
  WORLD_HALF_SIZE,
  formatSom,
} from "@/data/toshkentData";
import type { GameHudState, MissionDef } from "@/types/game";

type PhoneApp = "home" | "calls" | "taxi" | "map" | "transit" | "business" | "bag";

interface PhoneOverlayProps {
  hud: GameHudState;
  initialApp?: PhoneApp;
  onClose: () => void;
  onRouteTo: (name: string, x: number, z: number) => void;
  onRouteHome: () => void;
  onCallFriend: (friendId: string) => {
    name: string;
    role: string;
    line: string;
    goodbye: string;
  } | null;
  onHangUpFriend: (name: string, goodbye: string) => void;
  onTaxiTo: (landmarkId: string) => { ok: boolean; msg: string };
  onRideTransit: (x: number, z: number, label: string, fare: number) => void;
  onBuildBusiness: (bizId: string) => { ok: boolean; msg: string };
  onCollectIncome: () => number;
  onStartMission: (def: MissionDef) => void;
  onEatGrocery: (id: string, hunger: number, hp: number, label: string) => boolean;
}

function getCountdownSec(intervalSec: number, offsetSec: number, nowSec: number): number {
  const mod = (nowSec + offsetSec) % intervalSec;
  return Math.max(1, intervalSec - mod);
}

function fmtSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function PhoneOverlay({
  hud,
  initialApp = "home",
  onClose,
  onRouteTo,
  onRouteHome,
  onCallFriend,
  onHangUpFriend,
  onTaxiTo,
  onRideTransit,
  onBuildBusiness,
  onCollectIncome,
  onStartMission,
  onEatGrocery,
}: PhoneOverlayProps) {
  const [app, setApp] = useState<PhoneApp>(initialApp);
  const [activeCall, setActiveCall] = useState<{
    name: string;
    role: string;
    line: string;
    goodbye: string;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const t = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const formatGameClock = (tod: number) => {
    const h = Math.floor(tod) % 24;
    const m = Math.floor((tod - Math.floor(tod)) * 60);
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const totalStoredIncome = Object.values(hud.businesses).reduce(
    (s, b) => s + b.storedIncome,
    0,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative flex h-[620px] w-[360px] flex-col overflow-hidden rounded-[38px] border-4 border-slate-700 bg-slate-950 text-white shadow-2xl">
        {/* Phone Top Notch / Status Bar */}
        <div className="flex items-center justify-between bg-slate-900 px-5 pt-3 pb-2 text-[11px] font-semibold text-slate-300">
          <span>{formatGameClock(hud.timeOfDay)} • Ucell 5G</span>
          <div className="h-3.5 w-20 rounded-full bg-black" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
            aria-label="Telefonni yopish"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* App Header */}
        {app !== "home" && (
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/70 px-4 py-2">
            <button
              type="button"
              onClick={() => {
                setApp("home");
                setNotice("");
              }}
              className="text-xs font-semibold text-sky-400 hover:underline"
            >
              ← Asosiy ekran
            </button>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              {app === "calls"
                ? "Do'stlar"
                : app === "taxi"
                  ? "Toshkent Taxi"
                  : app === "map"
                    ? "Katta Xarita"
                    : app === "transit"
                      ? "Metro & Avtobus"
                      : app === "business"
                        ? "Biznes & Ishlar"
                        : "Ro'zg'or & Sumka"}
            </span>
          </div>
        )}

        {/* Phone Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {notice && (
            <div className="mb-3 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs text-emerald-300">
              {notice}
            </div>
          )}

          {app === "home" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-700 p-4 shadow-lg">
                <p className="text-[11px] uppercase tracking-wider text-sky-100/80">
                  Balans
                </p>
                <p className="mt-0.5 text-xl font-extrabold">{formatSom(hud.money)}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-sky-100">
                  <span>Mashina: {hud.ownedCars.length} ta</span>
                  <span>Kiyim: {hud.ownedOutfits.length} ta</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "calls" as const, label: "Qo'ng'iroq", icon: Phone, bg: "bg-emerald-500" },
                  { id: "taxi" as const, label: "Taxi", icon: Car, bg: "bg-amber-500" },
                  { id: "map" as const, label: "Xarita", icon: MapPin, bg: "bg-sky-500" },
                  { id: "transit" as const, label: "Metro/Bus", icon: TrainFront, bg: "bg-indigo-500" },
                  { id: "business" as const, label: "Biznes", icon: Briefcase, bg: "bg-purple-500" },
                  { id: "bag" as const, label: "Ro'zg'or", icon: ShoppingBag, bg: "bg-rose-500" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setApp(item.id)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl bg-slate-900/90 p-3 transition hover:bg-slate-800"
                    >
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.bg} text-white shadow`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[11px] font-medium text-slate-200">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onRouteHome();
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-xs font-bold text-white shadow hover:bg-emerald-500"
              >
                <Home className="h-4 w-4" />
                Uyga yo&apos;l ko&apos;rsatish
              </button>
            </div>
          )}

          {app === "calls" && (
            <div className="space-y-3">
              {activeCall ? (
                <div className="rounded-2xl border border-emerald-500/40 bg-slate-900 p-4 text-center">
                  <div className="mx-auto mb-2 flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-emerald-500 text-lg font-bold">
                    {activeCall.name[0]}
                  </div>
                  <p className="text-base font-bold">{activeCall.name}</p>
                  <p className="text-[11px] text-emerald-400">{activeCall.role} • Aloqada</p>
                  <div className="mt-3 rounded-xl bg-slate-800 p-3 text-left text-xs leading-relaxed text-slate-100">
                    &ldquo;{activeCall.line}&rdquo;
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const f = FRIENDS_DATA.find((x) => x.name === activeCall.name);
                        if (f) {
                          const next = onCallFriend(f.id);
                          if (next) setActiveCall(next);
                        }
                      }}
                      className="flex-1 rounded-xl bg-sky-600 py-2.5 text-xs font-semibold hover:bg-sky-500"
                    >
                      Yana hazil ayt!
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onHangUpFriend(activeCall.name, activeCall.goodbye);
                        setActiveCall(null);
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold hover:bg-rose-500"
                    >
                      <PhoneOff className="h-4 w-4" />
                      Xayrlashish
                    </button>
                  </div>
                </div>
              ) : (
                FRIENDS_DATA.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between rounded-2xl bg-slate-900 p-3"
                  >
                    <div>
                      <p className="text-sm font-bold">{f.name}</p>
                      <p className="text-[11px] text-slate-400">{f.role}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onRouteTo(f.name, f.x, f.z);
                          onClose();
                        }}
                        className="rounded-xl bg-slate-800 px-2.5 py-2 text-[11px] text-sky-400 hover:bg-slate-700"
                      >
                        GPS
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onCallFriend(f.id);
                          if (res) setActiveCall(res);
                        }}
                        className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold hover:bg-emerald-500"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Qo&apos;ng&apos;iroq
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {app === "taxi" && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-400">
                Chevrolet Cobalt taksisi 25 000 so&apos;mga istalgan joyga olib boradi:
              </p>
              {LANDMARKS.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    const res = onTaxiTo(lm.id);
                    setNotice(res.msg);
                    if (res.ok) onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-xl bg-slate-900 px-3 py-2.5 text-left transition hover:bg-slate-800"
                >
                  <div>
                    <p className="text-xs font-semibold">
                      {lm.icon} {lm.name}
                    </p>
                    <p className="text-[10px] text-slate-400">{lm.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-300">
                    25 000
                  </span>
                </button>
              ))}
            </div>
          )}

          {app === "map" && (
            <div className="space-y-3">
              <div className="relative h-[290px] w-full overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1322]">
                {/* Avenues grid */}
                {[-560, -420, -280, -140, 0, 140, 280, 420, 560].map((v) => {
                  const pct = ((v + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100;
                  return (
                    <React.Fragment key={v}>
                      <div
                        className="absolute right-0 left-0 h-[1px] bg-slate-700/60"
                        style={{ top: `${pct}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-[1px] bg-slate-700/60"
                        style={{ left: `${pct}%` }}
                      />
                    </React.Fragment>
                  );
                })}

                {/* Landmarks clickable pins */}
                {LANDMARKS.map((lm) => {
                  const left = ((lm.x + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100;
                  const top = ((lm.z + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100;
                  return (
                    <button
                      key={lm.id}
                      type="button"
                      title={lm.name}
                      onClick={() => {
                        onRouteTo(lm.name, lm.x, lm.z + 12);
                        setNotice(`GPS belgilandi: ${lm.name}`);
                      }}
                      style={{ left: `${left}%`, top: `${top}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 text-base transition hover:scale-125"
                    >
                      {lm.icon}
                    </button>
                  );
                })}

                {/* Player dot */}
                <div
                  style={{
                    left: `${((hud.playerX + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100}%`,
                    top: `${((hud.playerZ + WORLD_HALF_SIZE) / (WORLD_HALF_SIZE * 2)) * 100}%`,
                  }}
                  className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-sky-400 shadow"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onRouteHome();
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
              >
                <Home className="h-4 w-4" />
                Uyga yo&apos;l (Chilonzor Dom)
              </button>

              <div className="space-y-1">
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => {
                      onRouteTo(lm.name, lm.x, lm.z + 12);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg bg-slate-900 px-3 py-1.5 text-left text-xs hover:bg-slate-800"
                  >
                    <span>
                      {lm.icon} {lm.name}
                    </span>
                    <span className="text-[10px] text-sky-400">GPS →</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {app === "transit" && (
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-bold text-sky-400">
                  🚇 Toshkent Metro Kelish Vaqti (2 000 so&apos;m)
                </p>
                <div className="space-y-1.5">
                  {METRO_STATIONS.map((st) => {
                    const sec = getCountdownSec(st.intervalSec, st.offsetSec, nowSec);
                    return (
                      <div
                        key={st.id}
                        className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2"
                      >
                        <div>
                          <p className="text-xs font-semibold">{st.name}</p>
                          <p className="text-[10px] text-slate-400">{st.line} yo&apos;li</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-400">
                            {fmtSec(sec)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onRideTransit(st.x, st.z, st.name, 2000);
                              onClose();
                            }}
                            className="rounded-lg bg-sky-600 px-2 py-1 text-[10px] font-semibold"
                          >
                            Borish
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-amber-400">
                  🚌 Toshkent Avtobus Raqamlari va Vaqti (2 000 so&apos;m)
                </p>
                <div className="space-y-1.5">
                  {BUS_ROUTES.map((bus) => {
                    const sec = getCountdownSec(bus.intervalSec, bus.offsetSec, nowSec);
                    const stop = bus.waypoints[0];
                    return (
                      <div
                        key={bus.number}
                        className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="shrink-0 rounded-md px-2 py-0.5 text-xs font-extrabold text-white"
                            style={{ backgroundColor: bus.color }}
                          >
                            №{bus.number}
                          </span>
                          <span className="truncate text-[11px] text-slate-200">
                            {bus.title}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-300">
                            {fmtSec(sec)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onRideTransit(stop.x, stop.z, `Avtobus №${bus.number}`, 2000);
                              onClose();
                            }}
                            className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-semibold"
                          >
                            Minish
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {app === "business" && (
            <div className="space-y-4">
              {totalStoredIncome > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const got = onCollectIncome();
                    setNotice(`+${formatSom(got)} yig'ib olindi!`);
                  }}
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow"
                >
                  💰 Kassani yig&apos;ish: +{formatSom(totalStoredIncome)}
                </button>
              )}

              <div>
                <p className="mb-2 text-xs font-bold text-emerald-400">
                  🏗️ Noldan Biznes Ochish
                </p>
                <div className="space-y-2">
                  {BUSINESS_TEMPLATES.map((tpl) => {
                    const st = hud.businesses[tpl.id] ?? { id: tpl.id, level: 0, storedIncome: 0 };
                    const nextCost =
                      st.level === 0
                        ? tpl.buildCost
                        : st.level < 3
                          ? tpl.upgradeCosts[st.level - 1]
                          : null;
                    return (
                      <div key={tpl.id} className="rounded-xl bg-slate-900 p-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold">{tpl.name}</p>
                          <span className="text-[10px] text-sky-400">
                            Daraja {st.level}/3
                          </span>
                        </div>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {tpl.description}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onRouteTo(tpl.name, tpl.x, tpl.z);
                              onClose();
                            }}
                            className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-[10px] text-sky-400"
                          >
                            GPS
                          </button>
                          {nextCost ? (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onBuildBusiness(tpl.id);
                                setNotice(res.msg);
                              }}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[10px] font-bold text-white"
                            >
                              {st.level === 0 ? "Ochish" : "Kengaytirish"} ({formatSom(nextCost)})
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold text-emerald-400">
                              Maksimal!
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-amber-400">
                  💼 Ishlar & Banditlik Topshiriqlari
                </p>
                <div className="space-y-2">
                  {MISSIONS.map((m) => (
                    <div key={m.id} className="rounded-xl bg-slate-900 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">{m.title}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            m.type === "bandit"
                              ? "bg-rose-500/20 text-rose-400"
                              : "bg-emerald-500/20 text-emerald-400"
                          }`}
                        >
                          +{formatSom(m.reward)}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] text-slate-400">{m.description}</p>
                      <button
                        type="button"
                        onClick={() => {
                          onStartMission(m);
                          onClose();
                        }}
                        className="mt-2 w-full rounded-lg bg-sky-600 py-1.5 text-[11px] font-semibold"
                      >
                        Boshlash
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {app === "bag" && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-400">
                Bozor va magazindan olgan ro&apos;zg&apos;or mahsulotlaringiz:
              </p>
              {GROCERIES.map((g) => {
                const qty = hud.groceries[g.id] ?? 0;
                return (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2"
                  >
                    <div>
                      <p className="text-xs font-semibold">
                        {g.emoji} {g.name} <span className="text-sky-400">×{qty}</span>
                      </p>
                      <p className="text-[10px] text-slate-400">
                        +{g.hungerRestore}% to&apos;qlik • +{g.hpRestore} jon
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={qty <= 0}
                      onClick={() => onEatGrocery(g.id, g.hungerRestore, g.hpRestore, g.name)}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold disabled:opacity-35"
                    >
                      Yeyish
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
