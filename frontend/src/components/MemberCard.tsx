"use client";

import type { MemberSummary } from "@team/contracts";
import { Avatar } from "./Avatar";
import { RoleBadge } from "./RoleBadge";

export interface MemberCardProps {
  member: MemberSummary;
  onSelectMember: (memberId: string) => void;
}

export function MemberCard({ member, onSelectMember }: MemberCardProps) {
  return (
    <article
      data-testid={`member-card-${member.role.toLowerCase()}`}
      className="group flex h-full flex-col rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#18181B]/30 hover:shadow-md"
    >
      <div className="flex items-start gap-4">
        <Avatar
          src={member.avatarUrl}
          fullName={member.fullName}
          role={member.role}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <RoleBadge role={member.role} />
          </div>
          <h3 className="mt-2 truncate font-display text-lg font-bold text-[#09090B]">
            {member.fullName}
          </h3>
          <p className="text-sm font-medium text-[#475569]">
            {member.roleTitle}
          </p>
        </div>
      </div>

      <p className="mt-4 flex-1 text-sm leading-relaxed text-[#3F3F46]">
        {member.shortBio}
      </p>

      <div className="mt-5">
        <p className="sr-only">Kỹ năng nổi bật</p>
        <ul className="flex flex-wrap gap-1.5" aria-label={`Kỹ năng của ${member.fullName}`}>
          {member.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-lg bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#3F3F46]"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-[#E4E4E7] pt-4">
        <button
          type="button"
          onClick={() => onSelectMember(member.id)}
          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <span>Xem chi tiết</span>
          <svg
            aria-hidden="true"
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </article>
  );
}
