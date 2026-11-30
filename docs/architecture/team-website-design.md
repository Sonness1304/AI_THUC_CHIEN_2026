# Design: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30
**Status:** proposed
**Stack:** OpenAPI 3.1 + Zod + Docker; TypeScript 5.x (Node.js 22 LTS ESM) + Next.js 15 + React 19 + Tailwind CSS

---

## Problem

Team 4 thành viên (`PM`, `BA`, `FE`, `BE`) cần một website giới thiệu năng lực chuyên nghiệp, tải nhanh, tương thích Desktop và Mobile, trong đó dữ liệu thành viên được cấp động từ Backend API để dễ bảo trì thay vì hardcode trên giao diện. Thiết kế cần đủ gọn cho 1 tuần Sprint MVP nhưng vẫn đảm bảo hợp đồng API rõ ràng, kiểm tra kiểu dữ liệu chặt chẽ (strict typing) trong CI và khả năng mở rộng lên Database/Admin ở giai đoạn sau.

## Design

Hệ thống theo kiến trúc **Modular Monorepo (2 deployable containers)** gồm Frontend Web (`web`) và Backend API (`api`), giao tiếp qua hợp đồng REST JSON định nghĩa duy nhất trong gói chia sẻ `packages/contracts` (OpenAPI 3.1 + Zod schemas).

```mermaid
flowchart LR
    Visitor["Visitor (Desktop / Mobile)"] --> Web["web: Next.js + Tailwind CSS (FE)"]
    Web -->|"REST JSON (typed client)"| API["api: Node.js LTS + Fastify (BE)"]
    API --> Repo["MemberRepository Interface"]
    Repo --> Seed["Seed / JSON Store (MVP)"]
    Repo -.->|"Phase 2 swap"| DB["PostgreSQL (Later Phase)"]
```

### Components

1. **`packages/contracts` (Shared Contract Package)**
   - Trách nhiệm duy nhất: Định nghĩa schema nguồn sự thật duy nhất (`OpenAPI 3.1` + `Zod` schemas & TypeScript types) cho `TeamInfo`, `MemberSummary`, `MemberDetail`, `MemberRole` (`PM | BA | FE | BE`), và `ApiError`.
   - Cả `api` và `web` đều parse dữ liệu biên qua `Zod` — cấm tuyệt đối cast kiểu bằng `as SomeType`.
2. **`apps/api` (Backend REST Service)**
   - Trách nhiệm duy nhất: Phục vụ API đọc thông tin team và hồ sơ thành viên (`GET /api/v1/health`, `GET /api/v1/team`, `GET /api/v1/members`, `GET /api/v1/members/:id`), validate query/path params, và tách lớp `MemberRepository` để chuyển sang PostgreSQL ở Phase 2 mà không đổi route/handler.
3. **`apps/web` (Frontend Web App)**
   - Trách nhiệm duy nhất: Render Hero/About, thanh lọc vai trò (`All | PM | BA | FE | BE`), lưới 4 thẻ thành viên responsive, modal/drawer chi tiết thành viên, và các trạng thái loading/error + Retry.

### Deployment shape

- Mỗi deployable (`apps/api`, `apps/web`) có 1 `Dockerfile` multi-stage build.
- Môi trường dev cục bộ chạy bằng 1 lệnh `docker compose up` (`web` cổng `3000`, `api` cổng `4000`).
- Cấu hình đi qua biến môi trường (`NEXT_PUBLIC_API_BASE_URL`, `API_PORT`, `CORS_ORIGIN`, `DATA_SOURCE_PATH`), không hardcode secrets hay URL vào image.

## Language choices

