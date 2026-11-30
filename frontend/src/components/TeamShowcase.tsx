"use client";

import { useCallback, useEffect, useState } from "react";
import type { MemberSummary, TeamApiClient, TeamInfo } from "@team/contracts";
import { defaultApiClient } from "@/lib/api";
import { HeroSection } from "./HeroSection";
import { MemberCard } from "./MemberCard";
import { MemberDetailDialog } from "./MemberDetailDialog";
import { RoleFilterBar, type RoleFilterValue } from "./RoleFilterBar";

export interface TeamShowcaseProps {
  apiClient?: TeamApiClient;
  onSelectMember?: (memberId: string) => void;
}

export function TeamShowcase({
  apiClient = defaultApiClient,
  onSelectMember,
}: TeamShowcaseProps) {
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleFilterValue>("ALL");
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const loadTeamAndMembers = useCallback(
    async (role: RoleFilterValue) => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const [teamData, membersResponse] = await Promise.all([
          apiClient.getTeam(),
          apiClient.listMembers(role === "ALL" ? undefined : role),
        ]);
        setTeam(teamData);
        setMembers(membersResponse.data);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách thành viên. Vui lòng thử lại.";
        setErrorMessage(message);
      } finally {
        setLoading(false);
      }
    },
    [apiClient]
  );

  useEffect(() => {
    void loadTeamAndMembers(selectedRole);
  }, [loadTeamAndMembers, selectedRole]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const initialMember = params.get("member");
    if (initialMember) {
      setSelectedMemberId(initialMember);
    }
  }, []);

  const syncMemberQuery = (memberId: string | null) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (memberId) {
      url.searchParams.set("member", memberId);
    } else {
      url.searchParams.delete("member");
    }
    window.history.replaceState({}, "", url.toString());
  };

  const handleSelectMember = (memberId: string) => {
    setSelectedMemberId(memberId);
    syncMemberQuery(memberId);
    onSelectMember?.(memberId);
  };

  const handleCloseDetail = () => {
    setSelectedMemberId(null);
    syncMemberQuery(null);
  };

  const contactEmail = team?.contactEmail ?? "luongson8648@gmail.com";

  return (
    <div id="top" className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      <HeroSection team={team} loading={loading} />

      <main
        id="main-content"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
      >
        <section
          id="team-members"
          aria-labelledby="team-members-heading"
          className="scroll-mt-10"
        >
          <div className="mb-8">
            <h2
              id="team-members-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#09090B] sm:text-3xl"
            >
              Đội ngũ thành viên
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#475569] sm:text-base">
              Khám phá vai trò, thế mạnh kỹ năng và dự án tiêu biểu của từng
              thành viên trong đội ngũ.
            </p>
          </div>

          <RoleFilterBar
            selectedRole={selectedRole}
            onSelectRole={setSelectedRole}
            totalCount={members.length}
          />

          <div className="mt-8">
            {loading ? (
              <div
                aria-busy="true"
                aria-label="Đang tải danh sách thành viên"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
              >
                {[1, 2, 3, 4].map((index) => (
                  <div
                    key={index}
                    className="h-80 animate-pulse rounded-2xl border border-[#E4E4E7] bg-white p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-[#E8ECF0]" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-16 rounded bg-[#E8ECF0]" />
                        <div className="h-5 w-32 rounded bg-[#E8ECF0]" />
                      </div>
                    </div>
                    <div className="mt-6 space-y-2">
                      <div className="h-4 w-full rounded bg-[#E8ECF0]" />
                      <div className="h-4 w-5/6 rounded bg-[#E8ECF0]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : errorMessage ? (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50/80 p-6 text-center sm:p-8"
              >
                <p className="font-display text-lg font-semibold text-[#991B1B]">
                  Không thể tải dữ liệu đội ngũ
                </p>
                <p className="mt-2 text-sm text-[#7F1D1D]">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => void loadTeamAndMembers(selectedRole)}
                  className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F3F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  Thử lại
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {members.map((member) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    onSelectMember={handleSelectMember}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="mt-20 scroll-mt-10 rounded-3xl border border-[#E4E4E7] bg-[#18181B] px-6 py-10 text-white sm:px-10 lg:flex lg:items-center lg:justify-between lg:py-12"
        >
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              Hợp tác cùng chúng tôi
            </p>
            <h2
              id="contact-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Sẵn sàng đồng hành trong dự án tiếp theo của bạn
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
              Liên hệ trực tiếp qua email chính thức của nhóm hoặc khám phá mã
              nguồn và tiến độ sản phẩm trên GitHub.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{contactEmail}</span>
            </a>
            <a
              href="https://github.com/Sonness1304/AI_THUC_CHIEN_2026"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>GitHub Repository</span>
            </a>
          </div>
        </section>

        <MemberDetailDialog
          memberId={selectedMemberId}
          apiClient={apiClient}
          onClose={handleCloseDetail}
        />
      </main>

      <footer className="border-t border-[#E4E4E7] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#475569] sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 {team?.name ?? "AI Thực Chiến 2026 Team"}. Built with open-sdlc-skills.</p>
          <p>PM · BA · FE · BE</p>
        </div>
      </footer>
    </div>
  );
}
