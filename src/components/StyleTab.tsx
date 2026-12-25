"use client";

import React from "react";
import {
  ACCENT_COLORS,
  BACKGROUND_PRESETS,
  CARD_THEMES,
} from "@/data/presets";
import {
  AspectRatioPreset,
  BackgroundMode,
  StyleSettings,
} from "@/types/tweet";

interface StyleTabProps {
  settings: StyleSettings;
  onChange: (next: StyleSettings) => void;
}

const ASPECT_OPTIONS: { id: AspectRatioPreset; label: string }[] = [
  { id: "auto", label: "خودکار" },
  { id: "1:1", label: "1:1 مربعی" },
  { id: "4:5", label: "4:5 پرتره" },
  { id: "16:9", label: "16:9 افقی" },
];

const BG_MODES: { id: BackgroundMode; label: string }[] = [
  { id: "preset", label: "آماده" },
  { id: "solid", label: "تک‌رنگ" },
  { id: "gradient", label: "گرادیانت" },
  { id: "transparent", label: "شفاف" },
];

export function StyleTab({ settings, onChange }: StyleTabProps) {
  const update = <K extends keyof StyleSettings>(
    key: K,
    value: StyleSettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="space-y-5">
      {/* Card Theme Presets */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          تم و سبک کارت
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CARD_THEMES.map((theme) => {
            const active = settings.theme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => update("theme", theme.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-start transition cursor-pointer ${
                  active
                    ? "border-sky-500 bg-sky-50/70 ring-1 ring-sky-500/30 dark:border-sky-500 dark:bg-sky-950/30"
                    : "border-slate-200 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
                }`}
              >
                <span
                  className="h-7 w-7 shrink-0 rounded-lg border shadow-xs"
                  style={{
                    background: theme.previewBg,
                    borderColor: theme.previewBorder,
                  }}
                />
                <div className="min-w-0">
                  <div className="truncate text-[11.5px] font-semibold text-slate-800 dark:text-zinc-100">
                    {theme.labelFa}
                  </div>
                  <div className="truncate text-[10px] text-slate-400">
                    {theme.labelEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Background Mode */}
      <div className="space-y-2.5 border-t border-slate-200/70 pt-4 dark:border-zinc-800">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          پس‌زمینه
        </label>
        <div className="grid grid-cols-4 rounded-xl bg-slate-100 p-1 dark:bg-zinc-900">
          {BG_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => update("backgroundMode", m.id)}
              className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                settings.backgroundMode === m.id
                  ? "bg-white text-slate-900 shadow-xs dark:bg-zinc-800 dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-zinc-400"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {settings.backgroundMode === "preset" && (
          <div className="grid grid-cols-4 gap-2 pt-1">
            {BACKGROUND_PRESETS.map((preset) => {
              const active = settings.backgroundPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => update("backgroundPresetId", preset.id)}
                  title={`${preset.labelFa} (${preset.labelEn})`}
                  className={`group relative h-11 rounded-xl border transition cursor-pointer ${
                    active
                      ? "border-sky-500 ring-2 ring-sky-500/40 scale-[1.03]"
                      : "border-black/10 hover:scale-[1.02]"
                  }`}
                  style={{ background: preset.css }}
                />
              );
            })}
          </div>
        )}

        {settings.backgroundMode === "solid" && (
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900">
            <input
              type="color"
              value={settings.solidColor}
              onChange={(e) => update("solidColor", e.target.value)}
              className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
            />
            <input
              type="text"
              dir="ltr"
              value={settings.solidColor}
              onChange={(e) => update("solidColor", e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-mono text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        )}

        {settings.backgroundMode === "gradient" && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  رنگ شروع
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.gradientStart}
                    onChange={(e) => update("gradientStart", e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span dir="ltr" className="text-[11px] font-mono text-slate-600 dark:text-zinc-300">
                    {settings.gradientStart}
                  </span>
                </div>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  رنگ پایان
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.gradientEnd}
                    onChange={(e) => update("gradientEnd", e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
                  />
                  <span dir="ltr" className="text-[11px] font-mono text-slate-600 dark:text-zinc-300">
                    {settings.gradientEnd}
                  </span>
                </div>
              </label>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-zinc-400">
                <span>زاویه گرادیانت</span>
                <span dir="ltr" className="tabular-nums font-semibold">
                  {settings.gradientAngle}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={settings.gradientAngle}
                onChange={(e) => update("gradientAngle", Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          </div>
        )}

        {settings.backgroundMode === "transparent" && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-[11.5px] text-slate-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            پس‌زمینه شفاف برای دانلود با فرمت PNG مناسب است. الگوی شطرنجی فقط در پیش‌نمایش نمایش داده می‌شود.
          </p>
        )}
      </div>

      {/* Accent Color (Hashtags, Mentions, Links) */}
      <div className="space-y-2 border-t border-slate-200/70 pt-4 dark:border-zinc-800">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          رنگ هشتگ، منشن و لینک‌ها
        </label>
        <div className="flex items-center gap-2">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => update("accentColor", color)}
              className={`h-7 w-7 rounded-full border-2 transition cursor-pointer ${
                settings.accentColor === color
                  ? "border-slate-900 scale-110 dark:border-white"
                  : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: color }}
              aria-label={color}
            />
          ))}
        </div>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2 border-t border-slate-200/70 pt-4 dark:border-zinc-800">
        <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
          نسبت تصویر (Aspect Ratio)
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {ASPECT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => update("aspectRatio", opt.id)}
              className={`rounded-xl border py-2 text-[11px] font-medium transition cursor-pointer ${
                settings.aspectRatio === opt.id
                  ? "border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-950/40 dark:text-sky-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Layout Sliders */}
      <div className="space-y-4 border-t border-slate-200/70 pt-4 dark:border-zinc-800">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              فاصله اطراف (Padding)
            </span>
            <span dir="ltr" className="tabular-nums text-slate-500 dark:text-zinc-400">
              {settings.padding}px
            </span>
          </div>
          <input
            type="range"
            min={16}
            max={120}
            value={settings.padding}
            onChange={(e) => update("padding", Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              گردی گوشه‌ها (Border Radius)
            </span>
            <span dir="ltr" className="tabular-nums text-slate-500 dark:text-zinc-400">
              {settings.borderRadius}px
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            value={settings.borderRadius}
            onChange={(e) => update("borderRadius", Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              شدت سایه کارت
            </span>
            <span dir="ltr" className="tabular-nums text-slate-500 dark:text-zinc-400">
              {settings.shadowIntensity}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.shadowIntensity}
            onChange={(e) => update("shadowIntensity", Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-zinc-300">
              عرض کارت
            </span>
            <span dir="ltr" className="tabular-nums text-slate-500 dark:text-zinc-400">
              {settings.cardWidth}px
            </span>
          </div>
          <input
            type="range"
            min={380}
            max={740}
            step={10}
            value={settings.cardWidth}
            onChange={(e) => update("cardWidth", Number(e.target.value))}
            className="studio-slider w-full"
          />
        </div>
      </div>

      {/* Watermark toggle */}
      <label className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 cursor-pointer">
        <span>نمایش واترمارک «Made with XFrame»</span>
        <input
          type="checkbox"
          checked={settings.showWatermark}
          onChange={(e) => update("showWatermark", e.target.checked)}
          className="accent-sky-500 h-4 w-4"
        />
      </label>
    </div>
  );
}
