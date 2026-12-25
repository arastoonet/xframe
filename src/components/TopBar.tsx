"use client";

import React from "react";
import { Check, Copy, Download, RotateCcw } from "lucide-react";

interface TopBarProps {
  onCopy: () => void;
  onDownload: () => void;
  onReset: () => void;
  isExporting: boolean;
  justCopied: boolean;
  scale: number;
  hasTweet: boolean;
}

export function XFrameLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="XFrame Logo"
      className={className}
      fill="none"
    >
      {/* Minimal corner frame brackets */}
      <path
        d="M3.5 8.5V5a1.5 1.5 0 0 1 1.5-1.5h3.5M15.5 3.5H19A1.5 1.5 0 0 1 20.5 5v3.5M20.5 15.5V19a1.5 1.5 0 0 1-1.5 1.5h-3.5M8.5 20.5H5A1.5 1.5 0 0 1 3.5 19v-3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      {/* Crisp X mark */}
      <path
        d="M15.4 7h1.9l-4.15 4.74L18 17h-3.82l-2.99-3.9L7.77 17H5.87l4.43-5.06L5.65 7h3.91l2.7 3.57L15.4 7Zm-.67 8.95h1.05L9.06 8h-1.1l6.77 7.95Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TopBar({
  onCopy,
  onDownload,
  onReset,
  isExporting,
  justCopied,
  scale,
  hasTweet,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#2f3336] bg-black/90 px-4 sm:px-6 backdrop-blur-md">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2f3336] bg-[#16181c] text-[#e7e9ea]">
          <XFrameLogo className="h-5.5 w-5.5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[15px] font-bold text-[#e7e9ea] leading-tight">
            ایکس فریم
          </h1>
          <p
            dir="ltr"
            className="hidden sm:block truncate text-[11px] font-medium tracking-wide text-[#71767b] text-start"
          >
            XFrame
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          title="بازنشانی تنظیمات"
          className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#2f3336] bg-transparent px-3.5 py-2 text-xs font-medium text-[#e7e9ea] transition hover:bg-[#16181c] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>بازنشانی</span>
        </button>

        <button
          type="button"
          onClick={onCopy}
          disabled={isExporting || !hasTweet}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#2f3336] bg-[#16181c] px-3.5 py-2 text-xs font-semibold text-[#e7e9ea] transition hover:bg-[#202327] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
        >
          {justCopied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">
            {justCopied ? "کپی شد" : "کپی تصویر"}
          </span>
        </button>

        <button
          type="button"
          onClick={onDownload}
          disabled={isExporting || !hasTweet}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1d9bf0] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1a8cd8] active:scale-[0.98] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{isExporting ? "در حال ساخت..." : `دانلود ${scale}x`}</span>
        </button>
      </div>
    </header>
  );
}
