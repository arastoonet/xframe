"use client";

import React, { useRef } from "react";
import { AlignLeft, AlignRight, Sparkles, Trash2, Upload } from "lucide-react";
import { FONT_OPTIONS } from "@/data/presets";
import {
  CustomFontData,
  TextDirectionMode,
  TypographySettings,
} from "@/types/tweet";
import { fileToDataUrl } from "@/utils/direction";

interface TypographyTabProps {
  settings: TypographySettings;
  onChange: (next: TypographySettings) => void;
  customFont: CustomFontData | null;
  onCustomFontChange: (font: CustomFontData | null) => void;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

const WEIGHT_OPTIONS = [
  { value: 400, label: "معمولی" },
  { value: 500, label: "متوسط" },
  { value: 600, label: "نیمه‌ضخیم" },
  { value: 700, label: "ضخیم" },
  { value: 800, label: "خیلی ضخیم" },
];

const DIRECTION_OPTIONS: {
  id: TextDirectionMode;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: "auto", label: "خودکار", icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: "rtl", label: "راست‌به‌چپ", icon: <AlignRight className="h-3.5 w-3.5" /> },
  { id: "ltr", label: "چپ‌به‌راست", icon: <AlignLeft className="h-3.5 w-3.5" /> },
];

export function TypographyTab({
  settings,
  onChange,
  customFont,
  onCustomFontChange,
  onNotify,
}: TypographyTabProps) {
  const fontFileRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof TypographySettings>(
    key: K,
    value: TypographySettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  const handleFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const formatMap: Record<string, string> = {
      woff2: "woff2",
      woff: "woff",
      ttf: "truetype",
      otf: "opentype",
    };

    const format = formatMap[ext];
    if (!format) {
      onNotify(
        "error",
        "فرمت فونت پشتیبانی نمی‌شود. لطفاً فایل .woff2، .woff، .ttf یا .otf انتخاب کنید."
      );
      e.target.value = "";
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      const familyName = "XFrameCustomFont";
      const displayName = file.name.replace(/\.[^.]+$/, "");

      const fontFace = new FontFace(familyName, `url(${dataUrl})`);
      const loaded = await fontFace.load();
      document.fonts.add(loaded);

      onCustomFontChange({
        name: displayName,
        familyName,
        dataUrl,
        format,
      });
      onChange({ ...settings, fontFamily: "custom" });
      onNotify("success", `فونت «${displayName}» بارگذاری و فعال شد.`);
    } catch {
      onNotify("error", "بارگذاری فونت ناموفق بود. لطفاً فایل معتبری انتخاب کنید.");
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-5">
      {/* Direction Selector */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          جهت متن و چیدمان کارت
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {DIRECTION_OPTIONS.map((opt) => {
            const active = settings.direction === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => update("direction", opt.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[11.5px] font-semibold transition cursor-pointer ${
                  active
                    ? "border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-950/40 dark:text-sky-300"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
          در حالت «خودکار»، جهت کارت بر اساس زبان متن توییت (فارسی یا انگلیسی) تشخیص داده می‌شود.
        </p>
      </div>

      {/* Font Family Selector with live preview */}
      <div className="space-y-2 border-t border-slate-200/70 pt-4 dark:border-zinc-800">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          انتخاب فونت (پیش‌نمایش زنده)
        </label>

        {/* Custom Font Uploader */}
        <div className="rounded-xl border border-dashed border-[#2f3336] bg-[#16181c]/70 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => fontFileRef.current?.click()}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2f3336] bg-black px-3 py-2 text-xs font-semibold text-[#e7e9ea] transition hover:border-[#1d9bf0] hover:text-[#1d9bf0] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{customFont ? "تغییر فونت دلخواه" : "آپلود فونت دلخواه"}</span>
            </button>
            {customFont && (
              <button
                type="button"
                onClick={() => {
                  onCustomFontChange(null);
                  if (settings.fontFamily === "custom") {
                    update("fontFamily", "vazirmatn");
                  }
                }}
                title="حذف فونت آپلودشده"
                className="inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg border border-rose-900/60 bg-rose-950/30 text-rose-400 transition hover:bg-rose-950/60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <input
            ref={fontFileRef}
            type="file"
            accept=".woff2,.woff,.ttf,.otf,font/woff2,font/woff,font/ttf,font/otf"
            onChange={handleFontUpload}
            className="hidden"
          />
          {customFont ? (
            <button
              type="button"
              onClick={() => update("fontFamily", "custom")}
              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-start transition cursor-pointer ${
                settings.fontFamily === "custom"
                  ? "border-[#1d9bf0] bg-[#1d9bf0]/10"
                  : "border-[#2f3336] bg-black/60 hover:border-[#71767b]"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div
                  style={{ fontFamily: `'${customFont.familyName}', sans-serif` }}
                  className="truncate text-xs font-bold text-[#e7e9ea]"
                >
                  {customFont.name}
                </div>
                <p
                  style={{ fontFamily: `'${customFont.familyName}', sans-serif` }}
                  className="truncate text-[11px] text-[#71767b]"
                >
                  پیش‌نمایش فونت بارگذاری‌شده شما
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-[#1d9bf0]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#1d9bf0]">
                فونت شما
              </span>
            </button>
          ) : (
            <p className="text-center text-[10.5px] text-[#71767b]">
              پشتیبانی از فرمت‌های{" "}
              <code dir="ltr" className="font-mono text-[#e7e9ea]">
                .woff2 / .woff / .ttf / .otf
              </code>
            </p>
          )}
        </div>

        <div className="space-y-1.5 max-h-[260px] overflow-y-auto thin-scroll pe-1">
          {FONT_OPTIONS.map((font) => {
            const active = settings.fontFamily === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() => update("fontFamily", font.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start transition cursor-pointer ${
                  active
                    ? "border-sky-500 bg-sky-50/70 ring-1 ring-sky-500/30 dark:border-sky-500 dark:bg-sky-950/40"
                    : "border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      style={{ fontFamily: font.familyCss }}
                      className="text-sm font-bold text-slate-900 dark:text-zinc-100"
                    >
                      {font.labelFa}
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      {font.labelEn}
                    </span>
                  </div>
                  <p
                    style={{ fontFamily: font.familyCss }}
                    className="mt-0.5 truncate text-[11.5px] text-slate-500 dark:text-zinc-400"
                  >
                    {font.sampleText}
                  </p>
                </div>

                {font.badge && (
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      font.isLocal
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        : "bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {font.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
          فونت <strong className="font-semibold">آراد (Arad)</strong> به‌صورت محلی همراه پروژه ارائه شده است. برای سایر فونت‌های دلخواه، از دکمه «آپلود فونت دلخواه» در بالای لیست استفاده کنید.
        </p>
      </div>

      {/* Size & Line Height Sliders */}
      <div className="space-y-4 border-t border-slate-200/70 pt-4 dark:border-zinc-800">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              اندازه فونت
            </span>
            <span dir="ltr" className="tabular-nums text-slate-500 dark:text-zinc-400">
              {settings.fontSize}px
            </span>
          </div>
          <input
            type="range"
            min={13}
            max={28}
            value={settings.fontSize}
            onChange={(e) => update("fontSize", Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              فاصله خطوط (Line Height)
            </span>
            <span dir="ltr" className="tabular-nums text-slate-500 dark:text-zinc-400">
              {settings.lineHeight.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={1.25}
            max={2.4}
            step={0.05}
            value={settings.lineHeight}
            onChange={(e) => update("lineHeight", Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>

        {/* Font Weight */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
            وزن فونت
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {WEIGHT_OPTIONS.map((w) => {
              const active = settings.fontWeight === w.value;
              return (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => update("fontWeight", w.value)}
                  className={`rounded-xl border py-2 text-[10.5px] transition cursor-pointer ${
                    active
                      ? "border-sky-500 bg-sky-50 font-bold text-sky-700 dark:border-sky-500 dark:bg-sky-950/40 dark:text-sky-300"
                      : "border-slate-200 bg-white font-medium text-slate-600 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
