"use client";

import { MEMBER_ROLES, type MemberRole } from "@team/contracts";

export type RoleFilterValue = "ALL" | MemberRole;

const FILTER_OPTIONS: { value: RoleFilterValue; label: string }[] = [
  { value: "ALL", label: "All" },
  ...MEMBER_ROLES.map((role) => ({ value: role, label: role })),
];

export interface RoleFilterBarProps {
  selectedRole: RoleFilterValue;
  onSelectRole: (role: RoleFilterValue) => void;
  totalCount: number;
}

export function RoleFilterBar({
  selectedRole,
  onSelectRole,
  totalCount,
}: RoleFilterBarProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Lọc thành viên theo vai trò"
        className="flex flex-wrap items-center gap-2"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = selectedRole === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectRole(option.value)}
              className={`min-h-[44px] cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                isActive
                  ? "bg-[#18181B] text-white shadow-xs"
                  : "border border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#18181B] hover:text-[#09090B]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className="text-sm font-medium text-[#475569]"
      >
        Đang hiển thị{" "}
        <span className="font-semibold text-[#09090B]">{totalCount}</span> thành
        viên
      </p>
    </div>
  );
}
