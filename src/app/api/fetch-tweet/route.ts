import { NextRequest, NextResponse } from "next/server";
import type { VerifiedType } from "@/types/tweet";

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .trim()
  );
}

function extractTweetId(url: string): string | null {
  const match = url.match(/(?:twitter\.com|x\.com)\/[^/]+\/status\/(\d+)/i);
  return match ? match[1] : null;
}

/**
 * Fetches an external image URL on the server and returns a base64 Data URL
 * so html-to-image can export it cleanly without CORS issues.
 */
async function fetchImageAsDataUrl(imageUrl?: string | null): Promise<string> {
  if (!imageUrl) return "";
  try {
    const res = await fetch(imageUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; XFrame/1.0)",
      },
      signal: AbortSignal.timeout(7000),
      next: { revalidate: 0 },
    });
    if (!res.ok) return imageUrl;

    const contentType = res.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) return imageUrl;

    const arrayBuffer = await res.arrayBuffer();
    // Guard against unexpectedly huge payloads (> 8 MB)
    if (arrayBuffer.byteLength > 8 * 1024 * 1024) return imageUrl;

    const base64 = Buffer.from(arrayBuffer).toString("base64");
    return `data:${contentType};base64,${base64}`;
  } catch {
    return imageUrl;
  }
}

function formatTweetDate(raw?: string): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;

  try {
    return new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed);
  } catch {
    return raw;
  }
}

function mapFxVerified(author?: {
  verification?: { verified?: boolean; type?: string };
}): VerifiedType {
  if (!author?.verification?.verified) return "none";
  const t = (author.verification.type || "").toLowerCase();
  if (t.includes("business") || t.includes("gold")) return "gold";
  if (t.includes("government") || t.includes("gray")) return "gray";
  return "blue";
}

function formatCompactNumber(value?: number | null): string | undefined {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return undefined;
  }
  if (value >= 1_000_000) {
    const num = (value / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${num}M`;
  }
  if (value >= 1_000) {
    const num = (value / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${num}K`;
  }
  return String(Math.round(value));
}

function highResAvatar(url?: string): string {
  if (!url) return "";
  return url.replace(/_normal(\.[a-zA-Z0-9]+)$/, "_400x400$1");
}

