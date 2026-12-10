import { Hero } from "@/components/Hero";
import { SiteFooter } from "@/components/SiteFooter";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { shisha } from "@/lib/menu-data";
import { toMenuJsonLd } from "@/lib/structured-data";

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <MenuExplorer category={shisha} />
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        // Static, server-generated data — no user input is interpolated.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toMenuJsonLd(shisha)).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
