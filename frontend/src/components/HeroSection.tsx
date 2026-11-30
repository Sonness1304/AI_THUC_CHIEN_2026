import type { TeamInfo } from "@team/contracts";

export interface HeroSectionProps {
  team: TeamInfo | null;
  loading: boolean;
}

export function HeroSection({ team, loading }: HeroSectionProps) {
  const name = team?.name ?? "AI Thực Chiến 2026 Team";
  const slogan =
    team?.slogan ??
    "Xây dựng sản phẩm số bài bản — Gọn nhẹ, chuẩn kỹ thuật, sẵn sàng triển khai thực tế.";
  const description =
    team?.description ??
    "Đội ngũ 4 thành viên chuyên trách (PM, BA, FE, BE) phối hợp theo quy trình SDLC hiện đại, tập trung biến ý tưởng nghiệp vụ thành sản phẩm web chuyên nghiệp, tải nhanh và dễ mở rộng.";

  return (
    <header className="relative overflow-hidden border-b border-[#E4E4E7] bg-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-[#18181B] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-[#2563EB]"
      >
        Chuyển tới nội dung chính
      </a>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:24px_24px] opacity-60"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <nav
          aria-label="Điều hướng chính"
          className="mb-10 flex items-center justify-between gap-4"
        >
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#09090B]"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#18181B] text-xs font-bold text-white"
            >
              AT
            </span>
            <span>{name}</span>
          </a>
          <div className="flex items-center gap-2 sm:gap-4">
            <a
              href="#team-members"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#3F3F46] transition-colors hover:bg-[#F1F5F9] hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Thành viên
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#18181B] px-4 text-sm font-medium text-white transition-colors hover:bg-[#3F3F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Liên hệ hợp tác
            </a>
          </div>
        </nav>

        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#3F3F46]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#2563EB]"
              />
              Đội ngũ 4 vai trò cốt lõi · PM · BA · FE · BE
            </div>

            {loading && !team ? (
              <div className="space-y-4" aria-busy="true">
                <div className="h-10 w-3/4 animate-pulse rounded-lg bg-[#E8ECF0]" />
                <div className="h-6 w-full animate-pulse rounded-lg bg-[#E8ECF0]" />
                <div className="h-6 w-5/6 animate-pulse rounded-lg bg-[#E8ECF0]" />
              </div>
            ) : (
              <>
                <h1 className="font-display text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                  {slogan}
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#475569] sm:text-lg">
                  {description}
                </p>
              </>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#team-members"
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>Khám phá đội ngũ</span>
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 3a.75.75 0 0 1 .75.75v10.638l3.96-4.158a.75.75 0 1 1 1.08 1.04l-5.25 5.5a.75.75 0 0 1-1.08 0l-5.25-5.5a.75.75 0 1 1 1.08-1.04l3.96 4.158V3.75A.75.75 0 0 1 10 3Z"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
              <a
                href="#contact"
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-6 py-3 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>Liên hệ ngay</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5">
              <div className="rounded-xl bg-white p-3.5 shadow-2xs ring-1 ring-[#E4E4E7]">
                <dt className="text-xs font-medium text-[#475569]">Thành viên</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[#09090B]">
                  04
                </dd>
              </div>
              <div className="rounded-xl bg-white p-3.5 shadow-2xs ring-1 ring-[#E4E4E7]">
                <dt className="text-xs font-medium text-[#475569]">Chuyên môn</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[#09090B]">
                  Full SDLC
                </dd>
              </div>
              <div className="col-span-2 rounded-xl bg-white p-3.5 shadow-2xs ring-1 ring-[#E4E4E7]">
                <dt className="text-xs font-medium text-[#475569]">
                  Định hướng triển khai
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#09090B]">
                  Contract-first · Typed API · Responsive Web
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </header>
  );
}
