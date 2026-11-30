import type { MemberRole } from "@team/contracts";

const ROLE_STYLES: Record<
  MemberRole,
  { badge: string; dot: string; label: string }
> = {
  PM: {
    badge: "bg-blue-50 text-blue-800 border-blue-200",
    dot: "bg-blue-600",
    label: "PM",
  },
  BA: {
    badge: "bg-violet-50 text-violet-800 border-violet-200",
    dot: "bg-violet-600",
    label: "BA",
  },
  FE: {
    badge: "bg-cyan-50 text-cyan-900 border-cyan-200",
    dot: "bg-cyan-600",
    label: "FE",
  },
  BE: {
    badge: "bg-emerald-50 text-emerald-900 border-emerald-200",
    dot: "bg-emerald-600",
    label: "BE",
  },
};

export interface RoleBadgeProps {
  role: MemberRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const style = ROLE_STYLES[role];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${style.badge}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
      />
      {style.label}
    </span>
  );
}
