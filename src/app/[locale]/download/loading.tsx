import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";

const shimmer = "animate-pulse rounded-lg bg-black/[0.07] dark:bg-white/[0.08]";
const shimmerDark = "animate-pulse rounded-lg bg-white/[0.1]";

export default function DownloadLoading() {
  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main aria-busy="true" aria-live="polite">
        {/* Obsidian Keynote Hero Skeleton */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-12">
          <div className="landing-shell">
            <div className="rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 md:rounded-[40px] md:px-12 md:pt-11 md:pb-11 lg:px-14">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className={`h-4 w-32 ${shimmerDark}`} />
                <div className={`h-7 w-44 rounded-full ${shimmerDark}`} />
              </div>
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[680px] flex-1 space-y-3">
                  <div className={`h-3.5 w-28 ${shimmerDark}`} />
                  <div className={`h-11 w-3/4 max-w-[460px] ${shimmerDark}`} />
                  <div className={`h-4 w-full max-w-[540px] ${shimmerDark}`} />
                </div>
                <div className={`h-10 w-40 rounded-full ${shimmerDark}`} />
              </div>
              <div className="mt-8 flex flex-wrap gap-2 border-t border-white/[0.1] pt-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-8 w-24 rounded-full ${shimmerDark}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bento Platform Matrix Skeleton */}
        <section className="py-10 md:py-16">
          <div className="landing-shell">
            <div className="mb-8 max-w-[620px] space-y-3 md:mb-10">
              <div className={`h-3.5 w-28 ${shimmer}`} />
              <div className={`h-9 w-2/3 ${shimmer}`} />
              <div className={`h-4 w-full ${shimmer}`} />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="bento-tile p-6 md:p-8">
                  <div className="mb-6 flex items-center gap-3.5">
                    <div className={`size-11 rounded-[14px] ${shimmer}`} />
                    <div className="flex-1 space-y-2">
                      <div className={`h-6 w-32 ${shimmer}`} />
                      <div className={`h-4 w-3/4 ${shimmer}`} />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div className={`h-16 w-full rounded-[16px] ${shimmer}`} />
                    <div className={`h-16 w-full rounded-[16px] ${shimmer}`} />
                  </div>
                </div>
              ))}
              {/* Linux Full-Width Matrix Card */}
              <div className="bento-tile p-6 md:col-span-2 md:p-8">
                <div className="mb-6 flex items-center gap-3.5">
                  <div className={`size-11 rounded-[14px] ${shimmer}`} />
                  <div className="flex-1 space-y-2">
                    <div className={`h-6 w-28 ${shimmer}`} />
                    <div className={`h-4 w-1/2 ${shimmer}`} />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className={`h-28 rounded-[18px] ${shimmer}`} />
                  ))}
                </div>
              </div>
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i + 2} className="bento-tile p-6 md:p-8">
                  <div className="mb-6 flex items-center gap-3.5">
                    <div className={`size-11 rounded-[14px] ${shimmer}`} />
                    <div className="flex-1 space-y-2">
                      <div className={`h-6 w-32 ${shimmer}`} />
                      <div className={`h-4 w-3/4 ${shimmer}`} />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div className={`h-16 w-full rounded-[16px] ${shimmer}`} />
                    <div className={`h-16 w-full rounded-[16px] ${shimmer}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* System Requirements Skeleton */}
        <section className="py-10 md:py-16">
          <div className="landing-shell">
            <div className="mb-8 max-w-[540px] space-y-3">
              <div className={`h-3.5 w-32 ${shimmer}`} />
              <div className={`h-9 w-2/3 ${shimmer}`} />
            </div>
            <div className="bento-tile divide-y divide-[var(--bento-border)] overflow-hidden">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="grid gap-3 px-6 py-4.5 md:grid-cols-[150px_1fr_1fr_150px_120px]"
                >
                  <div className={`h-4 w-24 ${shimmer}`} />
                  <div className={`h-4 w-44 ${shimmer}`} />
                  <div className={`h-4 w-36 ${shimmer}`} />
                  <div className={`h-4 w-20 ${shimmer}`} />
                  <div className={`h-4 w-16 ${shimmer}`} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