| Component | Language | Why this one | Type gate in CI |
| :--- | :--- | :--- | :--- |
| `packages/contracts` | TypeScript | Chia sẻ trực tiếp Zod schema và typed API client giữa FE và BE, triệt tiêu sai lệch schema (schema drift). | `tsc --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`) |
| `apps/web` | TypeScript (Next.js + Tailwind) | Ngôn ngữ chuẩn cho trình duyệt theo kiến trúc `open-sdlc-skills`. | `tsc --noEmit` + `eslint` |
| `apps/api` | TypeScript (Node.js LTS ESM) | API chỉ gồm luồng đọc I/O nhẹ (BFF/JSON API), dùng chung TypeScript giúp team 4 người duy trì 1 ngôn ngữ, 1 lockfile và 1 lane CI. | `tsc --noEmit` + `eslint` |

## Contracts

Nguồn sự thật duy nhất nằm tại `packages/contracts/src/member.schema.ts` và tài liệu xuất `packages/contracts/openapi.yaml`.

### Endpoints

| Method | Path | Query / Path Params | Success Response | Error Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | — | `200 OK` `{ "status": "ok", "version": "1.0.0" }` | — |
| `GET` | `/api/v1/team` | — | `200 OK` `TeamInfo` | `500 ApiError` |
| `GET` | `/api/v1/members` | `role?: "PM" \| "BA" \| "FE" \| "BE"` | `200 OK` `{ "data": MemberSummary[], "total": number }` | `400 ApiError` (invalid role), `500 ApiError` |
| `GET` | `/api/v1/members/:id` | `id: string` (slug, vd: `pm-lead`) | `200 OK` `{ "data": MemberDetail }` | `404 ApiError` (not found), `500 ApiError` |

### Core Schema Shape

```typescript
MemberRole = "PM" | "BA" | "FE" | "BE"

TeamInfo = {
  name: string
  slogan: string
  description: string
  contactEmail: string
}

MemberSummary = {
  id: string
  fullName: string
  role: MemberRole
  roleTitle: string
  avatarUrl: string
  shortBio: string
  skills: string[]        // min 1 item
}

MemberDetail = MemberSummary & {
  experience: {
    years: number
    summary: string
    highlights: string[]
  }
  featuredProjects: {
    name: string
    roleInProject: string
    description: string
    link?: string
  }[]
  contacts: {
    email: string
    linkedinUrl?: string
    githubUrl?: string
  }
}

ApiError = {
  code: "INVALID_ROLE" | "MEMBER_NOT_FOUND" | "INTERNAL_ERROR"
  message: string
}
```

## Test strategy

### 1. `packages/contracts`
- **Unit tests (Vitest):** Kiểm tra parse hợp lệ/bất hợp lệ cho `MemberRole`, `MemberSummary`, `MemberDetail`, URL format (`https://`), email format, và danh sách `skills` không rỗng.

### 2. `apps/api`
- **Unit tests (Vitest):** Test `MemberService` (lọc theo role, giữ đúng thứ tự hiển thị `PM → BA → FE → BE`, xử lý not found) với in-memory repository thật (không mock nội bộ framework).
- **Contract / Integration tests (Vitest + Fastify `inject`):** Kiểm tra từng endpoint `/api/v1/team`, `/api/v1/members`, `/api/v1/members?role=FE`, `/api/v1/members?role=INVALID` (400), `/api/v1/members/unknown` (404), và validate response payload ngược lại bằng `Zod` schema từ `packages/contracts`.

