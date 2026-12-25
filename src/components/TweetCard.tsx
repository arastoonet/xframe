"use client";

import React, { useMemo } from "react";
import {
  BarChart2,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
} from "lucide-react";
import { FONT_OPTIONS, BACKGROUND_PRESETS } from "@/data/presets";
import {
  StyleSettings,
  TweetData,
  TypographySettings,
  VerifiedType,
} from "@/types/tweet";
import { resolveDirection } from "@/utils/direction";

interface TweetCardProps {
  tweet: TweetData;
  styleSettings: StyleSettings;
  typography: TypographySettings;
  customFont?: { familyName: string } | null;
  captureRef: React.RefObject<HTMLDivElement | null>;
}

function VerifiedBadge({ type }: { type: VerifiedType }) {
  if (type === "none") return null;

  const fill =
    type === "gold" ? "#d97706" : type === "gray" ? "#829aab" : "#1d9bf0";

  return (
    <svg
      viewBox="0 0 22 22"
      aria-label="Verified"
      className="h-[18px] w-[18px] shrink-0"
      fill={fill}
    >
      <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
    </svg>
  );
}

function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-label="X"
      className={className}
      fill="currentColor"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/**
 * Splits tweet text into plain segments, mentions (@user), hashtags (#tag), and URLs.
 * Keeps @handles and URLs bidi-isolated so they never scramble inside Persian sentences.
 */
