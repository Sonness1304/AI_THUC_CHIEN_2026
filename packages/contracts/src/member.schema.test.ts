import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  MemberDetailSchema,
  MemberRoleSchema,
  MemberSummarySchema,
  SeedDataSchema,
  TeamApiClient,
  TeamApiRequestError,
} from "./index.js";

describe("@team/contracts schemas", () => {
  it("accepts only the 4 fixed team roles (PM, BA, FE, BE)", () => {
    for (const role of ["PM", "BA", "FE", "BE"]) {
      expect(MemberRoleSchema.parse(role)).toBe(role);
    }
    expect(MemberRoleSchema.safeParse("QA").success).toBe(false);
    expect(MemberRoleSchema.safeParse("admin").success).toBe(false);
  });

  it("rejects member summary with empty skills or unsafe avatarUrl", () => {
    const emptySkills = MemberSummarySchema.safeParse({
      id: "member-pm",
      fullName: "Nguyễn Minh Quân",
      role: "PM",
      roleTitle: "Product Manager",
      avatarUrl: "/images/avatars/pm.png",
      shortBio: "Bio ngắn",
      skills: [],
    });
    expect(emptySkills.success).toBe(false);

    const unsafeAvatar = MemberSummarySchema.safeParse({
      id: "member-pm",
      fullName: "Nguyễn Minh Quân",
      role: "PM",
      roleTitle: "Product Manager",
      avatarUrl: "javascript:alert(1)",
      shortBio: "Bio ngắn",
      skills: ["Agile"],
    });
    expect(unsafeAvatar.success).toBe(false);
  });

  it("rejects member detail with invalid contact email or unsafe external URL", () => {
    const invalidEmail = MemberDetailSchema.safeParse({
      id: "member-be",
      fullName: "Phạm Đức Anh",
      role: "BE",
      roleTitle: "Backend Developer",
      avatarUrl: "/images/avatars/be.png",
      shortBio: "Backend bio",
      skills: ["TypeScript"],
      contacts: {
        email: "not-an-email",
      },
    });
    expect(invalidEmail.success).toBe(false);

    const unsafeLink = MemberDetailSchema.safeParse({
      id: "member-be",
      fullName: "Phạm Đức Anh",
      role: "BE",
      roleTitle: "Backend Developer",
      avatarUrl: "/images/avatars/be.png",
      shortBio: "Backend bio",
      skills: ["TypeScript"],
      contacts: {
        email: "luongson8648@gmail.com",
        githubUrl: "ftp://github.com/example",
      },
    });
    expect(unsafeLink.success).toBe(false);
  });

  it("validates the project seed-data.json against SeedDataSchema with all 4 roles", () => {
    const seedPath = resolve(process.cwd(), "../../docs/srs/seed-data.json");
    const raw = JSON.parse(readFileSync(seedPath, "utf-8"));
    const parsed = SeedDataSchema.parse(raw);

    expect(parsed.team.contactEmail).toBe("luongson8648@gmail.com");
    expect(parsed.members).toHaveLength(4);
    expect(parsed.members.map((m) => m.role)).toEqual(["PM", "BA", "FE", "BE"]);
  });
});

describe("TeamApiClient runtime boundary validation", () => {
  it("parses valid listMembers response and passes role query", async () => {
    let requestedUrl = "";
    const client = new TeamApiClient({
      baseUrl: "http://localhost:4000/",
      fetchImpl: async (input) => {
        requestedUrl = String(input);
        return new Response(
          JSON.stringify({
            data: [
              {
                id: "member-fe",
                fullName: "Lê Hoàng Nam",
                role: "FE",
                roleTitle: "Frontend Developer",
                avatarUrl: "/images/avatars/fe.png",
                shortBio: "Frontend bio",
                skills: ["Next.js", "TypeScript"],
              },
            ],
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      },
    });

    const result = await client.listMembers("FE");
    expect(requestedUrl).toBe("http://localhost:4000/api/v1/members?role=FE");
    expect(result.total).toBe(1);
    expect(result.data[0]?.role).toBe("FE");
  });

  it("throws typed TeamApiRequestError on 404 ApiError", async () => {
    const client = new TeamApiClient({
      baseUrl: "http://localhost:4000",
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            code: "MEMBER_NOT_FOUND",
            message: "Không tìm thấy thành viên.",
          }),
          { status: 404, headers: { "Content-Type": "application/json" } }
        ),
    });

    await expect(client.getMemberById("unknown")).rejects.toMatchObject({
      name: "TeamApiRequestError",
      status: 404,
      code: "MEMBER_NOT_FOUND",
    } satisfies Partial<TeamApiRequestError>);
  });

  it("rejects malformed server payload with INVALID_RESPONSE", async () => {
    const client = new TeamApiClient({
      baseUrl: "http://localhost:4000",
      fetchImpl: async () =>
        new Response(JSON.stringify({ wrong: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    });

    await expect(client.getTeam()).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
      status: 200,
    });
  });
});
