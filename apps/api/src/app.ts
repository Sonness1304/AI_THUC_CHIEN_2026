import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import {
  ApiErrorSchema,
  HealthResponseSchema,
  MemberDetailResponseSchema,
  MemberRoleSchema,
  MembersListResponseSchema,
  TeamInfoSchema,
} from "@team/contracts";
import { MemberService } from "./services/member.service.js";
import type { MemberRepository } from "./repository/member.repository.js";

export interface BuildAppOptions {
  repository: MemberRepository;
  corsOrigin?: string;
  version?: string;
  logger?: boolean;
}

export async function buildApp(
  options: BuildAppOptions
): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger ?? false,
  });

  const allowedOrigins = (options.corsOrigin ?? "http://localhost:3000")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  await app.register(cors, {
    origin: allowedOrigins.includes("*") ? true : allowedOrigins,
    methods: ["GET", "OPTIONS"],
  });

  const memberService = new MemberService(options.repository);
  const version = options.version ?? "1.0.0";

  app.get("/api/v1/health", async (_request, reply) => {
    const payload = HealthResponseSchema.parse({ status: "ok", version });
    return reply.status(200).send(payload);
  });

  app.get("/api/v1/team", async (_request, reply) => {
    const team = await memberService.getTeamInfo();
    const payload = TeamInfoSchema.parse(team);
    return reply.status(200).send(payload);
  });

  app.get<{ Querystring: { role?: string } }>(
    "/api/v1/members",
    async (request, reply) => {
      const rawRole = request.query.role;
      let roleFilter = undefined;

      if (rawRole !== undefined && rawRole.trim() !== "") {
        const parsedRole = MemberRoleSchema.safeParse(rawRole.trim());
        if (!parsedRole.success) {
          const errorPayload = ApiErrorSchema.parse({
            code: "INVALID_ROLE",
            message: `Vai trò '${rawRole}' không hợp lệ. Chỉ chấp nhận: PM, BA, FE, BE.`,
          });
          return reply.status(400).send(errorPayload);
        }
        roleFilter = parsedRole.data;
      }

      const members = await memberService.listMembers(roleFilter);
      const payload = MembersListResponseSchema.parse({
        data: members,
        total: members.length,
      });
      return reply.status(200).send(payload);
    }
  );

  app.get<{ Params: { id: string } }>(
    "/api/v1/members/:id",
    async (request, reply) => {
      const member = await memberService.getMemberById(request.params.id);
      if (!member) {
        const errorPayload = ApiErrorSchema.parse({
          code: "MEMBER_NOT_FOUND",
          message: `Không tìm thấy hồ sơ thành viên với mã '${request.params.id}'.`,
        });
        return reply.status(404).send(errorPayload);
      }

      const payload = MemberDetailResponseSchema.parse({ data: member });
      return reply.status(200).send(payload);
    }
  );

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);
    const errorPayload = ApiErrorSchema.parse({
      code: "INTERNAL_ERROR",
      message: "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.",
    });
    return reply.status(500).send(errorPayload);
  });

  return app;
}