### 3. `apps/web`
- **Component tests (Vitest + React Testing Library):**
  - Render Hero + nút CTA.
  - Render đủ 4 thẻ thành viên từ typed client fake/stub.
  - Lọc theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`) cập nhật đúng danh sách và trạng thái active.
  - Mở/đóng chi tiết thành viên (click card, click nút Xem chi tiết, nhấn `Esc`).
  - Trạng thái Loading (skeleton) và Error (thông báo lỗi + nhấn Retry thành công).
- **E2E happy-path test (`/qa-e2e-test` — Playwright):** Chạy trên Docker Compose stack thật (Web + API), chụp ảnh minh chứng ở cả viewport Desktop (`1440×900`) và Mobile (`375×812`) cho toàn bộ core journey: tải trang → lọc role → mở chi tiết thành viên → kiểm tra link liên hệ.

## Delivery slices

Cắt lát theo nguyên tắc **Contract-first** để BE và FE chạy song song tối đa (chiều dài chuỗi phụ thuộc tối đa = 2):

1. **Slice 0 (Contract-first — Unblocker):** Khởi tạo monorepo, `packages/contracts` (OpenAPI + Zod schemas + typed API client + seed fixture 4 thành viên) và CI typecheck (`tsc --noEmit`).
   - *AC:* Cả `apps/api` và `apps/web` import được schema/client, CI xanh.
2. **Slice 1 (BE — song song với Slice 2):** Xây dựng `apps/api` với `GET /api/v1/health`, `GET /api/v1/team`, `GET /api/v1/members(?role=...)`, `GET /api/v1/members/:id`, seed data 4 thành viên + contract tests.
   - *Blocked by:* Slice 0.
3. **Slice 2 (FE Hero + Team Grid + Role Filter — song song với Slice 1):** Dựng Hero/About + CTA, lưới 4 thẻ thành viên, bộ lọc `All/PM/BA/FE/BE`, kết nối typed API client (phát triển song song bằng mock server/stub theo contract).
   - *Blocked by:* Slice 0.
4. **Slice 3 (FE Member Detail + Loading/Error/Responsive):** Xây dựng Modal/Drawer chi tiết thành viên (kinh nghiệm, dự án tiêu biểu, LinkedIn/GitHub/Email), trạng thái Loading skeleton, Error + Retry, và kiểm chuẩn responsive Desktop/Mobile.
   - *Blocked by:* Slice 2.
5. **Slice 4 (Docker Compose Integration + E2E Verification — Phase 1 Complete):** Kết nối FE↔BE thật qua `docker compose`, chạy E2E Playwright kiểm chứng AC1–AC5 trên Desktop & Mobile.
   - *Blocked by:* Slice 1, Slice 3.
6. **Slice 5 (Phase 2 — Optimize):** Tối ưu ảnh (`next/image` + fallback avatar), accessibility audit (keyboard focus trap cho modal, ARIA labels, contrast), và SEO/OpenGraph metadata.
   - *Blocked by:* Slice 4.

**Dependency chain (Critical Path):** `Slice 0 → Slice 2 → Slice 3 → Slice 4` (tối đa 3 liên kết sau contract; Slice 1 chạy song song với Slice 2 & Slice 3).

## Deviations from the default stack

1. **OpenAPI + Zod REST JSON thay vì Protobuf/gRPC + grpc-gateway:**
   - *Lý do:* Hệ thống chỉ gồm 3 endpoint `GET` công khai cho trình duyệt và không có giao tiếp service-to-service. OpenAPI + Zod giữ nguyên nguyên tắc *single source of truth* và *runtime boundary parsing* mà không thêm chi phí biên dịch `protoc` / `grpc-gateway` cho MVP 1 tuần.
   - *Điểm rà soát ở quy mô 10x:* Nếu bổ sung thêm backend service bằng Go/Python (ví dụ AI matching, CRM sync), chuyển contract sang `.proto` + `grpc-gateway`.
2. **File JSON seed data thay vì PostgreSQL trong MVP:**
   - *Lý do:* Chỉ có 4 hồ sơ tĩnh ít thay đổi, chưa có Admin CMS. Đóng gói sau interface `MemberRepository` nên thay sang PostgreSQL ở Phase 2 không ảnh hưởng API hay FE.

## Rejected alternatives

1. **Next.js API Routes (full-stack 1 container duy nhất):** Bị loại vì yêu cầu nghiệp vụ nêu rõ tách biệt vai trò FE và BE rõ ràng để kiểm thử hợp đồng API độc lập và dễ tái sử dụng Backend API cho các kênh khác về sau.
2. **Go + PostgreSQL ngay từ Sprint 1:** Bị loại vì thêm ngôn ngữ thứ hai và dịch vụ cơ sở dữ liệu cho dữ liệu 4 bản ghi làm chậm thời gian chạy end-to-end flow của Phase 1 mà chưa mang lại giá trị người dùng tương xứng.
