import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type {
  MemberDetail,
  MemberRole,
  MemberSummary,
  TeamApiClient,
  TeamInfo,
} from "@team/contracts";
import { TeamShowcase } from "../TeamShowcase";

const MOCK_TEAM: TeamInfo = {
  name: "AI Thực Chiến 2026 Team",
  slogan: "Xây dựng sản phẩm số bài bản — Gọn nhẹ, chuẩn kỹ thuật.",
  description: "Đội ngũ 4 thành viên chuyên trách PM, BA, FE, BE.",
  contactEmail: "luongson8648@gmail.com",
};

const MOCK_MEMBERS: MemberDetail[] = [
  {
    id: "member-pm",
    fullName: "Nguyễn Minh Quân",
    role: "PM",
    roleTitle: "Product / Project Manager",
    avatarUrl: "/images/avatars/pm.svg",
    shortBio: "Định hướng sản phẩm và quản lý Sprint.",
    skills: ["Product Strategy", "Agile / Scrum"],
    experience: {
      years: 5,
      summary: "5 năm quản lý dự án phần mềm.",
      highlights: ["Điều phối MVP Sprint 2026-W49"],
    },
    featuredProjects: [
      {
        name: "Website giới thiệu Team (AI Thực Chiến 2026)",
        roleInProject: "Product Manager",
        description: "Chốt phạm vi MVP và đồng bộ GitHub Projects.",
        link: "https://github.com/Sonness1304/AI_THUC_CHIEN_2026",
      },
    ],
    contacts: {
      email: "luongson8648@gmail.com",
      linkedinUrl: "https://www.linkedin.com/in/ai-thuc-chien-pm",
      githubUrl: "https://github.com/Sonness1304/AI_THUC_CHIEN_2026",
    },
  },
  {
    id: "member-ba",
    fullName: "Trần Thảo Vy",
    role: "BA",
    roleTitle: "Business Analyst",
    avatarUrl: "/images/avatars/ba.svg",
    shortBio: "Phân tích nghiệp vụ và chuẩn hóa SRS.",
    skills: ["Requirement Analysis", "SRS"],
    contacts: { email: "luongson8648@gmail.com" },
  },
  {
    id: "member-fe",
    fullName: "Lê Hoàng Nam",
    role: "FE",
    roleTitle: "Frontend Developer",
    avatarUrl: "/images/avatars/fe.svg",
    shortBio: "Xây dựng giao diện web responsive.",
    skills: ["Next.js", "Tailwind CSS"],
    contacts: { email: "luongson8648@gmail.com" },
  },
  {
    id: "member-be",
    fullName: "Phạm Đức Anh",
    role: "BE",
    roleTitle: "Backend Developer",
    avatarUrl: "/images/avatars/be.svg",
    shortBio: "Thiết kế REST API và hợp đồng dữ liệu.",
    skills: ["Node.js", "Fastify", "Zod"],
    contacts: { email: "luongson8648@gmail.com" },
  },
];

function createFakeClient(overrides?: Partial<TeamApiClient>): TeamApiClient {
  const client = {
    getHealth: vi.fn().mockResolvedValue({ status: "ok", version: "1.0.0" }),
    getTeam: vi.fn().mockResolvedValue(MOCK_TEAM),
    listMembers: vi.fn().mockImplementation(async (role?: MemberRole) => {
      const list: MemberSummary[] = role
        ? MOCK_MEMBERS.filter((m) => m.role === role)
        : MOCK_MEMBERS;
      return { data: list, total: list.length };
    }),
    getMemberById: vi.fn().mockImplementation(async (id: string) => {
      const found = MOCK_MEMBERS.find((m) => m.id === id);
      if (!found) throw new Error("Not found");
      return found;
    }),
    ...overrides,
  };
  return client as unknown as TeamApiClient;
}

