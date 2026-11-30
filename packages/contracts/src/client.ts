import {
  ApiError,
  ApiErrorSchema,
  HealthResponse,
  HealthResponseSchema,
  MemberDetail,
  MemberDetailResponseSchema,
  MemberRole,
  MembersListResponse,
  MembersListResponseSchema,
  TeamInfo,
  TeamInfoSchema,
} from "./member.schema.js";
import type { z } from "zod";

export class TeamApiRequestError extends Error {
  public readonly status: number;
  public readonly code: ApiError["code"] | "NETWORK_ERROR" | "INVALID_RESPONSE";

  constructor(
    message: string,
    status: number,
    code: ApiError["code"] | "NETWORK_ERROR" | "INVALID_RESPONSE"
  ) {
    super(message);
    this.name = "TeamApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export interface TeamApiClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
}

export class TeamApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: TeamApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.fetchImpl =
      options.fetchImpl ??
      ((input, init) => globalThis.fetch(input, init));
  }

  private async requestJson<T>(
    path: string,
    schema: z.ZodType<T>,
    signal?: AbortSignal
  ): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal,
      });
    } catch (error) {
      throw new TeamApiRequestError(
        error instanceof Error
          ? error.message
          : "Không thể kết nối tới máy chủ API.",
        0,
        "NETWORK_ERROR"
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await response.json();
    } catch {
      throw new TeamApiRequestError(
        `Phản hồi không hợp lệ từ máy chủ (HTTP ${response.status}).`,
        response.status,
        "INVALID_RESPONSE"
      );
    }

    if (!response.ok) {
      const parsedError = ApiErrorSchema.safeParse(rawBody);
      if (parsedError.success) {
        throw new TeamApiRequestError(
          parsedError.data.message,
          response.status,
          parsedError.data.code
        );
      }
      throw new TeamApiRequestError(
        `Yêu cầu thất bại với mã lỗi HTTP ${response.status}.`,
        response.status,
        "INTERNAL_ERROR"
      );
    }

    const parsed = schema.safeParse(rawBody);
    if (!parsed.success) {
      throw new TeamApiRequestError(
        `Dữ liệu trả về từ API không đúng hợp đồng: ${parsed.error.issues[0]?.message ?? "schema mismatch"}`,
        response.status,
        "INVALID_RESPONSE"
      );
    }

    return parsed.data;
  }

  public getHealth(signal?: AbortSignal): Promise<HealthResponse> {
    return this.requestJson("/api/v1/health", HealthResponseSchema, signal);
  }

  public getTeam(signal?: AbortSignal): Promise<TeamInfo> {
    return this.requestJson("/api/v1/team", TeamInfoSchema, signal);
  }

  public listMembers(
    role?: MemberRole,
    signal?: AbortSignal
  ): Promise<MembersListResponse> {
    const query = role ? `?role=${encodeURIComponent(role)}` : "";
    return this.requestJson(
      `/api/v1/members${query}`,
      MembersListResponseSchema,
      signal
    );
  }

  public async getMemberById(
    id: string,
    signal?: AbortSignal
  ): Promise<MemberDetail> {
    const payload = await this.requestJson(
      `/api/v1/members/${encodeURIComponent(id)}`,
      MemberDetailResponseSchema,
      signal
    );
    return payload.data;
  }
}
