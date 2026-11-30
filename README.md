# Website giới thiệu Team (PM, BA, FE, BE) — AI Thực Chiến 2026

Website giới thiệu thông tin tổng quan của team và hồ sơ chi tiết 4 thành viên cốt lõi (`PM`, `BA`, `FE`, `BE`) với dữ liệu động cấp qua Backend REST API, xây dựng theo quy trình **open-sdlc-skills** và đồng bộ quản lý tiến độ trên [GitHub Project #1](https://github.com/users/Sonness1304/projects/1/views/1).

## Tài liệu dự án (SDLC Artifacts)
- **User Story gốc:** [user-story-team-website.md](user-story-team-website.md)
- **PRD (`/product-define`):** [docs/product/team-website-prd.md](docs/product/team-website-prd.md)
- **Architecture Design (`/architect-design`):** [docs/architecture/team-website-design.md](docs/architecture/team-website-design.md)
- **SRS & Mapping GitHub Projects (`/pm-sprint-delivery`):** [docs/srs/team-website-srs.md](docs/srs/team-website-srs.md)
- **Seed Data chuẩn:** [docs/srs/seed-data.json](docs/srs/seed-data.json)

## Kiến trúc dự án (Tách riêng `backend/` & `frontend/`)
- `backend/` — Backend REST API (Node.js LTS + Fastify + TypeScript strict) phục vụ `GET /api/v1/health`, `/api/v1/team`, `/api/v1/members`, `/api/v1/members/:id`.
- `frontend/` — Frontend Web App (Next.js App Router + React + TypeScript strict + Tailwind CSS) với Hero/About, 4 thẻ thành viên, Role Filter (`All/PM/BA/FE/BE`), Modal chi tiết, Loading/Error + Retry và Responsive Desktop/Mobile.
- `packages/contracts/` — Nguồn sự thật duy nhất: Zod schemas, OpenAPI 3.1 (`openapi.yaml`), TypeScript types và typed API client dùng chung giữa `backend/` và `frontend/`.
- `e2e/` — Bộ kiểm thử Playwright E2E happy-path & báo cáo ảnh chụp `e2e/E2E-REPORT.md`.

## Khởi chạy nhanh (Local Development)

```bash
npm install
npm run build
npm run dev
```

Hoặc chạy toàn bộ stack bằng Docker Compose:

```bash
docker compose up --build
```

- **Frontend Web:** `http://localhost:3000`
- **Backend API:** `http://localhost:4000/api/v1/health`

## Kiểm thử & Kiểm tra kiểu (CI Gate)

```bash
npm run typecheck
npm run test
npm run build
```
