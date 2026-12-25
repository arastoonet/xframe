"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  Palette,
  Type,
} from "lucide-react";
import {
  DEFAULT_EXPORT_SETTINGS,
  DEFAULT_STYLE_SETTINGS,
  DEFAULT_TYPOGRAPHY_SETTINGS,
  EMPTY_TWEET,
} from "@/data/presets";
import {
  CustomFontData,
  EditorTab,
  ExportFormat,
  ExportSettings,
  StyleSettings,
  ToastMessage,
  TweetData,
  TypographySettings,
} from "@/types/tweet";
import {
  copyTweetImageToClipboard,
  downloadTweetImage,
} from "@/utils/export";
import { ContentTab } from "./ContentTab";
import { ExportTab } from "./ExportTab";
import { StyleTab } from "./StyleTab";
import { ToastContainer } from "./ToastContainer";
import { TopBar, XFrameLogo } from "./TopBar";
import { TweetCard } from "./TweetCard";
import { TypographyTab } from "./TypographyTab";

const STORAGE_KEY = "xframe-prefs-v1";

interface PersistedPrefs {
  style: StyleSettings;
  typography: TypographySettings;
  export: ExportSettings;
}

const TABS: { id: EditorTab; label: string; icon: React.ReactNode }[] = [
  { id: "content", label: "محتوا", icon: <FileText className="h-4 w-4" /> },
  { id: "style", label: "استایل", icon: <Palette className="h-4 w-4" /> },
  { id: "typography", label: "تایپوگرافی", icon: <Type className="h-4 w-4" /> },
  { id: "export", label: "خروجی", icon: <Download className="h-4 w-4" /> },
];