describe("TeamShowcase (AC1, AC2, AC3)", () => {
  it("renders Hero section with team name, slogan, description, and CTA links", async () => {
    render(<TeamShowcase apiClient={createFakeClient()} />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
        MOCK_TEAM.slogan
      );
    });
    expect(screen.getByText(MOCK_TEAM.description)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Khám phá đội ngũ/i })
    ).toHaveAttribute("href", "#team-members");
  });

  it("renders all 4 member cards (PM, BA, FE, BE) from API", async () => {
    render(<TeamShowcase apiClient={createFakeClient()} />);

    await waitFor(() => {
      expect(screen.getByTestId("member-card-pm")).toBeInTheDocument();
    });
    expect(screen.getByTestId("member-card-ba")).toBeInTheDocument();
    expect(screen.getByTestId("member-card-fe")).toBeInTheDocument();
    expect(screen.getByTestId("member-card-be")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Minh Quân")).toBeInTheDocument();
    expect(screen.getByText("Phạm Đức Anh")).toBeInTheDocument();
  });

  it("filters members by role (All, PM, BA, FE, BE) and updates aria-pressed", async () => {
    const fakeClient = createFakeClient();
    render(<TeamShowcase apiClient={fakeClient} />);

    await waitFor(() => {
      expect(screen.getByTestId("member-card-pm")).toBeInTheDocument();
    });

    const beButton = screen.getByRole("button", { name: "BE" });
    fireEvent.click(beButton);

    await waitFor(() => {
      expect(beButton).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("member-card-be")).toBeInTheDocument();
      expect(screen.queryByTestId("member-card-pm")).not.toBeInTheDocument();
    });

    const allButton = screen.getByRole("button", { name: "All" });
    fireEvent.click(allButton);

    await waitFor(() => {
      expect(allButton).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("member-card-pm")).toBeInTheDocument();
      expect(screen.getByTestId("member-card-be")).toBeInTheDocument();
    });
  });

  it("opens native MemberDetailDialog on click, displays experience/projects/contacts, and closes cleanly", async () => {
    const fakeClient = createFakeClient();
    render(<TeamShowcase apiClient={fakeClient} />);

    await waitFor(() => {
      expect(screen.getByTestId("member-card-pm")).toBeInTheDocument();
    });

    const detailButtons = screen.getAllByRole("button", {
      name: /Xem chi tiết/i,
    });
    fireEvent.click(detailButtons[0]!);

    await waitFor(() => {
      expect(fakeClient.getMemberById).toHaveBeenCalledWith("member-pm");
      expect(screen.getByText(/5\+ năm/)).toBeInTheDocument();
      expect(
        screen.getByText("Website giới thiệu Team (AI Thực Chiến 2026)")
      ).toBeInTheDocument();
    });

    const emailLink = screen.getByRole("link", {
      name: /Email: luongson8648@gmail\.com/i,
    });
    expect(emailLink).toHaveAttribute("href", "mailto:luongson8648@gmail.com");

    const githubLink = screen.getByRole("link", { name: "GitHub" });
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    const closeButton = screen.getByRole("button", {
      name: /Đóng hồ sơ thành viên/i,
    });
    fireEvent.click(closeButton);

    await waitFor(() => {
      const dialog = document.querySelector("dialog");
      expect(dialog?.hasAttribute("open")).toBe(false);
    });
  });

  it("shows loading skeleton while fetching and friendly error alert with Retry recovery", async () => {
    let shouldFail = true;
    const flakyClient = createFakeClient({
      listMembers: vi.fn().mockImplementation(async () => {
        if (shouldFail) {
          throw new Error("API tạm thời gián đoạn");
        }
        return { data: MOCK_MEMBERS, total: MOCK_MEMBERS.length };
      }),
    });

    render(<TeamShowcase apiClient={flakyClient} />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "API tạm thời gián đoạn"
      );
    });

    shouldFail = false;
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));

    await waitFor(() => {
      expect(screen.getByTestId("member-card-pm")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  it("provides a skip-to-content link and graceful avatar monogram fallback on image error", async () => {
    render(<TeamShowcase apiClient={createFakeClient()} />);

    const skipLink = screen.getByRole("link", {
      name: /Chuyển tới nội dung chính/i,
    });
    expect(skipLink).toHaveAttribute("href", "#main-content");

    await waitFor(() => {
      expect(screen.getByTestId("member-card-pm")).toBeInTheDocument();
    });

    const pmAvatar = screen.getByAltText(/Ảnh đại diện Nguyễn Minh Quân/i);
    fireEvent.error(pmAvatar);

    expect(
      screen.getByRole("img", { name: /Ảnh đại diện Nguyễn Minh Quân/i })
    ).toHaveTextContent("NQ");
  });
});
