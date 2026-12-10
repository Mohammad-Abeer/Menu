import { LogoMark, Wordmark } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";
import { formatPriceShort } from "@/lib/format";
import { menuStats } from "@/lib/menu-data";

export function Hero() {
  const stats = [
    { value: String(menuStats.tiers), label: "Tiers" },
    { value: String(menuStats.flavours), label: "Flavours" },
    { value: formatPriceShort(menuStats.from), label: "From" },
  ];

  return (
    <header className="grain relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* Ambient light */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[38%] size-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-iris opacity-[0.13] blur-[120px]" />
        <div className="absolute -left-40 top-10 size-[28rem] rounded-full bg-iris-pink/20 blur-[140px]" />
        <div className="absolute -right-40 bottom-0 size-[30rem] rounded-full bg-iris-teal/15 blur-[140px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-ink)_85%)]" />
      </div>

      <nav className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 text-xs uppercase tracking-[0.25em] text-muted">
        <span>Select Lounge</span>
        <span>Shisha · 18+</span>
      </nav>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="animate-rise">
          <LogoMark animated className="mx-auto size-36 animate-float drop-shadow-[0_0_40px_rgba(167,139,250,0.35)] sm:size-44" />
        </div>

        <h1 className="mt-8 animate-rise [animation-delay:120ms]">
          <span className="sr-only">Select Lounge — à la carte menu</span>
          <Wordmark className="text-6xl text-fg sm:text-7xl" />
        </h1>

        <p className="mt-6 animate-rise font-display text-2xl italic text-fg/85 [animation-delay:240ms] sm:text-3xl">
          <span className="text-iris">à la carte</span> menu
        </p>

        <dl className="mt-12 grid animate-rise grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-white/[0.02] backdrop-blur-sm [animation-delay:360ms]">
          {stats.map((s) => (
            <div key={s.label} className="px-6 py-4 sm:px-10">
              <dt className="text-[0.65rem] uppercase tracking-[0.25em] text-faint">{s.label}</dt>
              <dd className="mt-1 font-display text-2xl tabular-nums text-fg sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>

        <a
          href="#menu"
          className="group mt-12 inline-flex animate-rise items-center gap-3 rounded-full bg-fg px-7 py-3.5 text-sm font-medium text-ink transition hover:bg-white [animation-delay:480ms]"
        >
          Explore the menu
          <Icon name="arrowDown" className="transition-transform duration-500 group-hover:translate-y-0.5" />
        </a>
      </div>

      <div aria-hidden className="relative z-10 mx-auto mb-8 h-12 w-px overflow-hidden bg-line">
        <div className="h-1/2 w-full animate-[float_2.4s_ease-in-out_infinite] bg-gradient-to-b from-transparent to-fg/60" />
      </div>
    </header>
  );
}