function FormattedTweetText({
  text,
  accentColor,
}: {
  text: string;
  accentColor: string;
}) {
  const tokenRegex =
    /(https?:\/\/[^\s]+|www\.[^\s]+|@[A-Za-z0-9_]+|#[A-Za-z0-9_\u0600-\u06FF\u200C]+)/g;

  const lines = text.split("\n");

  return (
    <>
      {lines.map((line, lineIdx) => {
        if (line === "") {
          return <br key={`br-${lineIdx}`} />;
        }

        const parts = line.split(tokenRegex);
        return (
          <React.Fragment key={`line-${lineIdx}`}>
            {parts.map((part, idx) => {
              if (!part) return null;

              if (part.startsWith("http://") || part.startsWith("https://") || part.startsWith("www.")) {
                return (
                  <span
                    key={idx}
                    dir="ltr"
                    className="bidi-isolate font-normal break-all"
                    style={{ color: accentColor }}
                  >
                    {part}
                  </span>
                );
              }

              if (part.startsWith("@")) {
                return (
                  <span
                    key={idx}
                    dir="ltr"
                    className="bidi-isolate font-normal"
                    style={{ color: accentColor }}
                  >
                    {part}
                  </span>
                );
              }

              if (part.startsWith("#")) {
                return (
                  <span
                    key={idx}
                    style={{ color: accentColor }}
                    className="font-normal"
                  >
                    {part}
                  </span>
                );
              }

              return <React.Fragment key={idx}>{part}</React.Fragment>;
            })}
            {lineIdx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </>
  );
}

function getThemeCardStyle(theme: StyleSettings["theme"], shadowIntensity: number) {
  const s = shadowIntensity / 100;
  const softShadow =
    s === 0
      ? "none"
      : `0 ${Math.round(8 + s * 28)}px ${Math.round(20 + s * 56)}px -${Math.round(
          6 + s * 10
        )}px rgba(15, 23, 42, ${(0.12 + s * 0.28).toFixed(2)})`;

  switch (theme) {
    case "dim":
      return {
        bg: "#15202b",
        text: "#f7f9f9",
        muted: "#8b98a5",
        border: "1px solid #38444d",
        divider: "#38444d",
        shadow: softShadow,
        backdrop: undefined,
      };
    case "lights-out":
      return {
        bg: "#000000",
        text: "#e7e9ea",
        muted: "#71767b",
        border: "1px solid #2f3336",
        divider: "#2f3336",
        shadow: softShadow,
        backdrop: undefined,
      };
    case "glassmorphism":
      return {
        bg: "rgba(255, 255, 255, 0.72)",
        text: "#0f172a",
        muted: "#475569",
        border: "1px solid rgba(255, 255, 255, 0.58)",
        divider: "rgba(15, 23, 42, 0.12)",
        shadow:
          s === 0
            ? "none"
            : `0 ${Math.round(10 + s * 26)}px ${Math.round(28 + s * 48)}px -12px rgba(15, 23, 42, ${(
                0.18 +
                s * 0.24
              ).toFixed(2)})`,
        backdrop: "blur(20px) saturate(160%)",
      };
    case "minimal":
      return {
        bg: "#fcfcfd",
        text: "#18181b",
        muted: "#71717a",
        border: "1px solid #e4e4e7",
        divider: "#e4e4e7",
        shadow: s === 0 ? "none" : `0 2px ${Math.round(6 + s * 14)}px rgba(0,0,0,${(0.03 + s * 0.06).toFixed(2)})`,
        backdrop: undefined,
      };
    case "neo-brutalist": {
      const offset = Math.round(4 + s * 8);
      return {
        bg: "#fefce8",
        text: "#0f172a",
        muted: "#475569",
        border: "3px solid #0f172a",
        divider: "#0f172a",
        shadow: s === 0 ? "none" : `${offset}px ${offset}px 0px 0px #0f172a`,
        backdrop: undefined,
      };
    }
    case "gradient-card":
      return {
        bg: "linear-gradient(145deg, #ffffff 0%, #f5f7ff 52%, #f5f3ff 100%)",
        text: "#0f172a",
        muted: "#64748b",
        border: "1px solid rgba(99, 102, 241, 0.2)",
        divider: "rgba(99, 102, 241, 0.14)",
        shadow: softShadow,
        backdrop: undefined,
      };
    case "classic-light":
    default:
      return {
        bg: "#ffffff",
        text: "#0f1419",
        muted: "#536471",
        border: "1px solid rgba(15, 20, 25, 0.08)",
        divider: "#eff3f4",
        shadow: softShadow,
        backdrop: undefined,
      };
  }
}

export function TweetCard({
  tweet,
  styleSettings,
  typography,
  customFont,
  captureRef,
}: TweetCardProps) {
  const dir = useMemo(
    () => resolveDirection(typography.direction, tweet.text || tweet.name),
    [typography.direction, tweet.text, tweet.name]
  );

  const fontCss = useMemo(() => {
    if (typography.fontFamily === "custom" && customFont?.familyName) {
      return `'${customFont.familyName}', var(--font-vazirmatn), sans-serif`;
    }
    const match = FONT_OPTIONS.find((f) => f.id === typography.fontFamily);
    return match ? match.familyCss : FONT_OPTIONS[0].familyCss;
  }, [typography.fontFamily, customFont]);

  const outerBackground = useMemo(() => {
    if (styleSettings.backgroundMode === "transparent") return "transparent";
    if (styleSettings.backgroundMode === "solid") return styleSettings.solidColor;
    if (styleSettings.backgroundMode === "gradient") {
      return `linear-gradient(${styleSettings.gradientAngle}deg, ${styleSettings.gradientStart}, ${styleSettings.gradientEnd})`;
    }
    const preset = BACKGROUND_PRESETS.find(
      (p) => p.id === styleSettings.backgroundPresetId
    );
    return preset ? preset.css : BACKGROUND_PRESETS[0].css;
  }, [styleSettings]);

  const themeStyle = useMemo(
    () => getThemeCardStyle(styleSettings.theme, styleSettings.shadowIntensity),
    [styleSettings.theme, styleSettings.shadowIntensity]
  );

  const aspectRatioStyle = useMemo((): React.CSSProperties => {
    const baseWidth = styleSettings.cardWidth + styleSettings.padding * 2;
    if (styleSettings.aspectRatio === "1:1") {
      return { width: `${baseWidth}px`, aspectRatio: "1 / 1" };
    }
    if (styleSettings.aspectRatio === "4:5") {
      return { width: `${baseWidth}px`, aspectRatio: "4 / 5" };
    }
    if (styleSettings.aspectRatio === "16:9") {
      return {
        width: `${Math.max(baseWidth, 720)}px`,
        aspectRatio: "16 / 9",
      };
    }
    return { width: `${baseWidth}px` };
  }, [styleSettings.aspectRatio, styleSettings.cardWidth, styleSettings.padding]);

  const isDarkCard =
    styleSettings.theme === "dim" || styleSettings.theme === "lights-out";

  return (
    <div
      ref={captureRef}
      style={{
        background: outerBackground,
        padding: `${styleSettings.padding}px`,
        ...aspectRatioStyle,
      }}
      className="relative flex flex-col items-center justify-center transition-all duration-200 max-w-full"
    >
      <article
        dir={dir}
        lang={dir === "rtl" ? "fa" : "en"}
        style={{
          background: themeStyle.bg,
          color: themeStyle.text,
          border: themeStyle.border,
          borderRadius: `${styleSettings.borderRadius}px`,
          boxShadow: themeStyle.shadow,
          backdropFilter: themeStyle.backdrop,
          WebkitBackdropFilter: themeStyle.backdrop,
          fontFamily: fontCss,
          width: "100%",
          maxWidth: `${styleSettings.cardWidth}px`,
        }}
        className="p-6 sm:p-7 transition-all duration-200"
      >
        {/* Header: Avatar + Name/Handle + Verified | X Logo */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
              {tweet.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tweet.avatarUrl}
                  alt={tweet.name}
                  crossOrigin="anonymous"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-sky-500 text-white font-bold text-lg">
                  {(tweet.name || "X").slice(0, 1)}
                </div>
              )}
            </div>

            <div className="min-w-0 flex flex-col leading-snug">
              <div className="flex items-center gap-1 min-w-0">
                <span className="truncate font-bold text-[15.5px]">
                  {tweet.name || "نام کاربر"}
                </span>
                <VerifiedBadge type={tweet.verified} />
              </div>
              <span
                dir="ltr"
                className="truncate text-[13.5px] font-normal text-start"
                style={{
                  color: themeStyle.muted,
                  unicodeBidi: "isolate",
                }}
              >
                @{tweet.handle || "username"}
              </span>
            </div>
          </div>

          {tweet.visibility.xLogo && (
            <XLogo
              className={`h-5 w-5 shrink-0 ${
                isDarkCard ? "text-white/90" : "text-slate-900"
              }`}
            />
          )}
        </header>

        {/* Body text */}
        <div
          style={{
            fontSize: `${typography.fontSize}px`,
            lineHeight: typography.lineHeight,
            fontWeight: typography.fontWeight,
          }}
          className="mt-4 whitespace-pre-wrap break-words text-start"
        >
          <FormattedTweetText
            text={tweet.text || "متن توییت خود را اینجا بنویسید..."}
            accentColor={styleSettings.accentColor}
          />
        </div>

        {/* Attached Media */}
        {tweet.mediaUrl && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-black/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tweet.mediaUrl}
              alt={tweet.mediaAlt || "تصویر پیوست‌شده"}
              crossOrigin="anonymous"
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        {/* Quoted Tweet (Quote Retweet) */}
        {tweet.quotedTweet && (
          <div
            dir={resolveDirection(
              typography.direction,
              tweet.quotedTweet.text || tweet.quotedTweet.name
            )}
            lang={
              resolveDirection(
                typography.direction,
                tweet.quotedTweet.text || tweet.quotedTweet.name
              ) === "rtl"
                ? "fa"
                : "en"
            }
            className="mt-4 overflow-hidden rounded-2xl p-3.5 sm:p-4"
            style={{
              border:
                styleSettings.theme === "neo-brutalist"
                  ? "2px solid #0f172a"
                  : `1px solid ${themeStyle.divider}`,
              background: isDarkCard
                ? "rgba(255, 255, 255, 0.04)"
                : styleSettings.theme === "glassmorphism"
                ? "rgba(255, 255, 255, 0.42)"
                : "rgba(15, 23, 42, 0.025)",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-6 w-6 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
                {tweet.quotedTweet.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tweet.quotedTweet.avatarUrl}
                    alt={tweet.quotedTweet.name}
                    crossOrigin="anonymous"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-sky-500 text-white font-bold text-[10px]">
                    {(tweet.quotedTweet.name || "X").slice(0, 1)}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0 min-w-0 leading-snug">
                <span className="truncate font-bold text-[13.5px]">
                  {tweet.quotedTweet.name || "نام کاربر"}
                </span>
                <VerifiedBadge type={tweet.quotedTweet.verified} />
                <span
                  dir="ltr"
                  className="truncate text-[12.5px] font-normal"
                  style={{
                    color: themeStyle.muted,
                    unicodeBidi: "isolate",
                  }}
                >
                  @{tweet.quotedTweet.handle || "username"}
                </span>
              </div>
            </div>

            {tweet.quotedTweet.text && (
              <div
                style={{
                  fontSize: `${Math.max(13, Math.round(typography.fontSize * 0.88))}px`,
                  lineHeight: typography.lineHeight,
                  fontWeight: typography.fontWeight,
                }}
                className="mt-2 whitespace-pre-wrap break-words text-start"
              >
                <FormattedTweetText
                  text={tweet.quotedTweet.text}
                  accentColor={styleSettings.accentColor}
                />
              </div>
            )}

            {tweet.quotedTweet.mediaUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-black/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tweet.quotedTweet.mediaUrl}
                  alt={tweet.quotedTweet.mediaAlt || "تصویر توییت نقل‌قول‌شده"}
                  crossOrigin="anonymous"
                  className="max-h-[300px] w-full object-cover"
                />
              </div>
            )}
          </div>
        )}

        {/* Timestamp */}
        {tweet.visibility.timestamp && tweet.dateTime && (
          <div
            className="mt-4 text-[13.5px] font-normal text-start"
            style={{ color: themeStyle.muted }}
          >
            {tweet.dateTime}
          </div>
        )}

        {/* Read-only Interaction Metrics Bar */}
        {tweet.metrics &&
          (tweet.metrics.replies !== undefined ||
            tweet.metrics.retweets !== undefined ||
            tweet.metrics.likes !== undefined ||
            tweet.metrics.views !== undefined ||
            tweet.metrics.bookmarks !== undefined) && (
            <footer
              className="mt-3.5 pt-3 flex items-center justify-between gap-2 text-[13px]"
              style={{
                borderTop: `1px solid ${themeStyle.divider}`,
                color: themeStyle.muted,
              }}
            >
              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                {tweet.metrics.replies !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <MessageCircle className="h-[17px] w-[17px] stroke-[1.75]" />
                    <span
                      dir="ltr"
                      className="bidi-isolate tabular-nums font-medium"
                    >
                      {tweet.metrics.replies}
                    </span>
                  </div>
                )}

                {tweet.metrics.retweets !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <Repeat2 className="h-[18px] w-[18px] stroke-[1.75]" />
                    <span
                      dir="ltr"
                      className="bidi-isolate tabular-nums font-medium"
                    >
                      {tweet.metrics.retweets}
                    </span>
                  </div>
                )}

                {tweet.metrics.likes !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <Heart className="h-[17px] w-[17px] stroke-[1.75]" />
                    <span
                      dir="ltr"
                      className="bidi-isolate tabular-nums font-medium"
                    >
                      {tweet.metrics.likes}
                    </span>
                  </div>
                )}

                {tweet.metrics.views !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <BarChart2 className="h-[17px] w-[17px] stroke-[1.75]" />
                    <span
                      dir="ltr"
                      className="bidi-isolate tabular-nums font-medium"
                    >
                      {tweet.metrics.views}
                    </span>
                  </div>
                )}
              </div>

              {tweet.metrics.bookmarks !== undefined && (
                <div className="flex items-center gap-1 shrink-0">
                  <Bookmark className="h-[17px] w-[17px] stroke-[1.75]" />
                  <span
                    dir="ltr"
                    className="bidi-isolate tabular-nums font-medium text-[12.5px]"
                  >
                    {tweet.metrics.bookmarks}
                  </span>
                </div>
              )}
            </footer>
          )}
      </article>

      {styleSettings.showWatermark && (
        <div
          dir="ltr"
          className="mt-3 text-[11px] font-medium tracking-wide opacity-75"
          style={{
            color:
              styleSettings.backgroundMode === "transparent"
                ? "#64748b"
                : "#ffffff",
            textShadow: "0 1px 4px rgba(0,0,0,0.28)",
          }}
        >
          Made with XFrame
        </div>
      )}
    </div>
  );
}
