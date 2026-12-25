"use client";

import React, { useRef, useState } from "react";
import {
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { TweetData, VerifiedType } from "@/types/tweet";
import { fileToDataUrl, urlToDataUrl } from "@/utils/direction";

interface ContentTabProps {
  tweet: TweetData;
  onChange: (next: TweetData) => void;
  onTweetLoaded: (next: TweetData) => void;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

const VERIFIED_OPTIONS: { id: VerifiedType; label: string; dot?: string }[] = [
  { id: "none", label: "ندارد" },
  { id: "blue", label: "آبی", dot: "#1d9bf0" },
  { id: "gold", label: "طلایی", dot: "#d97706" },
  { id: "gray", label: "خاکستری", dot: "#829aab" },
];

export function ContentTab({
  tweet,
  onChange,
  onTweetLoaded,
  onNotify,
}: ContentTabProps) {
  const [inputMode, setInputMode] = useState<"url" | "manual">("url");
  const [tweetUrl, setTweetUrl] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const avatarFileRef = useRef<HTMLInputElement>(null);
  const mediaFileRef = useRef<HTMLInputElement>(null);

  const updateField = <K extends keyof TweetData>(key: K, value: TweetData[K]) => {
    onChange({ ...tweet, [key]: value });
  };

  const toggleVisibility = (key: keyof TweetData["visibility"]) => {
    onChange({
      ...tweet,
      visibility: { ...tweet.visibility, [key]: !tweet.visibility[key] },
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      updateField("avatarUrl", dataUrl);
      onNotify("success", "تصویر پروفایل بارگذاری شد.");
    } catch {
      onNotify("error", "خطا در خواندن فایل تصویر.");
    }
    e.target.value = "";
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      updateField("mediaUrl", dataUrl);
      onNotify("success", "تصویر پیوست به توییت اضافه شد.");
    } catch {
      onNotify("error", "خطا در خواندن فایل تصویر.");
    }
    e.target.value = "";
  };

  const handleAvatarUrlBlur = async () => {
    if (!tweet.avatarUrl || tweet.avatarUrl.startsWith("data:")) return;
    const converted = await urlToDataUrl(tweet.avatarUrl);
    if (converted !== tweet.avatarUrl) {
      updateField("avatarUrl", converted);
    }
  };

  const handleMediaUrlBlur = async () => {
    if (!tweet.mediaUrl || tweet.mediaUrl.startsWith("data:")) return;
    const converted = await urlToDataUrl(tweet.mediaUrl);
    if (converted !== tweet.mediaUrl) {
      updateField("mediaUrl", converted);
    }
  };

  const handleFetchTweet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tweetUrl.trim()) return;
    setIsFetching(true);
    setFetchError(null);

    try {
      const res = await fetch(
        `/api/fetch-tweet?url=${encodeURIComponent(tweetUrl.trim())}`
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        setFetchError(
          data.error ||
            "دریافت خودکار توییت ممکن نشد. می‌توانید اطلاعات را دستی وارد کنید."
        );
        return;
      }

      onTweetLoaded({
        ...tweet,
        name: data.tweet.name || tweet.name,
        handle: data.tweet.handle || tweet.handle,
        text: data.tweet.text || tweet.text,
        dateTime: data.tweet.dateTime || tweet.dateTime,
        avatarUrl: data.tweet.avatarUrl || tweet.avatarUrl,
        mediaUrl: data.tweet.mediaUrl ?? "",
        mediaAlt: data.tweet.mediaAlt ?? "",
        verified: data.tweet.verified ?? tweet.verified,
        metrics: data.tweet.metrics ?? null,
        quotedTweet: data.tweet.quotedTweet ?? null,
      });

      onNotify(
        "success",
        data.note || "متن و اطلاعات توییت با موفقیت دریافت شد."
      );
      setInputMode("manual");
    } catch {
      setFetchError(
        "اتصال به سرور برقرار نشد. لطفاً متن توییت را به‌صورت دستی وارد کنید."
      );
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => setInputMode("url")}
          className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
            inputMode === "url"
              ? "bg-white text-slate-900 shadow-xs dark:bg-zinc-800 dark:text-white"
              : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          <Link2 className="h-3.5 w-3.5" />
          دریافت از لینک
        </button>
        <button
          type="button"
          onClick={() => setInputMode("manual")}
          className={`rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
            inputMode === "manual"
              ? "bg-white text-slate-900 shadow-xs dark:bg-zinc-800 dark:text-white"
              : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
          }`}
        >
          ویرایش دستی
        </button>
      </div>

      {inputMode === "url" ? (
        <form onSubmit={handleFetchTweet} className="space-y-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              لینک پست X (توییتر)
            </label>
            <input
              type="url"
              dir="ltr"
              value={tweetUrl}
              onChange={(e) => setTweetUrl(e.target.value)}
              placeholder="https://x.com/username/status/123456789"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={isFetching || !tweetUrl.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60 cursor-pointer"
          >
            {isFetching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                در حال دریافت...
              </>
            ) : (
              "دریافت اطلاعات توییت"
            )}
          </button>

          {fetchError && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11.5px] leading-relaxed text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <p>{fetchError}</p>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
            نکته: دریافت خودکار از طریق سرویس عمومی oEmbed انجام می‌شود. اگر لینک به دلیل محدودیت X بارگذاری نشد، از تب «ویرایش دستی» استفاده کنید.
          </p>
        </form>
      ) : (
        <div className="space-y-4">
          {/* Avatar */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              تصویر پروفایل (آواتار)
            </label>
            <div className="flex items-center gap-2.5">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800">
                {tweet.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tweet.avatarUrl}
                    alt="avatar preview"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <input
                type="text"
                dir="ltr"
                value={tweet.avatarUrl.startsWith("data:") ? "" : tweet.avatarUrl}
                onChange={(e) => updateField("avatarUrl", e.target.value)}
                onBlur={handleAvatarUrlBlur}
                placeholder="URL تصویر یا آپلود فایل..."
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                title="آپلود تصویر پروفایل"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-sky-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
              </button>
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Name & Handle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                نام نمایشی
              </label>
              <input
                type="text"
                value={tweet.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="سارا رضایی"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                نام کاربری (Handle)
              </label>
              <div className="relative">
                <span
                  dir="ltr"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs text-slate-400"
                >
                  @
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={tweet.handle}
                  onChange={(e) =>
                    updateField("handle", e.target.value.replace(/^@/, ""))
                  }
                  placeholder="username"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 ps-3 pe-7 text-xs text-slate-900 text-left focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            </div>
          </div>

          {/* Verified Badge */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              نشان تأیید (Verified Badge)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {VERIFIED_OPTIONS.map((opt) => {
                const active = tweet.verified === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField("verified", opt.id)}
                    className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-[11px] font-medium transition cursor-pointer ${
                      active
                        ? "border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-500 dark:bg-sky-950/50 dark:text-sky-300"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                    }`}
                  >
                    {opt.dot && (
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: opt.dot }}
                      />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tweet Text */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                متن توییت
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {tweet.text.length} کاراکتر
              </span>
            </div>
            <textarea
              rows={5}
              value={tweet.text}
              onChange={(e) => updateField("text", e.target.value)}
              placeholder="متن توییت خود را بنویسید... (#هشتگ، @منشن و لینک به‌صورت خودکار رنگی می‌شوند)"
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[13px] leading-relaxed text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          {/* Attached Media */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
              تصویر پیوست (اختیاری)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={tweet.mediaUrl.startsWith("data:") ? "" : tweet.mediaUrl}
                onChange={(e) => updateField("mediaUrl", e.target.value)}
                onBlur={handleMediaUrlBlur}
                placeholder="آدرس تصویر یا آپلود..."
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => mediaFileRef.current?.click()}
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>آپلود</span>
              </button>
              {tweet.mediaUrl && (
                <button
                  type="button"
                  onClick={() => updateField("mediaUrl", "")}
                  title="حذف تصویر"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <input
                ref={mediaFileRef}
                type="file"
                accept="image/*"
                onChange={handleMediaUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Date/Time & X logo toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                تاریخ و ساعت
              </label>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tweet.visibility.timestamp}
                  onChange={() => toggleVisibility("timestamp")}
                  className="accent-sky-500"
                />
                نمایش
              </label>
            </div>
            <input
              type="text"
              value={tweet.dateTime}
              onChange={(e) => updateField("dateTime", e.target.value)}
              placeholder="۲۰:۴۵ · ۵ دی ۱۴۰۵"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <label className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs text-slate-700 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 cursor-pointer">
              <span>نمایش لوگوی X در هدر کارت</span>
              <input
                type="checkbox"
                checked={tweet.visibility.xLogo}
                onChange={() => toggleVisibility("xLogo")}
                className="accent-sky-500 h-4 w-4"
              />
            </label>
          </div>

          {/* Quoted Tweet Editor (shown when a Quote Tweet is loaded) */}
          {tweet.quotedTweet && (
            <div className="space-y-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/40 p-3 dark:border-sky-900/50 dark:bg-sky-950/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                  توییت نقل‌قول‌شده (Quote)
                </span>
                <button
                  type="button"
                  onClick={() => updateField("quotedTweet", null)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  حذف
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={tweet.quotedTweet.name}
                  onChange={(e) =>
                    updateField("quotedTweet", {
                      ...tweet.quotedTweet!,
                      name: e.target.value,
                    })
                  }
                  placeholder="نام نویسنده اصلی"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={tweet.quotedTweet.handle}
                  onChange={(e) =>
                    updateField("quotedTweet", {
                      ...tweet.quotedTweet!,
                      handle: e.target.value.replace(/^@/, ""),
                    })
                  }
                  placeholder="handle"
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 text-left focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>

              <textarea
                rows={3}
                value={tweet.quotedTweet.text}
                onChange={(e) =>
                  updateField("quotedTweet", {
                    ...tweet.quotedTweet!,
                    text: e.target.value,
                  })
                }
                placeholder="متن توییت اصلی..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs leading-relaxed text-slate-900 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />

              {tweet.quotedTweet.mediaUrl && (
                <button
                  type="button"
                  onClick={() =>
                    updateField("quotedTweet", {
                      ...tweet.quotedTweet!,
                      mediaUrl: "",
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  حذف تصویر توییت نقل‌قول‌شده
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
