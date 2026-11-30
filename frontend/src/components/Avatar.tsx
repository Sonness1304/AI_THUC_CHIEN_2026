"use client";

import Image from "next/image";
import { useState } from "react";
import type { MemberRole } from "@team/contracts";

const FALLBACK_BG: Record<MemberRole, string> = {
  PM: "bg-blue-100 text-blue-900",
  BA: "bg-violet-100 text-violet-900",
  FE: "bg-cyan-100 text-cyan-900",
  BE: "bg-emerald-100 text-emerald-900",
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0] ?? "?").slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export interface AvatarProps {
  src: string;
  fullName: string;
  role: MemberRole;
  size?: "md" | "lg";
}

export function Avatar({ src, fullName, role, size = "md" }: AvatarProps) {
  const [hasError, setHasError] = useState(false);
  const dimensionClass = size === "lg" ? "h-20 w-20 text-xl" : "h-16 w-16 text-lg";

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={`Ảnh đại diện ${fullName}`}
        className={`${dimensionClass} flex shrink-0 items-center justify-center rounded-2xl border border-[#E4E4E7] font-display font-bold ${FALLBACK_BG[role]}`}
      >
        {getInitials(fullName)}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={`Ảnh đại diện ${fullName} (${role})`}
      width={size === "lg" ? 80 : 64}
      height={size === "lg" ? 80 : 64}
      sizes={size === "lg" ? "80px" : "64px"}
      onError={() => setHasError(true)}
      className={`${dimensionClass} shrink-0 rounded-2xl border border-[#E4E4E7] bg-[#F1F5F9] object-cover`}
    />
  );
}
