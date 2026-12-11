import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";

const shimmerLight =
  "animate-pulse rounded-lg bg-black/[0.06] dark:bg-white/[0.08]";
const shimmerDark = "animate-pulse rounded-lg bg-white/[0.1]";

function HeroSkeleton() {
  return (
    <section className="pt-[88px] pb-6 md:pt-[96px] md:pb-8">
      <div className="landing-shell">
        <div className="rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:rounded-[40px] md:px-12 md:pt-11 md:pb-11 lg:px-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className={`h-3.5 w-56 ${shimmerDark}`} />
            <div className={`h-7 w-40 rounded-full ${shimmerDark}`} />
          </div>
          <div className={`mb-3 h-3 w-28 ${shimmerDark}`} />
          <div className="space-y-3">
            <div className={`h-10 w-full max-w-[720px] ${shimmerDark}`} />
            <div className={`h-10 w-3/4 max-w-[540px] ${shimmerDark}`} />
          </div>
          <div className={`mt-5 h-4 w-full max-w-[620px] ${shimmerDark}`} />
          <div className={`mt-2 h-4 w-2/3 max-w-[420px] ${shimmerDark}`} />
          <div className="mt-7 border-t border-white/[0.1] pt-6">
            <div className={`h-4 w-full max-w-[680px] ${shimmerDark}`} />
            <div className={`mt-2 h-4 w-1/2 max-w-[360px] ${shimmerDark}`} />
          </div>
        </div>
      </div>
    </section>
  );
}

function TldrSkeleton() {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="bento-tile-accent p-7 md:p-10 lg:p-12">
          <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <div className={`h-3 w-24 ${shimmerLight}`} />
              <div className={`mt-3 h-8 w-3/4 ${shimmerLight}`} />
            </div>
            <ul className="m-0 flex list-none flex-col gap-3.5 p-0 md:col-span-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3.5 rounded-[18px] border border-[var(--bento-border)] bg-[var(--bento-tile)]/80 px-4 py-3.5"
                >
                  <div
                    className={`size-6 shrink-0 rounded-full ${shimmerLight}`}
                  />
                  <div className={`h-4 w-[88%] ${shimmerLight}`} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function TwoColumnSkeleton() {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bento-tile p-7 md:p-9">
              <div className={`h-3 w-24 ${shimmerLight}`} />
              <div className={`mt-3 mb-5 h-7 w-3/4 ${shimmerLight}`} />
              <div className={`h-4 w-full ${shimmerLight}`} />
              <div className={`mt-2 h-4 w-[90%] ${shimmerLight}`} />
              <div className={`mt-2 h-4 w-[78%] ${shimmerLight}`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonTableSkeleton() {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className={`h-3 w-24 ${shimmerLight}`} />
        <div className={`mt-3 mb-7 h-8 w-2/3 max-w-[520px] ${shimmerLight}`} />
        <div className="bento-tile overflow-hidden">
          <div className="border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/70 px-6 py-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className={`h-3 w-20 ${shimmerLight}`} />
              <div className={`h-3 w-24 ${shimmerLight}`} />
              <div className={`h-3 w-24 ${shimmerLight}`} />
            </div>
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="border-b border-[var(--bento-border)] px-6 py-5 last:border-b-0"
            >
              <div className="grid gap-4 md:grid-cols-3">
                <div className={`h-4 w-3/4 ${shimmerLight}`} />
                <div className={`h-4 w-[90%] ${shimmerLight}`} />
                <div className={`h-4 w-[80%] ${shimmerLight}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StepsSkeleton() {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="bento-tile p-7 md:p-10 lg:p-12">
          <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <div className={`h-3 w-24 ${shimmerLight}`} />
              <div className={`mt-3 h-8 w-3/4 ${shimmerLight}`} />
            </div>
            <ol className="m-0 flex list-none flex-col divide-y divide-[var(--bento-border)] p-0 md:col-span-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <li
                  key={i}
                  className="flex items-start gap-4 py-4.5 first:pt-0 last:pb-0"
                >
                  <div
                    className={`size-7 shrink-0 rounded-full ${shimmerLight}`}
                  />
                  <div className="flex-1 space-y-2">
                    <div className={`h-4 w-full ${shimmerLight}`} />
                    <div className={`h-4 w-[80%] ${shimmerLight}`} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function VerdictSkeleton() {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="bento-tile p-7 md:p-10 lg:p-12">
          <div className="max-w-[780px]">
            <div className={`h-3 w-24 ${shimmerLight}`} />
            <div className={`mt-3 mb-5 h-8 w-3/4 ${shimmerLight}`} />
            <div className={`h-4 w-full ${shimmerLight}`} />
            <div className={`mt-2 h-4 w-[92%] ${shimmerLight}`} />
            <div className={`mt-2 h-4 w-[70%] ${shimmerLight}`} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FaqSkeleton() {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="grid items-start gap-8 md:grid-cols-12 md:gap-6">
          <div className="bento-tile p-7 md:col-span-5 md:p-8">
            <div className={`h-3 w-24 ${shimmerLight}`} />
            <div className={`mt-3 h-8 w-3/4 ${shimmerLight}`} />
          </div>
          <div className="rounded-[28px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/60 p-3 sm:p-4 md:col-span-7 md:p-5">
            {/* Open first tile */}
            <div className="mb-2.5 rounded-[18px] border border-black/[0.08] bg-white/60 px-6 py-4 dark:border-white/[0.08] dark:bg-black/40">
              <div className={`mb-3 h-5 w-2/3 ${shimmerLight}`} />
              <div className={`h-4 w-full ${shimmerLight}`} />
              <div className={`mt-2 h-4 w-[80%] ${shimmerLight}`} />
            </div>
            {/* Joined closed tiles */}
            <div className="divide-y divide-black/[0.06] overflow-hidden rounded-[18px] border border-black/[0.08] bg-white/60 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-black/40">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div className={`h-5 w-3/4 ${shimmerLight}`} />
                  <div className={`size-4 shrink-0 rounded ${shimmerLight}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaSkeleton() {
  return (
    <section className="pt-6 pb-20 md:pt-8 md:pb-28">
      <div className="landing-shell">
        <div className="bento-tile-accent flex flex-col gap-6 p-7 md:flex-row md:items-center md:justify-between md:p-10 lg:p-12">
          <div className="w-full max-w-[560px]">
            <div className={`h-3 w-24 ${shimmerLight}`} />
            <div className={`mt-3 mb-4 h-8 w-3/4 ${shimmerLight}`} />
            <div className={`h-4 w-full ${shimmerLight}`} />
            <div className={`mt-2 h-4 w-[80%] ${shimmerLight}`} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className={`h-11 w-32 rounded-full ${shimmerLight}`} />
            <div className={`h-11 w-28 rounded-full ${shimmerLight}`} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ArticleLayoutSkeleton() {
  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main aria-busy="true" aria-live="polite">
        <HeroSkeleton />
        <TldrSkeleton />
        <TwoColumnSkeleton />
        <ComparisonTableSkeleton />
        <StepsSkeleton />
        <VerdictSkeleton />
        <FaqSkeleton />
        <CtaSkeleton />
      </main>
      <Footer />
    </div>
  );
}
