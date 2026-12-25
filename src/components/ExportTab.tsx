"use client";

import React from "react";
import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { ExportFormat, ExportScale, ExportSettings } from "@/types/tweet";

interface ExportTabProps {
  settings: ExportSettings;
  onChange: (next: ExportSettings) => void;
  onDownload: (formatOverride?: ExportFormat) => void;
  onCopy: () => void;
  onReset: () => void;
  isExporting: boolean;
  justCopied: boolean;
}

const SCALE_OPTIONS: { value: ExportScale; label: string; desc: string }[] = [
  { value: 1, label: "1x", desc: "استاندارد" },
  { value: 2, label: "2x", desc: "وضوح بالا (پیشنهادی)" },
  { value: 3, label: "3x", desc: "فوق‌العاده شارپ" },
];

export function ExportTab({
  settings,
  onChange,
  onDownload,
  onCopy,
  onReset,
  isExporting,
  justCopied,
}: ExportTabProps) {
  return (
    <div className="space-y-5">
      {/* Scale */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          کیفیت و مقیاس خروجی
        </label>
        <div className="grid grid-cols-3 gap-2">
          {SCALE_OPTIONS.map((opt) => {
            const active = settings.scale === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...settings, scale: opt.value })}
                className={`rounded-xl border p-2.5 text-center transition cursor-pointer ${
                  active
                    ? "border-sky-500 bg-sky-50 text-sky-700 ring-1 ring-sky-500/30 dark:border-sky-500 dark:bg-sky-950/40 dark:text-sky-300"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                <div dir="ltr" className="text-sm font-bold">
                  {opt.label}
                </div>
                <div className="mt-0.5 text-[10px] opacity-80">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
        <button
          type="button"
          disabled={isExporting}
          onClick={() => onDownload("png")}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-sky-600 disabled:opacity-60 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>دانلود با فرمت PNG ({settings.scale}x)</span>
        </button>

        <button
          type="button"
          disabled={isExporting}
          onClick={() => onDownload("webp")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-800/60 bg-emerald-950/35 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-950/60 disabled:opacity-60 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>دانلود با فرمت WebP کم‌حجم ({settings.scale}x)</span>
        </button>

        <button
          type="button"
          disabled={isExporting}
          onClick={() => onDownload("jpeg")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>دانلود با فرمت JPEG ({settings.scale}x)</span>
        </button>

        <button
          type="button"
          disabled={isExporting}
          onClick={onCopy}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
        >
          {justCopied ? (
            <>
              <Check className="h-4 w-4 text-emerald-500" />
              <span>در کلیپ‌بورد کپی شد</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>کپی تصویر در کلیپ‌بورد</span>
            </>
          )}
        </button>
      </div>

      {/* Reset */}
      <div className="pt-3 border-t border-slate-200/70 dark:border-zinc-800">
        <button
          type="button"
          onClick={onReset}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/60 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>بازنشانی کامل به حالت پیش‌فرض</span>
        </button>
      </div>
    </div>
  );
}
