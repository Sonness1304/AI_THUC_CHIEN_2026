import { z } from "zod";

export const MEMBER_ROLES = ["PM", "BA", "FE", "BE"] as const;

export const MemberRoleSchema = z.enum(MEMBER_ROLES);
export type MemberRole = z.infer<typeof MemberRoleSchema>;

const SafeAvatarUrlSchema = z
  .string()
  .min(1)
  .refine(
    (value) =>
      value.startsWith("/") ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    { message: "avatarUrl must be an absolute http(s) URL or root-relative path" }
  );

const SafeExternalUrlSchema = z
  .string()
  .url()
  .refine(
    (value) => value.startsWith("https://") || value.startsWith("http://"),
    { message: "External link must use http(s) protocol" }
  );

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  version: z.string().min(1),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const TeamInfoSchema = z.object({
  name: z.string().min(1),
  slogan: z.string().min(1),
  description: z.string().min(1),
  contactEmail: z.string().email(),
});
export type TeamInfo = z.infer<typeof TeamInfoSchema>;

export const MemberSummarySchema = z.object({
  id: z.string().min(1),
  fullName: z.string().min(1),
  role: MemberRoleSchema,
  roleTitle: z.string().min(1),
  avatarUrl: SafeAvatarUrlSchema,
  shortBio: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
});
export type MemberSummary = z.infer<typeof MemberSummarySchema>;

export const MemberExperienceSchema = z.object({
  years: z.number().min(0),
  summary: z.string().min(1),
  highlights: z.array(z.string().min(1)),
});
export type MemberExperience = z.infer<typeof MemberExperienceSchema>;

export const FeaturedProjectSchema = z.object({
  name: z.string().min(1),
  roleInProject: z.string().min(1),
  description: z.string().min(1),
  link: SafeExternalUrlSchema.optional(),
});
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>;

export const MemberContactsSchema = z.object({
  email: z.string().email(),
  linkedinUrl: SafeExternalUrlSchema.optional(),
  githubUrl: SafeExternalUrlSchema.optional(),
});
export type MemberContacts = z.infer<typeof MemberContactsSchema>;

export const MemberDetailSchema = MemberSummarySchema.extend({
  experience: MemberExperienceSchema.optional(),
  featuredProjects: z.array(FeaturedProjectSchema).optional(),
  contacts: MemberContactsSchema,
});
export type MemberDetail = z.infer<typeof MemberDetailSchema>;

export const MembersListResponseSchema = z.object({
  data: z.array(MemberSummarySchema),
  total: z.number().int().min(0),
});
export type MembersListResponse = z.infer<typeof MembersListResponseSchema>;

export const MemberDetailResponseSchema = z.object({
  data: MemberDetailSchema,
});
export type MemberDetailResponse = z.infer<typeof MemberDetailResponseSchema>;

export const ApiErrorCodeSchema = z.enum([
  "INVALID_ROLE",
  "MEMBER_NOT_FOUND",
  "INTERNAL_ERROR",
]);
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export const ApiErrorSchema = z.object({
  code: ApiErrorCodeSchema,
  message: z.string().min(1),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const SeedDataSchema = z.object({
  team: TeamInfoSchema,
  members: z.array(MemberDetailSchema).min(1),
});
export type SeedData = z.infer<typeof SeedDataSchema>;
