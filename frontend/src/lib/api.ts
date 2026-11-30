import { TeamApiClient } from "@team/contracts";

const DEFAULT_API_BASE_URL = "http://localhost:4000";

export function createTeamApiClient(baseUrl?: string): TeamApiClient {
  const resolvedUrl =
    baseUrl ?? process.env["NEXT_PUBLIC_API_BASE_URL"] ?? DEFAULT_API_BASE_URL;
  return new TeamApiClient({ baseUrl: resolvedUrl });
}

export const defaultApiClient = createTeamApiClient();
