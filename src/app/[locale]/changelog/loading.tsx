import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";

const shimmerDark = "animate-pulse rounded-full bg-white/[0.1]";
const shimmerCard =
  "animate-pulse rounded-full bg-[#1d1d1f]/[0.08] dark:bg-white/[0.08]";

export default function ChangelogLoading() {
  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main aria-busy="true" aria-live="polite">
        {/* Obsidian Keynote Hero Skeleton */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-12">
          <div className="landing-shell">
            <div className="relative overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:px-12 md:pt-11 md:pb-11 lg:rounded-[40px] lg:px-14">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className={`h-3.5 w-36 ${shimmerDark}`} />
                <div className={`h-7 w-52 ${shimmerDark}`} />
              </div>

              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="w-full max-w-[680px] space-y-3">
                  <div className={`h-3.5 w-24 ${shimmerDark}`} />
                  <div className={`h-11 w-4/5 max-w-[520px] ${shimmerDark}`} />
                  <div className={`h-4 w-full max-w-[560px] ${shimmerDark}`} />
                  <div className={`h-4 w-2/3 max-w-[380px] ${shimmerDark}`} />
                </div>
                <div className={`h-11 w-36 shrink-0 ${shimmerDark}`} />
              </div>

              <div className="mt-8 flex flex-wrap gap-2 border-t border-white/[0.1] pt-6">
                <div className={`h-8 w-36 ${shimmerDark}`} />
                <div className={`h-8 w-32 ${shimmerDark}`} />
                <div className={`h-8 w-28 ${shimmerDark}`} />
              </div>
            </div>
          </div>
        </section>

        {/* Bento Release Timeline Skeleton */}
        <section className="pt-4 pb-20 md:pt-6 md:pb-28">
          <div className="landing-shell">
            <ol className="m-0 list-none space-y-6 p-0 md:space-y-8">
              {Array.from({ length: 3 }).map((_, i) => (
                <li
                  key={i}
                  className="grid gap-x-8 gap-y-3 md:grid-cols-[172px_1fr]"
                >
                  <div className="space-y-2 md:pt-2">
                    <div className={`h-3.5 w-28 ${shimmerCard}`} />
                    <div className={`h-3 w-24 ${shimmerCard}`} />
                  </div>
                  <article
                    className={
                      i === 0
                        ? "bento-tile-accent p-6 md:p-8"
                        : "bento-tile p-6 md:p-8"
                    }
                  >
                    <div className="flex items-center justify-between border-b border-[var(--bento-border)] pb-5">
                      <div className="flex items-center gap-2.5">
                        <div className={`h-8 w-28 ${shimmerCard}`} />
                        {i === 0 && (
                          <div className={`h-6 w-24 ${shimmerCard}`} />
                        )}
                      </div>
                      <div className={`h-4 w-16 ${shimmerCard}`} />
                    </div>
                    <div className="mt-4 flex gap-2">
                      <div className={`h-6 w-24 ${shimmerCard}`} />
                      <div className={`h-6 w-20 ${shimmerCard}`} />
                    </div>
                    <div className="mt-5 space-y-3">
                      <div className={`h-4 w-full ${shimmerCard}`} />
                      <div className={`h-4 w-[92%] ${shimmerCard}`} />
                      <div className={`h-4 w-[76%] ${shimmerCard}`} />
                    </div>
                    <div className="mt-7 flex items-center justify-between border-t border-[var(--bento-border)] pt-5">
                      <div className={`h-4 w-32 ${shimmerCard}`} />
                      <div className="flex gap-2">
                        <div className={`h-8 w-24 ${shimmerCard}`} />
                        <div className={`h-8 w-24 ${shimmerCard}`} />
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
