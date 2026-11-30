import { describe, expect, it, afterAll, beforeAll } from "vitest";
import { resolve } from "node:path";
import type { FastifyInstance } from "fastify";
import {
  ApiErrorSchema,
  HealthResponseSchema,
  MemberDetailResponseSchema,
  MembersListResponseSchema,
  TeamInfoSchema,
} from "@team/contracts";
import { buildApp } from "./app.js";
import {
  InMemoryMemberRepository,
  JsonFileMemberRepository,
} from "./repository/member.repository.js";
import { MemberService } from "./services/member.service.js";

const SEED_PATH = resolve(process.cwd(), "data/seed-data.json");

describe("MemberService unit tests", () => {
  it("always returns members sorted in canonical PM -> BA -> FE -> BE order", async () => {
    const fileRepo = new JsonFileMemberRepository(SEED_PATH);
    const allMembers = await fileRepo.listMembers();
    const team = await fileRepo.getTeamInfo();
    const reversedRepo = new InMemoryMemberRepository({
      team,
      members: [...allMembers].reverse(),
    });
    const service = new MemberService(reversedRepo);

    const list = await service.listMembers();
    expect(list.map((m) => m.role)).toEqual(["PM", "BA", "FE", "BE"]);
  });

  it("filters members by role accurately", async () => {
    const service = new MemberService(new JsonFileMemberRepository(SEED_PATH));

    const beOnly = await service.listMembers("BE");
    expect(beOnly).toHaveLength(1);
    expect(beOnly[0]?.role).toBe("BE");
    expect(beOnly[0]?.id).toBe("member-be");
  });

  it("returns null when member id does not exist", async () => {
    const service = new MemberService(new JsonFileMemberRepository(SEED_PATH));
    expect(await service.getMemberById("non-existent")).toBeNull();
  });
});

describe("REST API contract & integration tests", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    const repository = new JsonFileMemberRepository(SEED_PATH);
    app = await buildApp({
      repository,
      corsOrigin: "http://localhost:3000",
      version: "1.0.0",
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it("GET /api/v1/health returns HTTP 200 matching HealthResponseSchema", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/health" });
    expect(res.statusCode).toBe(200);
    const parsed = HealthResponseSchema.parse(res.json());
    expect(parsed.status).toBe("ok");
  });

  it("GET /api/v1/team returns HTTP 200 matching TeamInfoSchema", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/team" });
    expect(res.statusCode).toBe(200);
    const parsed = TeamInfoSchema.parse(res.json());
    expect(parsed.contactEmail).toBe("luongson8648@gmail.com");
  });

  it("GET /api/v1/members returns 4 members (PM, BA, FE, BE) matching MembersListResponseSchema", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/members" });
    expect(res.statusCode).toBe(200);
    const parsed = MembersListResponseSchema.parse(res.json());
    expect(parsed.total).toBe(4);
    expect(parsed.data.map((m) => m.role)).toEqual(["PM", "BA", "FE", "BE"]);
  });

  it("GET /api/v1/members?role=FE returns only FE member", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/members?role=FE",
    });
    expect(res.statusCode).toBe(200);
    const parsed = MembersListResponseSchema.parse(res.json());
    expect(parsed.total).toBe(1);
    expect(parsed.data[0]?.role).toBe("FE");
  });

  it("GET /api/v1/members?role=INVALID returns HTTP 400 INVALID_ROLE", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/members?role=INVALID",
    });
    expect(res.statusCode).toBe(400);
    const parsed = ApiErrorSchema.parse(res.json());
    expect(parsed.code).toBe("INVALID_ROLE");
  });

  it("GET /api/v1/members/member-pm returns full MemberDetail", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/members/member-pm",
    });
    expect(res.statusCode).toBe(200);
    const parsed = MemberDetailResponseSchema.parse(res.json());
    expect(parsed.data.role).toBe("PM");
    expect(parsed.data.contacts.email).toBe("luongson8648@gmail.com");
    expect(parsed.data.featuredProjects?.length).toBeGreaterThan(0);
  });

  it("GET /api/v1/members/unknown returns HTTP 404 MEMBER_NOT_FOUND", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/members/unknown",
    });
    expect(res.statusCode).toBe(404);
    const parsed = ApiErrorSchema.parse(res.json());
    expect(parsed.code).toBe("MEMBER_NOT_FOUND");
  });

  it("sets CORS Access-Control-Allow-Origin for configured origin", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/team",
      headers: { origin: "http://localhost:3000" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe(
      "http://localhost:3000"
    );
  });
});
