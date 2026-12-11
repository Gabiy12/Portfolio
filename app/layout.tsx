import type { Metadata } from "next";
import { content } from "@/lib/server";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/baskervville/latin-400.css";
import "@fontsource/baskervville/latin-400-italic.css";
import "./style.css";
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const p = await content();
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: p.seoTitle,
    description: p.seoDescription,
    openGraph: {
      title: p.seoTitle,
      description: p.seoDescription,
      images: ["/opengraph-image"],
    },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('jght-theme')||'light'}catch{}",
          }}
        />
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
