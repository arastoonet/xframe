export type VerifiedType = "none" | "blue" | "gold" | "gray";

export type CardThemeId =
  | "classic-light"
  | "dim"
  | "lights-out"
  | "glassmorphism"
  | "minimal"
  | "neo-brutalist"
  | "gradient-card";

export type FontFamilyId =
  | "vazirmatn"
  | "estedad"
  | "arad"
  | "lalezar"
  | "markazi"
  | "noto-arabic"
  | "inter"
  | "custom";

export interface CustomFontData {
  name: string;
  familyName: string;
  dataUrl: string;
  format: string;
}

export type TextDirectionMode = "auto" | "rtl" | "ltr";

export type AspectRatioPreset = "auto" | "1:1" | "4:5" | "16:9";

export type BackgroundMode = "preset" | "solid" | "gradient" | "transparent";

export type ExportScale = 1 | 2 | 3;

export type ExportFormat = "png" | "jpeg" | "webp";

export type EditorTab = "content" | "style" | "typography" | "export";

export interface TweetMetrics {
  replies?: string;
  retweets?: string;
  likes?: string;
  views?: string;
  bookmarks?: string;
}

export interface TweetVisibility {
  timestamp: boolean;
  xLogo: boolean;
}

export interface QuotedTweetData {
  name: string;
  handle: string;
  avatarUrl: string;
  verified: VerifiedType;
  text: string;
  mediaUrl: string;
  mediaAlt: string;
  dateTime: string;
}

export interface TweetData {
  name: string;
  handle: string;
  avatarUrl: string;
  verified: VerifiedType;
  text: string;
  mediaUrl: string;
  mediaAlt: string;
  dateTime: string;
  visibility: TweetVisibility;
  metrics?: TweetMetrics | null;
  quotedTweet?: QuotedTweetData | null;
}

export interface StyleSettings {
  theme: CardThemeId;
  backgroundMode: BackgroundMode;
  backgroundPresetId: string;
  solidColor: string;
  gradientStart: string;
  gradientEnd: string;
  gradientAngle: number;
  padding: number;
  borderRadius: number;
  shadowIntensity: number; // 0..100
  cardWidth: number; // px
  aspectRatio: AspectRatioPreset;
  accentColor: string;
  showWatermark: boolean;
}

export interface TypographySettings {
  fontFamily: FontFamilyId;
  direction: TextDirectionMode;
  fontSize: number; // px
  lineHeight: number; // multiplier e.g. 1.7
  fontWeight: number; // 400..800
}

export interface ExportSettings {
  scale: ExportScale;
  format: ExportFormat;
}

export interface BackgroundPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  css: string;
  category: "gradient" | "mesh" | "solid" | "pastel";
}

export interface FontOption {
  id: FontFamilyId;
  labelFa: string;
  labelEn: string;
  familyCss: string;
  sampleText: string;
  isLocal?: boolean;
  badge?: string;
}

export interface CardThemeOption {
  id: CardThemeId;
  labelFa: string;
  labelEn: string;
  previewBg: string;
  previewBorder: string;
  previewText: string;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}