function extractFxPhotoUrl(t: {
  media?: {
    photos?: Array<{ url?: string; altText?: string }>;
    videos?: Array<{ thumbnail_url?: string }>;
    all?: Array<{ type?: string; url?: string; thumbnail_url?: string }>;
  };
}): { url?: string; alt: string } {
  const firstPhoto = t.media?.photos?.[0];
  if (firstPhoto?.url) {
    return { url: firstPhoto.url, alt: firstPhoto.altText || "" };
  }
  const allPhoto = t.media?.all?.find((m) => m.type === "photo" && m.url);
  if (allPhoto?.url) {
    return { url: allPhoto.url, alt: "" };
  }
  const videoThumb =
    t.media?.videos?.[0]?.thumbnail_url ||
    t.media?.all?.find((m) => Boolean(m.thumbnail_url))?.thumbnail_url;
  if (videoThumb) {
    return { url: videoThumb, alt: "" };
  }
  return { url: undefined, alt: "" };
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url")?.trim();

  if (!url) {
    return NextResponse.json(
      { error: "لطفاً لینک معتبر توییت را وارد کنید." },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return NextResponse.json(
      { error: "فرمت لینک واردشده معتبر نیست." },
      { status: 400 }
    );
  }

  const host = parsedUrl.hostname.toLowerCase();
  const isTwitterHost =
    host === "x.com" ||
    host === "www.x.com" ||
    host === "twitter.com" ||
    host === "www.twitter.com" ||
    host === "mobile.twitter.com";

  const tweetId = extractTweetId(url);
  if (!isTwitterHost || !tweetId) {
    return NextResponse.json(
      {
        error: "لینک باید مربوط به یک پست در X (twitter.com یا x.com) باشد.",
      },
      { status: 400 }
    );
  }

  // Attempt 1: FxTwitter public API (includes full text, avatar, verification, and media photos/thumbnails)
  try {
    const fxRes = await fetch(`https://api.fxtwitter.com/status/${tweetId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; XFrame/1.0)",
      },
      signal: AbortSignal.timeout(9000),
      next: { revalidate: 0 },
    });

    if (fxRes.ok) {
      const fxData = await fxRes.json();
      const t = fxData?.tweet;
      if (t) {
        const rawAvatar = highResAvatar(t.author?.avatar_url);
        const outerMedia = extractFxPhotoUrl(t);

        const q = t.quote;
        const quotedRawAvatar = q ? highResAvatar(q.author?.avatar_url) : "";
        const quotedMedia = q ? extractFxPhotoUrl(q) : { url: undefined, alt: "" };

        const [avatarUrl, mediaUrl, quotedAvatarUrl, quotedMediaUrl] =
          await Promise.all([
            fetchImageAsDataUrl(rawAvatar),
            fetchImageAsDataUrl(outerMedia.url),
            q ? fetchImageAsDataUrl(quotedRawAvatar) : Promise.resolve(""),
            q ? fetchImageAsDataUrl(quotedMedia.url) : Promise.resolve(""),
          ]);

        const quotedTweet = q
          ? {
              name: q.author?.name || "X User",
              handle: q.author?.screen_name || "",
              text: q.text || "",
              dateTime: formatTweetDate(q.created_at),
              avatarUrl: quotedAvatarUrl,
              mediaUrl: quotedMediaUrl,
              mediaAlt: quotedMedia.alt,
              verified: mapFxVerified(q.author),
            }
          : null;

        const metrics = {
          replies: formatCompactNumber(t.replies),
          retweets: formatCompactNumber(t.retweets),
          likes: formatCompactNumber(t.likes),
          views: formatCompactNumber(t.views),
          bookmarks: formatCompactNumber(t.bookmarks),
        };
        const hasMetrics = Object.values(metrics).some((v) => v !== undefined);

        return NextResponse.json({
          success: true,
          tweet: {
            name: t.author?.name || "X User",
            handle: t.author?.screen_name || "",
            text: t.text || "",
            dateTime: formatTweetDate(t.created_at),
            avatarUrl,
            mediaUrl,
            mediaAlt: outerMedia.alt,
            verified: mapFxVerified(t.author),
            metrics: hasMetrics ? metrics : null,
            quotedTweet,
          },
          note: quotedTweet
            ? "متن، تصاویر، آمار تعامل و توییت نقل‌قول‌شده (Quote) با موفقیت دریافت شدند."
            : mediaUrl
            ? "متن، تصویر پروفایل، تصویر داخل توییت و آمار تعامل با موفقیت دریافت شد."
            : "متن، اطلاعات پروفایل و آمار تعامل توییت با موفقیت دریافت شد.",
        });
      }
    }
  } catch {
    // Fall through to syndication API
  }

  // Attempt 2: Twitter public syndication API (also includes photos and avatar)
  try {
    const syndicationUrl = `https://cdn.syndication.twimg.com/tweet-result?id=${tweetId}&lang=fa&token=0`;
    const synRes = await fetch(syndicationUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; XFrame/1.0)",
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 0 },
    });

    if (synRes.ok) {
      const s = await synRes.json();
      if (s?.text || s?.user) {
        const rawAvatar = highResAvatar(s.user?.profile_image_url_https);
        const photoUrl: string | undefined =
          s.mediaDetails?.[0]?.media_url_https || s.photos?.[0]?.url;

        const sq = s.quoted_tweet;
        const sqRawAvatar = sq
          ? highResAvatar(sq.user?.profile_image_url_https)
          : "";
        const sqPhotoUrl: string | undefined = sq
          ? sq.mediaDetails?.[0]?.media_url_https || sq.photos?.[0]?.url
          : undefined;

        const [avatarUrl, mediaUrl, sqAvatarUrl, sqMediaUrl] =
          await Promise.all([
            fetchImageAsDataUrl(rawAvatar),
            fetchImageAsDataUrl(photoUrl),
            sq ? fetchImageAsDataUrl(sqRawAvatar) : Promise.resolve(""),
            sq ? fetchImageAsDataUrl(sqPhotoUrl) : Promise.resolve(""),
          ]);

        const quotedTweet = sq
          ? {
              name: sq.user?.name || "X User",
              handle: sq.user?.screen_name || "",
              text: decodeHtmlEntities(sq.text || ""),
              dateTime: formatTweetDate(sq.created_at),
              avatarUrl: sqAvatarUrl,
              mediaUrl: sqMediaUrl,
              mediaAlt: sq.mediaDetails?.[0]?.ext_alt_text || "",
              verified: sq.user?.is_blue_verified
                ? "blue"
                : sq.user?.verified
                ? "blue"
                : "none",
            }
          : null;

        const synMetrics = {
          replies: formatCompactNumber(s.conversation_count),
          retweets: formatCompactNumber(s.retweet_count),
          likes: formatCompactNumber(s.favorite_count),
        };
        const hasSynMetrics = Object.values(synMetrics).some(
          (v) => v !== undefined
        );

        return NextResponse.json({
          success: true,
          tweet: {
            name: s.user?.name || "X User",
            handle: s.user?.screen_name || "",
            text: decodeHtmlEntities(s.text || ""),
            dateTime: formatTweetDate(s.created_at),
            avatarUrl,
            mediaUrl,
            mediaAlt: s.mediaDetails?.[0]?.ext_alt_text || "",
            verified: s.user?.is_blue_verified
              ? "blue"
              : s.user?.verified
              ? "blue"
              : "none",
            metrics: hasSynMetrics ? synMetrics : null,
            quotedTweet,
          },
          note: quotedTweet
            ? "متن، تصاویر، آمار تعامل و توییت نقل‌قول‌شده (Quote) با موفقیت دریافت شدند."
            : mediaUrl
            ? "متن، تصویر پروفایل، تصویر داخل توییت و آمار تعامل با موفقیت دریافت شد."
            : "متن، اطلاعات پروفایل و آمار تعامل توییت با موفقیت دریافت شد.",
        });
      }
    }
  } catch {
    // Fall through to oEmbed fallback
  }

  // Attempt 3: Official public oEmbed endpoint (text & author fallback only)
  try {
    const oembedUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(
      url
    )}&omit_script=true&dnt=true`;

    const res = await fetch(oembedUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; XFrame/1.0)",
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 0 },
    });

    if (res.ok) {
      const data = await res.json();
      const rawHtml: string = data.html ?? "";
      const paragraphMatch = rawHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
      const text = paragraphMatch ? stripTags(paragraphMatch[1]) : stripTags(rawHtml);

      const authorUrl: string = data.author_url ?? "";
      const handleMatch = authorUrl.match(/(?:twitter\.com|x\.com)\/([^/?#]+)/i);
      const handle = handleMatch ? handleMatch[1] : "";

      const dateMatch = rawHtml.match(/<a[^>]+status\/\d+[^>]*>([^<]+)<\/a>/i);
      const dateTime = dateMatch ? decodeHtmlEntities(dateMatch[1].trim()) : "";

      return NextResponse.json({
        success: true,
        tweet: {
          name: data.author_name || "X User",
          handle,
          text,
          dateTime,
        },
        note: "اطلاعات پایه از طریق oEmbed دریافت شد. در صورت وجود تصویر در توییت می‌توانید آن را دستی آپلود کنید.",
      });
    }
  } catch {
    // Fall through to graceful error message below
  }

  return NextResponse.json(
    {
      error:
        "دریافت خودکار توییت به دلیل محدودیت‌های API شبکه X یا دسترسی اینترنت انجام نشد. می‌توانید متن و جزئیات توییت را به‌صورت دستی در ویرایشگر وارد کنید.",
    },
    { status: 502 }
  );
}
