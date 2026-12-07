import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";

const shimmerDark = "animate-pulse rounded-full bg-white/[0.1]";
const shimmerCard =
  "animate-pulse rounded-full bg-[#1d1d1f]/[0.08] dark:bg-white/[0.08]";

export default function ChangelogVersionLoading() {
  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main aria-busy="true" aria-live="polite">
        {/* Compact Obsidian Keynote Hero Skeleton */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-10">
          <div className="landing-shell" style={{ maxWidth: 960 }}>
            <div className="relative overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:px-11 md:pt-10 md:pb-10 lg:rounded-[40px] lg:px-12">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className={`h-3.5 w-48 ${shimmerDark}`} />
                <div className={`h-7 w-44 ${shimmerDark}`} />
              </div>

              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="space-y-3">
                  <div className={`h-3.5 w-24 ${shimmerDark}`} />
                  <div className={`h-12 w-44 ${shimmerDark}`} />
                  <div className="flex gap-2 pt-2">
                    <div className={`h-6 w-24 ${shimmerDark}`} />
                    <div className={`h-6 w-20 ${shimmerDark}`} />
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className={`h-10 w-32 ${shimmerDark}`} />
                  <div className={`h-10 w-24 ${shimmerDark}`} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Reading Card Skeleton */}
        <section className="pb-10 md:pb-12">
          <div className="landing-shell" style={{ maxWidth: 960 }}>
            <div className="bento-tile p-6 md:p-10">
              <div className="mb-8 rounded-[20px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-5">
                <div className={`mb-3 h-3 w-24 ${shimmerCard}`} />
                <div className="flex flex-wrap gap-2">
                  <div className={`h-8 w-36 ${shimmerCard}`} />
                  <div className={`h-8 w-32 ${shimmerCard}`} />
                  <div className={`h-8 w-28 ${shimmerCard}`} />
                </div>
              </div>

              <div className="space-y-4">
                <div className={`h-7 w-1/3 ${shimmerCard}`} />
                <div className={`h-4 w-full ${shimmerCard}`} />
                <div className={`h-4 w-[92%] ${shimmerCard}`} />
                <div className={`h-4 w-[80%] ${shimmerCard}`} />
                <div className={`mt-8 h-7 w-2/5 ${shimmerCard}`} />
                <div className={`h-4 w-full ${shimmerCard}`} />
                <div className={`h-4 w-[88%] ${shimmerCard}`} />
                <div className={`h-4 w-[70%] ${shimmerCard}`} />
              </div>
            </div>
          </div>
        </section>

        {/* Previous / Next Version Bento Cards Skeleton */}
        <section className="pb-20 md:pb-28">
          <div className="landing-shell" style={{ maxWidth: 960 }}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="bento-tile flex flex-col gap-2.5 p-6">
                <div className={`h-3 w-20 ${shimmerCard}`} />
                <div className={`h-5 w-28 ${shimmerCard}`} />
                <div className={`h-3.5 w-32 ${shimmerCard}`} />
              </div>
              <div className="bento-tile flex flex-col items-end gap-2.5 p-6">
                <div className={`h-3 w-20 ${shimmerCard}`} />
                <div className={`h-5 w-28 ${shimmerCard}`} />
                <div className={`h-3.5 w-32 ${shimmerCard}`} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
