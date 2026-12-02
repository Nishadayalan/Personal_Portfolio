import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, Silkscreen, DotGothic16, M_PLUS_1p } from "next/font/google";
import { profile, site, projects } from "@/content/profile";
import "./globals.css";

const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"], weight: ["400", "700"] });
const silkscreen = Silkscreen({ variable: "--font-silkscreen", subsets: ["latin"], weight: ["400"] });
// Japanese glyphs are served as unicode-range slices on demand (only latin is preloaded).
const dotgothic = DotGothic16({ variable: "--font-dotgothic", subsets: ["latin"], weight: "400" });
const mplus = M_PLUS_1p({ variable: "--font-mplus", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${profile.name}` },
  description: profile.seoDescription,
  applicationName: "NISHA.EXE",
  authors: [{ name: profile.name, url: profile.links.github.href ?? undefined }],
  keywords: [
    "Nisha D",
    "Full-Stack Developer",
    "Java",
    "Spring Boot",
    "Spring Security",
    "React",
    "PostgreSQL",
    "FastAPI",
    "Portfolio",
    "Chennai",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: site.title,
    description: profile.seoDescription,
    siteName: "NISHA.EXE — Pixel Japan",
    locale: "en_IN",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: site.title, description: profile.seoDescription },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#9ed3e8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0a1f" },
  ],
};

/**
 * Runs before first paint:
 *  1. theme = saved override, else visitor's local time (day 6–16, evening 16–19, night otherwise)
 *  2. --s = integer pixel scale for the art (2..6) from the viewport
 * Static HTML ships data-theme="day"; this script corrects it with no flash.
 */
const BOOT = `(function(){try{var d=document.documentElement,t=null;try{t=localStorage.getItem("nisha.theme")}catch(e){}
if(t!=="day"&&t!=="evening"&&t!=="night"){var h=new Date().getHours();t=h>=6&&h<16?"day":h>=16&&h<19?"evening":"night"}
d.setAttribute("data-theme",t);
function s(){var w=innerWidth,v=innerHeight,k=Math.max(2,Math.min(6,Math.floor(w/240),Math.floor(v/270)));d.style.setProperty("--s",k)}
s();addEventListener("resize",s);
if(matchMedia("(prefers-reduced-motion: reduce)").matches)d.setAttribute("data-motion","reduced")}catch(e){}})()`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.nameKatakana,
  jobTitle: profile.role,
  description: profile.seoDescription,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Saveetha Engineering College" },
  knowsAbout: ["Java", "Spring Boot", "Spring Security", "React", "PostgreSQL", "FastAPI", "Docker", "AWS", "RAG"],
  sameAs: [profile.links.github.href, profile.links.linkedin.href].filter(Boolean),
  owns: projects.map((p) => ({ "@type": "CreativeWork", name: p.fullName ?? p.name, description: p.description })),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="day"
      suppressHydrationWarning
      className={`${pixelify.variable} ${silkscreen.variable} ${dotgothic.variable} ${mplus.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
