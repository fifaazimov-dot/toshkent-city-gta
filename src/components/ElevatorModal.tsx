"use client";

import React from "react";
import { ArrowDown, ArrowUp, BedDouble, DoorOpen } from "lucide-react";

interface ElevatorModalProps {
  currentFloor: number;
  onSelectFloor: (floor: number) => void;
}

export function ElevatorModal({
  currentFloor,
  onSelectFloor,
}: ElevatorModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-2xl">
            🛗
          </div>
          <h2 className="text-lg font-bold">Chilonzor Dom — Lift</h2>
          <p className="text-xs text-slate-400">
            Hozirgi qavat:{" "}
            <span className="font-bold text-emerald-400">{currentFloor}-qavat</span>
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onSelectFloor(7)}
            className="flex w-full items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-600/20 px-4 py-3.5 text-left transition hover:bg-emerald-600/35"
          >
            <div className="flex items-center gap-3">
              <BedDouble className="h-5 w-5 text-emerald-400" />
              <div>
                <p className="text-sm font-bold">7-qavat: Mening Uyim</p>
                <p className="text-[11px] text-slate-300">
                  Krovatlar, mebellar, televizor, muzlatgich
                </p>
              </div>
            </div>
            <ArrowUp className="h-4 w-4 text-emerald-400" />
          </button>

          <button
            type="button"
            onClick={() => onSelectFloor(1)}
            className="flex w-full items-center justify-between rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-3.5 text-left transition hover:bg-slate-800"
          >
            <div className="flex items-center gap-3">
              <DoorOpen className="h-5 w-5 text-sky-400" />
              <div>
                <p className="text-sm font-bold">1-qavat: Ko&apos;chaga chiqish</p>
                <p className="text-[11px] text-slate-400">
                  Toshkent City, do&apos;stlar va mashinalar
                </p>
              </div>
            </div>
            <ArrowDown className="h-4 w-4 text-sky-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
