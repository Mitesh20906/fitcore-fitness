import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getMetadataBase } from "@/lib/seo";
import { ThemeProvider } from "@/components/theme/theme-provider";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "FitCore Fitness — Train Strong. Live Better.",
    template: "%s | FitCore Fitness",
  },
  description:
    "FitCore Fitness gyms and yoga studios across Bengaluru. Explore strength, yoga, cardio, and 1-on-1 personal training programs.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "FitCore Fitness",
    title: "FitCore Fitness — Train Strong. Live Better.",
    description:
      "FitCore Fitness gyms and yoga studios across Bengaluru. Explore strength, yoga, cardio, and 1-on-1 personal training programs.",
    images: [
      {
        url: "/images/hero-fitness.jpg",
        alt: "Athletes training inside a modern FitCore Fitness studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FitCore Fitness — Train Strong. Live Better.",
    description:
      "FitCore Fitness gyms and yoga studios across Bengaluru. Explore strength, yoga, cardio, and 1-on-1 personal training programs.",
    images: ["/images/hero-fitness.jpg"],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k="fitcore-theme";var t=localStorage.getItem(k)||"system";if(t!=="light"&&t!=="dark"&&t!=="system"){t="system";}var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.classList.toggle("light",!d);r.dataset.theme=t;var m=document.querySelector('meta[name="color-scheme"]');if(m){m.setAttribute("content",t==="system"?"light dark":(d?"dark":"light"));}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
