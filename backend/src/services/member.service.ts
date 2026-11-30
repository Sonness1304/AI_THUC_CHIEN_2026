import {
  MEMBER_ROLES,
  MemberDetail,
  MemberRole,
  MemberSummary,
  TeamInfo,
} from "@team/contracts";
import type { MemberRepository } from "../repository/member.repository.js";

const ROLE_ORDER: ReadonlyMap<MemberRole, number> = new Map(
  MEMBER_ROLES.map((role, index) => [role, index])
);

function toMemberSummary(member: MemberDetail): MemberSummary {
  return {
    id: member.id,
    fullName: member.fullName,
    role: member.role,
    roleTitle: member.roleTitle,
    avatarUrl: member.avatarUrl,
    shortBio: member.shortBio,
    skills: [...member.skills],
  };
}

export class MemberService {
  private readonly repository: MemberRepository;

  constructor(repository: MemberRepository) {
    this.repository = repository;
  }

  public getTeamInfo(): Promise<TeamInfo> {
    return this.repository.getTeamInfo();
  }

  public async listMembers(role?: MemberRole): Promise<MemberSummary[]> {
    const all = await this.repository.listMembers();
    const filtered = role
      ? all.filter((member) => member.role === role)
      : all;

    return filtered
      .sort(
        (a, b) =>
          (ROLE_ORDER.get(a.role) ?? 99) - (ROLE_ORDER.get(b.role) ?? 99)
      )
      .map(toMemberSummary);
  }

  public getMemberById(id: string): Promise<MemberDetail | null> {
    return this.repository.findMemberById(id);
  }
}
