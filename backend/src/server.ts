import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { buildApp } from "./app.js";
import { JsonFileMemberRepository } from "./repository/member.repository.js";

const currentDir = dirname(fileURLToPath(import.meta.url));
const defaultSeedPath = resolve(currentDir, "../data/seed-data.json");

const port = Number(process.env["API_PORT"] ?? "4000");
const host = process.env["API_HOST"] ?? "0.0.0.0";
const corsOrigin = process.env["CORS_ORIGIN"] ?? "http://localhost:3000";
const dataSourcePath = process.env["DATA_SOURCE_PATH"] ?? defaultSeedPath;

async function main(): Promise<void> {
  const repository = new JsonFileMemberRepository(dataSourcePath);
  const app = await buildApp({
    repository,
    corsOrigin,
    version: "1.0.0",
    logger: true,
  });

  await app.listen({ port, host });
}

main().catch((error: unknown) => {
  console.error("Failed to start API server:", error);
  process.exit(1);
});
