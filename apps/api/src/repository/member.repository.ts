import { readFileSync } from "node:fs";
import {
  MemberDetail,
  SeedData,
  SeedDataSchema,
  TeamInfo,
} from "@team/contracts";

export interface MemberRepository {
  getTeamInfo(): Promise<TeamInfo>;
  listMembers(): Promise<MemberDetail[]>;
  findMemberById(id: string): Promise<MemberDetail | null>;
}

export class InMemoryMemberRepository implements MemberRepository {
  private readonly seed: SeedData;

  constructor(seed: SeedData) {
    this.seed = SeedDataSchema.parse(seed);
  }

  public async getTeamInfo(): Promise<TeamInfo> {
    return this.seed.team;
  }

  public async listMembers(): Promise<MemberDetail[]> {
    return [...this.seed.members];
  }

  public async findMemberById(id: string): Promise<MemberDetail | null> {
    return this.seed.members.find((member) => member.id === id) ?? null;
  }
}

export class JsonFileMemberRepository extends InMemoryMemberRepository {
  constructor(filePath: string) {
    const raw = readFileSync(filePath, "utf-8");
    const parsedJson: unknown = JSON.parse(raw);
    super(SeedDataSchema.parse(parsedJson));
  }
}
