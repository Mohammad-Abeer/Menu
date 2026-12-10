import { LogoMark } from "@/components/brand/Logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16 pb-32 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <LogoMark className="size-10" />
          <div>
            <p className="font-light tracking-tight">select lounge</p>
            <p className="text-sm text-faint">À la carte menu</p>
          </div>
        </div>
        <ul className="max-w-md space-y-2 text-sm leading-relaxed text-faint">
          <li>All prices are in GBP and include VAT.</li>
          <li>Shisha is served to guests aged 18 and over only. Smoking is harmful to your health.</li>
          <li>Please speak to your host about any allergies before ordering.</li>
        </ul>
      </div>
    </footer>
  );
}