export function TweetStudio() {
  const [tweet, setTweet] = useState<TweetData>(EMPTY_TWEET);
  const [hasTweet, setHasTweet] = useState(false);
  const [heroUrl, setHeroUrl] = useState("");
  const [heroFetching, setHeroFetching] = useState(false);
  const [heroError, setHeroError] = useState<string | null>(null);

  const [styleSettings, setStyleSettings] = useState<StyleSettings>(
    DEFAULT_STYLE_SETTINGS
  );
  const [typography, setTypography] = useState<TypographySettings>(
    DEFAULT_TYPOGRAPHY_SETTINGS
  );
  const [exportSettings, setExportSettings] = useState<ExportSettings>(
    DEFAULT_EXPORT_SETTINGS
  );
  const [customFont, setCustomFont] = useState<CustomFontData | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [isExporting, setIsExporting] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const captureRef = useRef<HTMLDivElement | null>(null);
  const heroInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!hasTweet) {
      heroInputRef.current?.focus();
    }
  }, [hasTweet]);

  const notify = useCallback(
    (type: ToastMessage["type"], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load persisted style preferences on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
        if (parsed.style) {
          setStyleSettings({ ...DEFAULT_STYLE_SETTINGS, ...parsed.style });
        }
        if (parsed.typography) {
          setTypography({
            ...DEFAULT_TYPOGRAPHY_SETTINGS,
            ...parsed.typography,
          });
        }
        if (parsed.export) {
          setExportSettings({ ...DEFAULT_EXPORT_SETTINGS, ...parsed.export });
        }
      }
    } catch {
      // Ignore corrupt localStorage entries
    } finally {
      setHydrated(true);
    }
  }, []);

  // Always enforce X dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  // Inject @font-face CSS rule for uploaded custom font so html-to-image embeds it
  useEffect(() => {
    const styleId = "xframe-custom-font-style";
    let el = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!customFont) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("style");
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = `
      @font-face {
        font-family: "${customFont.familyName}";
        src: url("${customFont.dataUrl}") format("${customFont.format}");
        font-weight: 100 900;
        font-style: normal;
        font-display: swap;
      }
    `;
  }, [customFont]);

  // Persist style/typography/export preferences
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedPrefs = {
        style: styleSettings,
        typography,
        export: exportSettings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [styleSettings, typography, exportSettings, hydrated]);

  const handleTweetChange = useCallback((next: TweetData) => {
    setTweet(next);
    if (
      next.text.trim() ||
      next.name.trim() ||
      next.handle.trim() ||
      next.mediaUrl
    ) {
      setHasTweet(true);
    }
  }, []);

  const handleTweetLoaded = useCallback((next: TweetData) => {
    setTweet(next);
    setHasTweet(true);
    setHeroError(null);
  }, []);

  const handleHeroFetch = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!heroUrl.trim()) return;
      setHeroFetching(true);
      setHeroError(null);

      try {
        const res = await fetch(
          `/api/fetch-tweet?url=${encodeURIComponent(heroUrl.trim())}`
        );
        const data = await res.json();

        if (!res.ok || !data.success) {
          setHeroError(
            data.error ||
              "دریافت خودکار توییت ممکن نشد. می‌توانید اطلاعات را دستی وارد کنید."
          );
          return;
        }

        setTweet({
          ...EMPTY_TWEET,
          name: data.tweet.name || "",
          handle: data.tweet.handle || "",
          text: data.tweet.text || "",
          dateTime: data.tweet.dateTime || "",
          avatarUrl: data.tweet.avatarUrl || "",
          mediaUrl: data.tweet.mediaUrl ?? "",
          mediaAlt: data.tweet.mediaAlt ?? "",
          verified: data.tweet.verified ?? "none",
          metrics: data.tweet.metrics ?? null,
          quotedTweet: data.tweet.quotedTweet ?? null,
        });
        setHasTweet(true);
        setHeroUrl("");
        notify("success", data.note || "توییت با موفقیت دریافت شد.");
      } catch {
        setHeroError(
          "اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید یا به‌صورت دستی وارد کنید."
        );
      } finally {
        setHeroFetching(false);
      }
    },
    [heroUrl, notify]
  );

  const handleDownload = useCallback(
    async (formatOverride?: ExportFormat) => {
      if (!captureRef.current || !hasTweet) return;
      const format = formatOverride ?? exportSettings.format;
      setIsExporting(true);
      try {
        await downloadTweetImage({
          node: captureRef.current,
          scale: exportSettings.scale,
          format,
          fileName: tweet.handle ? `xframe-${tweet.handle}` : "xframe-tweet",
          transparent: styleSettings.backgroundMode === "transparent",
        });
        notify(
          "success",
          `تصویر با فرمت ${format.toUpperCase()} و کیفیت ${exportSettings.scale}x ذخیره شد.`
        );
      } catch (err) {
        console.error(err);
        notify(
          "error",
          "خطا در تولید تصویر. اگر از لینک خارجی برای عکس استفاده کرده‌اید، آن را آپلود کنید."
        );
      } finally {
        setIsExporting(false);
      }
    },
    [exportSettings, hasTweet, notify, styleSettings.backgroundMode, tweet.handle]
  );

  const handleCopy = useCallback(async () => {
    if (!captureRef.current || !hasTweet) return;
    setIsExporting(true);
    try {
      await copyTweetImageToClipboard(captureRef.current, exportSettings.scale);
      setJustCopied(true);
      notify("success", "تصویر با کیفیت بالا در کلیپ‌بورد کپی شد.");
      setTimeout(() => setJustCopied(false), 2200);
    } catch (err) {
      console.error(err);
      notify(
        "error",
        err instanceof Error
          ? err.message
          : "کپی تصویر انجام نشد. می‌توانید از دکمه دانلود استفاده کنید."
      );
    } finally {
      setIsExporting(false);
    }
  }, [exportSettings.scale, hasTweet, notify]);

  const handleReset = useCallback(() => {
    setTweet(EMPTY_TWEET);
    setHasTweet(false);
    setHeroUrl("");
    setHeroError(null);
    setStyleSettings(DEFAULT_STYLE_SETTINGS);
    setTypography(DEFAULT_TYPOGRAPHY_SETTINGS);
    setExportSettings(DEFAULT_EXPORT_SETTINGS);
    setCustomFont(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notify("info", "همه تنظیمات به حالت پیش‌فرض بازگردانده شد.");
  }, [notify]);

  return (
    <div className="flex min-h-screen flex-col bg-black text-[#e7e9ea]">
      <TopBar
        onCopy={handleCopy}
        onDownload={() => handleDownload()}
        onReset={handleReset}
        isExporting={isExporting}
        justCopied={justCopied}
        scale={exportSettings.scale}
        hasTweet={hasTweet}
      />

      <main className="flex flex-1 flex-col lg:flex-row">
        {/* Control Sidebar (Right side in RTL) */}
        <aside className="w-full lg:w-[370px] xl:w-[400px] shrink-0 border-b lg:border-b-0 lg:border-e border-[#2f3336] bg-black flex flex-col lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16">
          {/* Tabs */}
          <nav
            aria-label="تب‌های تنظیمات"
            className="grid grid-cols-4 border-b border-[#2f3336] px-2 pt-2"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex flex-col items-center gap-1 rounded-t-xl px-2 py-2.5 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "text-[#e7e9ea]"
                      : "text-[#71767b] hover:bg-[#16181c] hover:text-[#e7e9ea]"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute bottom-0 inset-x-3 h-[3px] rounded-full bg-[#1d9bf0]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Tab Panel */}
          <div className="flex-1 overflow-y-auto thin-scroll p-4 sm:p-5">
            {activeTab === "content" && (
              <ContentTab
                tweet={tweet}
                onChange={handleTweetChange}
                onTweetLoaded={handleTweetLoaded}
                onNotify={notify}
              />
            )}
            {activeTab === "style" && (
              <StyleTab
                settings={styleSettings}
                onChange={setStyleSettings}
              />
            )}
            {activeTab === "typography" && (
              <TypographyTab
                settings={typography}
                onChange={setTypography}
                customFont={customFont}
                onCustomFontChange={setCustomFont}
                onNotify={notify}
              />
            )}
            {activeTab === "export" && (
              <ExportTab
                settings={exportSettings}
                onChange={setExportSettings}
                onDownload={handleDownload}
                onCopy={handleCopy}
                onReset={handleReset}
                isExporting={isExporting}
                justCopied={justCopied}
              />
            )}
          </div>
        </aside>

        {/* Live Preview Canvas / Empty URL Input Card */}
        <section className="relative flex flex-1 flex-col items-center justify-center overflow-auto p-6 sm:p-10 workspace-dots min-h-[460px] lg:min-h-[calc(100vh-4rem)]">
          {!hasTweet ? (
            <div className="w-full max-w-lg rounded-3xl border border-[#2f3336] bg-[#16181c]/95 p-7 sm:p-9 shadow-2xl backdrop-blur-md">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2f3336] bg-black text-[#e7e9ea]">
                <XFrameLogo className="h-8 w-8" />
              </div>

              <div className="mt-5 text-center">
                <h2 className="text-xl font-bold text-[#e7e9ea]">
                  لینک توییت را وارد کنید
                </h2>
                <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#71767b]">
                  با{" "}
                  <strong className="font-semibold text-[#e7e9ea]">
                    ایکس فریم (XFrame)
                  </strong>{" "}
                  آدرس هر پست در X را وارد کنید تا متن، تصاویر، ریتوییت کوت و آمار تعامل به‌صورت خودکار و آماده خروجی بارگذاری شوند.
                </p>
              </div>

              <form onSubmit={handleHeroFetch} className="mt-6 space-y-3">
                <input
                  ref={heroInputRef}
                  type="url"
                  dir="ltr"
                  value={heroUrl}
                  onChange={(e) => setHeroUrl(e.target.value)}
                  placeholder="https://x.com/username/status/123456789"
                  className="w-full rounded-2xl border border-[#2f3336] bg-black px-4 py-3.5 text-sm text-[#e7e9ea] placeholder:text-[#71767b] focus:border-[#1d9bf0] focus:outline-none focus:ring-2 focus:ring-[#1d9bf0]/25"
                />

                <button
                  type="submit"
                  disabled={heroFetching || !heroUrl.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1d9bf0] py-3.5 text-sm font-bold text-white transition hover:bg-[#1a8cd8] active:scale-[0.99] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  {heroFetching ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      <span>در حال دریافت توییت...</span>
                    </>
                  ) : (
                    <>
                      <span>دریافت و ساخت فریم</span>
                      <ArrowLeft className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {heroError && (
                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-800/70 bg-amber-950/40 p-3.5 text-xs leading-relaxed text-amber-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p>{heroError}</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <div
                className={`max-w-full overflow-hidden rounded-2xl shadow-2xl ring-1 ring-[#2f3336] ${
                  styleSettings.backgroundMode === "transparent"
                    ? "checkerboard-bg"
                    : ""
                }`}
              >
                <TweetCard
                  tweet={tweet}
                  styleSettings={styleSettings}
                  typography={typography}
                  customFont={customFont}
                  captureRef={captureRef}
                />
              </div>

              <p className="mt-5 text-[11.5px] text-[#71767b]">
                پیش‌نمایش زنده · خروجی نهایی با فونت‌های بارگذاری‌شده و مقیاس{" "}
                <span dir="ltr" className="font-semibold text-[#e7e9ea]">
                  {exportSettings.scale}x
                </span>{" "}
                ذخیره می‌شود
              </p>
            </>
          )}

          <footer className="mt-8 text-center text-[12px] text-[#71767b]">
            ساخته شده توسط{" "}
            <a
              href="https://arastoo.net"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#e7e9ea] transition hover:text-[#1d9bf0] hover:underline"
            >
              ارسطو
            </a>{" "}
            و <span className="font-medium text-[#e7e9ea]">Gemini</span>
          </footer>
        </section>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
