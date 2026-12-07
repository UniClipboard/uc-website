import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";

const shimmerLight =
  "animate-pulse rounded-lg bg-black/[0.06] dark:bg-white/[0.08]";
const shimmerDark = "animate-pulse rounded-lg bg-white/[0.1]";

export function ArticleHubSkeleton() {
  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main aria-busy="true" aria-live="polite">
        {/* Obsidian Keynote Hero Skeleton */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-10">
          <div className="landing-shell">
            <div className="rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:px-12 md:pt-11 md:pb-11 lg:rounded-[40px] lg:px-14">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className={`h-3.5 w-44 ${shimmerDark}`} />
                <div className={`h-7 w-28 rounded-full ${shimmerDark}`} />
              </div>
              <div className={`mb-3 h-3 w-28 ${shimmerDark}`} />
              <div className="space-y-3">
                <div className={`h-10 w-full max-w-[620px] ${shimmerDark}`} />
                <div className={`h-10 w-3/4 max-w-[440px] ${shimmerDark}`} />
              </div>
              <div className={`mt-5 h-4 w-full max-w-[540px] ${shimmerDark}`} />
              <div className={`mt-2 h-4 w-2/3 max-w-[380px] ${shimmerDark}`} />
            </div>
          </div>
        </section>

        {/* Bento Cards Grid Skeleton */}
        <section className="pt-2 pb-20 md:pt-4 md:pb-28">
          <div className="landing-shell">
            <ul className="grid list-none gap-5 p-0 md:grid-cols-2 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="m-0">
                  <div className="bento-tile block h-full p-7 md:p-8">
                    <div className="mb-5 flex items-center justify-between">
                      <div
                        className={`h-6 w-20 rounded-full ${shimmerLight}`}
                      />
                      <div
                        className={`h-6 w-24 rounded-full ${shimmerLight}`}
                      />
                    </div>
                    <div className="space-y-2.5">
                      <div className={`h-6 w-full ${shimmerLight}`} />
                      <div className={`h-6 w-3/4 ${shimmerLight}`} />
                    </div>
                    <div className="mt-5 space-y-2">
                      <div className={`h-4 w-full ${shimmerLight}`} />
                      <div className={`h-4 w-[88%] ${shimmerLight}`} />
                      <div className={`h-4 w-[60%] ${shimmerLight}`} />
                    </div>
                    <div className={`mt-6 h-4 w-24 ${shimmerLight}`} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
