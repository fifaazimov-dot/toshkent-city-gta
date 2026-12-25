"use client";

import React, { useState } from "react";
import { Check, X } from "lucide-react";
import {
  BUSINESS_TEMPLATES,
  GROCERIES,
  MISSIONS,
  OUTFITS,
  UZBEK_CARS,
  formatSom,
} from "@/data/toshkentData";
import type { GameHudState, MissionDef } from "@/types/game";

export type ShopMode =
  | "autosalon"
  | "bozor"
  | "market"
  | "clothing"
  | "interior_wardrobe"
  | "interior_fridge"
  | "bandit"
  | "business";

interface ShopModalProps {
  mode: ShopMode;
  targetId?: string;
  hud: GameHudState;
  onClose: () => void;
  onBuyCar: (carId: string) => { ok: boolean; msg: string };
  onBuyOrEquipOutfit: (outfitId: string) => { ok: boolean; msg: string };
  onBuyGrocery: (id: string, price: number, label: string) => { ok: boolean; msg: string };
  onEatGrocery: (id: string, hunger: number, hp: number, label: string) => boolean;
  onBuildBusiness: (bizId: string) => { ok: boolean; msg: string };
  onCollectIncome: () => number;
  onStartMission: (def: MissionDef) => void;
  onClearWanted: () => boolean;
}

