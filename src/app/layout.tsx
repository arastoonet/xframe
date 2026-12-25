import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ایکس فریم | XFrame — استودیو ساخت اسکرین‌شات توییت",
  description:
    "ساخت و شخصی‌سازی تصاویر باکیفیت از توییت‌های X (توییتر) با XFrame — پشتیبانی کامل از زبان فارسی، چیدمان RTL، ریتوییت کوت و فونت‌های فارسی",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Estedad:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=Lalezar&family=Markazi+Text:wght@400;500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700;800&family=Vazirmatn:wght@300;400;500;600;700;800;900&display=swap"
          crossOrigin="anonymous"
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-ui antialiased selection:bg-sky-500/20 selection:text-sky-600 dark:selection:text-sky-300"
      >
        {children}
      </body>
    </html>
  );
}