export function ShopModal({
  mode,
  targetId,
  hud,
  onClose,
  onBuyCar,
  onBuyOrEquipOutfit,
  onBuyGrocery,
  onEatGrocery,
  onBuildBusiness,
  onCollectIncome,
  onStartMission,
  onClearWanted,
}: ShopModalProps) {
  const [status, setStatus] = useState("");

  const titles: Record<ShopMode, string> = {
    autosalon: "🚗 UzAuto Avtosalon (O'zbek Mashinalari)",
    bozor: "🛒 Chorsu Bozori (Ro'zg'or)",
    market: "🏪 Korzinka 24/7 Magazin",
    clothing: "👕 Moda Toshkent (Kiyim Do'koni)",
    interior_wardrobe: "👔 Uy Kiyim Javoni",
    interior_fridge: "🧊 Uy Muzlatgichi",
    bandit: "🕶️ Qora Bozor & Banditlik",
    business: "💼 Biznes Boshqaruvi",
  };

  const groceriesFiltered =
    mode === "bozor"
      ? GROCERIES.filter((g) => g.source === "bozor")
      : mode === "market"
        ? GROCERIES.filter((g) => g.source === "market")
        : GROCERIES;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold">{titles[mode]}</h2>
            <p className="text-xs font-semibold text-emerald-400">
              Balansingiz: {formatSom(hud.money)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {status && (
          <div className="mb-3 rounded-xl bg-sky-500/20 px-3 py-2 text-xs text-sky-200">
            {status}
          </div>
        )}

        {mode === "autosalon" && (
          <div className="space-y-2.5">
            {UZBEK_CARS.map((car) => {
              const owned = hud.ownedCars.includes(car.id);
              const active = hud.activeCarId === car.id;
              return (
                <div
                  key={car.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div>
                    <p className="text-sm font-bold">{car.name}</p>
                    <p className="text-[11px] text-slate-400">{car.description}</p>
                    <p className="mt-1 text-xs font-bold text-amber-400">
                      {owned ? "Sizniki" : formatSom(car.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStatus(onBuyCar(car.id).msg)}
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      active
                        ? "bg-emerald-600 text-white"
                        : owned
                          ? "bg-sky-600 text-white"
                          : "bg-amber-500 text-slate-950 hover:bg-amber-400"
                    }`}
                  >
                    {active ? "Chaqirish" : owned ? "Tanlash" : "Sotib olish"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {(mode === "clothing" || mode === "interior_wardrobe") && (
          <div className="space-y-2.5">
            {OUTFITS.filter(
              (o) => mode === "clothing" || hud.ownedOutfits.includes(o.id),
            ).map((outfit) => {
              const owned = hud.ownedOutfits.includes(outfit.id);
              const equipped = hud.activeOutfitId === outfit.id;
              return (
                <div
                  key={outfit.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-9 w-9 rounded-xl border border-white/20"
                      style={{ backgroundColor: outfit.shirtColor }}
                    />
                    <div>
                      <p className="text-sm font-bold">{outfit.name}</p>
                      <p className="text-[11px] text-slate-400">{outfit.description}</p>
                      <p className="text-xs font-semibold text-pink-400">
                        {owned ? "Sotib olingan" : formatSom(outfit.price)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStatus(onBuyOrEquipOutfit(outfit.id).msg)}
                    className={`flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      equipped
                        ? "bg-emerald-600 text-white"
                        : "bg-pink-600 text-white hover:bg-pink-500"
                    }`}
                  >
                    {equipped && <Check className="h-3.5 w-3.5" />}
                    {equipped ? "Kiyilgan" : owned ? "Kiyish" : "Olish"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {(mode === "bozor" || mode === "market" || mode === "interior_fridge") && (
          <div className="space-y-2.5">
            {groceriesFiltered.map((g) => {
              const qty = hud.groceries[g.id] ?? 0;
              return (
                <div
                  key={g.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                >
                  <div>
                    <p className="text-sm font-bold">
                      {g.emoji} {g.name}{" "}
                      <span className="text-xs text-sky-400">(Sizda: {qty})</span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      +{g.hungerRestore}% to&apos;qlik • +{g.hpRestore} jon
                    </p>
                    {mode !== "interior_fridge" && (
                      <p className="text-xs font-bold text-emerald-400">
                        {formatSom(g.price)}
                      </p>
                    )}
                  </div>
                  {mode === "interior_fridge" ? (
                    <button
                      type="button"
                      disabled={qty <= 0}
                      onClick={() => {
                        if (onEatGrocery(g.id, g.hungerRestore, g.hpRestore, g.name)) {
                          setStatus(`${g.name} yedingiz!`);
                        }
                      }}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold disabled:opacity-40"
                    >
                      Yeyish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setStatus(onBuyGrocery(g.id, g.price, g.name).msg)
                      }
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold hover:bg-emerald-500"
                    >
                      Sotib olish
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {mode === "bandit" && (
          <div className="space-y-3">
            {hud.wantedStars > 0 && (
              <div className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/15 p-3">
                <div>
                  <p className="text-xs font-bold text-rose-300">
                    YPX Qidiruvi: {"★".repeat(hud.wantedStars)}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Jarimani to&apos;lab qutulishingiz mumkin
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!onClearWanted()) setStatus("Jarima uchun pul yetarli emas.");
                    else setStatus("Qidiruv bekor qilindi!");
                  }}
                  className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold"
                >
                  To&apos;lash ({formatSom(hud.wantedStars * 150000)})
                </button>
              </div>
            )}

            {MISSIONS.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">{m.title}</p>
                  <span className="text-xs font-bold text-amber-400">
                    +{formatSom(m.reward)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{m.description}</p>
                <button
                  type="button"
                  onClick={() => {
                    onStartMission(m);
                    onClose();
                  }}
                  className={`mt-2.5 w-full rounded-xl py-2 text-xs font-bold ${
                    m.type === "bandit"
                      ? "bg-rose-600 hover:bg-rose-500"
                      : "bg-sky-600 hover:bg-sky-500"
                  }`}
                >
                  Topshiriqni olish
                </button>
              </div>
            ))}
          </div>
        )}

        {mode === "business" && (
          <div className="space-y-3">
            {BUSINESS_TEMPLATES.filter((b) => !targetId || b.id === targetId).map(
              (tpl) => {
                const st = hud.businesses[tpl.id] ?? {
                  id: tpl.id,
                  level: 0,
                  storedIncome: 0,
                };
                const nextCost =
                  st.level === 0
                    ? tpl.buildCost
                    : st.level < 3
                      ? tpl.upgradeCosts[st.level - 1]
                      : null;
                return (
                  <div
                    key={tpl.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold">{tpl.name}</p>
                      <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-400">
                        Daraja {st.level}/3
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{tpl.description}</p>
                    {st.level > 0 && (
                      <p className="mt-2 text-xs text-sky-300">
                        Daromad: {formatSom(tpl.incomePerMin[st.level - 1])} / daq •
                        Kassada: {formatSom(st.storedIncome)}
                      </p>
                    )}
                    <div className="mt-3 flex gap-2">
                      {st.storedIncome > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setStatus(`+${formatSom(onCollectIncome())} olindi!`)
                          }
                          className="flex-1 rounded-xl bg-sky-600 py-2 text-xs font-bold"
                        >
                          Pulni yig&apos;ish
                        </button>
                      )}
                      {nextCost && (
                        <button
                          type="button"
                          onClick={() => setStatus(onBuildBusiness(tpl.id).msg)}
                          className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold"
                        >
                          {st.level === 0 ? "Noldan ochish" : "Rivojlantirish"} (
                          {formatSom(nextCost)})
                        </button>
                      )}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        )}
      </div>
    </div>
  );
}
