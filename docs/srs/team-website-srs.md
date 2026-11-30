# SRS: Website giới thiệu Team (PM, BA, FE, BE)

**Document ID:** SRS-TEAM-WEB-001
**Version:** 1.0.0-draft
**Date:** 2026-11-30
**Target GitHub Project:** https://github.com/users/Sonness1304/projects/1/views/1
**Target GitHub Repository:** `Sonness1304/AI_THUC_CHIEN_2026`
**Related Docs:**
- PRD: [team-website-prd.md](../product/team-website-prd.md)
- Architecture Design: [team-website-design.md](../architecture/team-website-design.md)
- Source User Story: [user-story-team-website.md](../../user-story-team-website.md)

---

## 1. Giới thiệu (Introduction)

### 1.1 Mục đích
Tài liệu Đặc tả Yêu cầu Phần mềm (SRS) này chuẩn hóa toàn bộ yêu cầu chức năng, phi chức năng, mô hình dữ liệu, giao diện API và kế hoạch triển khai cho **Website giới thiệu Team (PM, BA, FE, BE)** theo quy trình chuẩn của `open-sdlc-skills`, sẵn sàng đồng bộ trực tiếp thành các GitHub Issues và thẻ công việc trên GitHub Project #1.

### 1.2 Phạm vi sản phẩm (Product Scope)
- **Trong phạm vi MVP (Sprint `2026-W49`):**
  - Trang giới thiệu tổng quan Team (Hero / About + CTA).
  - Danh sách 4 thành viên (`PM`, `BA`, `FE`, `BE`) tải động từ Backend API.
  - Xem chi tiết hồ sơ thành viên (kinh nghiệm, dự án tiêu biểu, link liên hệ).
  - Lọc danh sách thành viên theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`).
  - Xử lý trạng thái Loading / Error thân thiện và giao diện Responsive (Desktop & Mobile).
- **Ngoài phạm vi MVP (Deferred):**
  - Form gửi tin nhắn liên hệ trực tiếp (P1).
  - Mục Dự án tiêu biểu chung của Team (P1).
  - Trang quản trị Admin CMS & xác thực (P2).

---

## 2. Yêu cầu Chức năng (Functional Requirements)

| ID | Tên yêu cầu | Truy vết AC / Story | Mô tả chi tiết & Quy tắc nghiệp vụ | Mức ưu tiên |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | **Hiển thị tổng quan Team (Hero / About)** | AC1 / US-01 | Hiển thị tên team, slogan và mô tả định hướng làm việc từ `GET /api/v1/team`. Cung cấp nút CTA điều hướng xuống khu vực danh sách thành viên (`#team-members`) hoặc thông tin liên hệ (`#contact`). | P0 (MVP) |
| **FR-02** | **Hiển thị danh sách 4 thành viên** | AC2 / US-03 | Hiển thị đầy đủ 4 thẻ thành viên đại diện 4 vai trò cố định `PM`, `BA`, `FE`, `BE`. Mỗi thẻ hiển thị tối thiểu: ảnh đại diện, họ tên, vai trò (role badge), giới thiệu ngắn (bio), danh sách kỹ năng nổi bật (tags) và hành động **Xem chi tiết**. | P0 (MVP) |
| **FR-03** | **Xem hồ sơ chi tiết thành viên** | AC2 / US-03 | Khi người dùng nhấn vào thẻ thành viên hoặc nút **Xem chi tiết**, hiển thị Modal/Drawer chứa đầy đủ thông tin từ `GET /api/v1/members/:id`: kinh nghiệm làm việc, danh sách dự án tiêu biểu, và link liên hệ (`LinkedIn`, `GitHub`, `Email`). Hỗ trợ đóng bằng nút Đóng, phím `Esc`, hoặc nhấn ngoài khung. | P0 (MVP) |
| **FR-04** | **Lọc thành viên theo vai trò** | AC3 / US-04 | Cung cấp bộ lọc gồm 5 tùy chọn: `All`, `PM`, `BA`, `FE`, `BE` (mặc định `All`). Khi chọn 1 vai trò, lọc danh sách tương ứng (gọi `GET /api/v1/members?role=<ROLE>` hoặc đồng bộ query string) và hiển thị rõ trạng thái nút đang chọn. | P0 (MVP) |
| **FR-05** | **Backend API quản lý dữ liệu động** | AC4 / US-02 | Cung cấp REST API (`GET /api/v1/team`, `GET /api/v1/members`, `GET /api/v1/members/:id`, `GET /api/v1/health`) trả về dữ liệu JSON theo schema cố định, có seed data cho 4 thành viên, validate tham số `role` (`400`) và `id` không tồn tại (`404`). Không hardcode danh sách thành viên trên FE. | P0 (MVP) |
| **FR-06** | **Trạng thái Loading & Error trên UI** | AC4 / US-05 | Hiển thị skeleton/loading khi đang tải danh sách hoặc chi tiết thành viên. Khi API gặp lỗi mạng/5xx, hiển thị thông báo lỗi thân thiện bằng tiếng Việt kèm nút **Thử lại** mà không làm vỡ bố cục trang. | P0 (MVP) |

---

## 3. Yêu cầu Phi chức năng (Non-Functional Requirements)

| ID | Nhóm | Yêu cầu cụ thể | Tiêu chí đo kiểm |
| :--- | :--- | :--- | :--- |
| **NFR-01** | **Responsive Design** | Giao diện hiển thị tốt trên Desktop (lưới 2 hoặc 4 cột ở ≥ 1024px), Tablet (2 cột ở 640–1023px), và Mobile (1 cột ở 375px). | Không tràn ngang (`scrollWidth <= innerWidth`), tap target ≥ 44×44px trên Mobile. |
| **NFR-02** | **Performance** | Tải trang nhanh và mượt trên cả Desktop và Mobile. | LCP < 2.5s; thời gian phản hồi API p95 < 150ms trên local/dev. |
| **NFR-03** | **Type Safety & Maintainability** | Mọi biên dữ liệu giữa FE và BE đều được định nghĩa schema và kiểm tra tự động trong CI. | `tsc --noEmit` (strict mode) + Zod validation + unit/contract tests pass 100%. |
| **NFR-04** | **Accessibility (a11y)** | Tuân thủ chuẩn WCAG 2.1 AA cơ bản cho điều hướng bàn phím và trình đọc màn hình. | Hỗ trợ Tab/Esc cho modal chi tiết, có `alt` cho ảnh đại diện, `aria-pressed` cho bộ lọc role, độ tương phản chữ ≥ 4.5:1. |
| **NFR-05** | **Security & Safe Links** | Các liên kết ngoài (`LinkedIn`, `GitHub`) mở tab mới an toàn; CORS chỉ cho phép origin hợp lệ. | Link ngoài có `rel="noopener noreferrer"`; validate schema ngăn XSS/injection qua input query. |

---

## 4. Từ điển Dữ liệu (Data Dictionary)

### 4.1 Entity: `TeamInfo`
| Trường | Kiểu | Bắt buộc | Mô tả |
| :--- | :--- | :---: | :--- |
| `name` | `string` | Có | Tên chính thức của team |
| `slogan` | `string` | Có | Khẩu hiệu / định vị ngắn gọn |
| `description` | `string` | Có | Mô tả ngắn về cách làm việc & năng lực nhóm |
| `contactEmail` | `string (email)` | Có | Email liên hệ chung của team |

### 4.2 Entity: `Member`
| Trường | Kiểu | Bắt buộc | Mô tả |
| :--- | :--- | :---: | :--- |
| `id` | `string (slug)` | Có | Mã định danh duy nhất (vd: `member-pm`, `member-ba`, `member-fe`, `member-be`) |
| `fullName` | `string` | Có | Họ và tên thành viên |
| `role` | `enum` | Có | Giá trị cố định: `PM` \| `BA` \| `FE` \| `BE` |
| `roleTitle` | `string` | Có | Chức danh hiển thị đầy đủ (vd: `Product / Project Manager`) |
| `avatarUrl` | `string (URL/path)` | Có | Đường dẫn ảnh đại diện |
| `shortBio` | `string` | Có | Mô tả ngắn hiển thị trên thẻ (tối đa ~180 ký tự) |
| `skills` | `string[]` | Có | Danh sách kỹ năng nổi bật (hiển thị dạng tags, tối thiểu 1) |
| `experience` | `object` | Tùy chọn* | `{ years: number, summary: string, highlights: string[] }` |
| `featuredProjects` | `object[]` | Tùy chọn* | Danh sách `{ name, roleInProject, description, link? }` |
| `contacts.email` | `string (email)` | Có | Email liên hệ trực tiếp |
| `contacts.linkedinUrl` | `string (URL)` | Tùy chọn | Link hồ sơ LinkedIn |
| `contacts.githubUrl` | `string (URL)` | Tùy chọn | Link hồ sơ GitHub |

*\*Trong seed data MVP, cả 4 thành viên đều điền đầy đủ để kiểm chứng AC2.*

### 4.3 Bộ dữ liệu mẫu (Seed Data) & Quyết định Q1–Q5
- File dữ liệu mẫu chuẩn JSON: [seed-data.json](./seed-data.json) (dựa trên dự án `AI_THUC_CHIEN_2026`, email liên hệ `luongson8648@gmail.com`, 4 thành viên `PM`, `BA`, `FE`, `BE`).
- **Trạng thái chốt Q1–Q5:**
  - **Q1 (✅ Decided — `Sonness1304`):** Hiển thị Gmail `luongson8648@gmail.com` (kèm link GitHub/LinkedIn), không làm form liên hệ ở MVP.
  - **Q2 (✅ Decided — `Sonness1304`):** Lấy chính dự án **Website giới thiệu Team (`AI_THUC_CHIEN_2026`)** làm dự án tiêu biểu trong hồ sơ từng thành viên.
  - **Q3 (✅ Decided — `Sonness1304`):** Dùng **Seed data** mẫu dựa trên project ([seed-data.json](./seed-data.json)), không làm Admin CMS ở MVP.
  - **Q4 (❓ Open):** Xem chi tiết dạng **Modal/Drawer** (mặc định) hay trang riêng `/members/:id`?
  - **Q5 (❓ Open):** Xác nhận danh sách trường bắt buộc vs tùy chọn như bảng 4.2?

---

## 5. Ma trận Phân công Vai trò (RACI / Ownership)

| Vai trò | Trách nhiệm chính | Đầu ra bàn giao (Deliverables) |
| :--- | :--- | :--- |
| **PM** | Chốt phạm vi MVP, quản lý Sprint Umbrella, điều phối critical path & tiến độ trên GitHub Project #1. | PRD, Sprint `2026-W49` Umbrella Issue, Timetable |
| **BA** | Chốt 5 câu hỏi mở (Q1–Q5) với Stakeholder, chuẩn hóa SRS & bộ AC kiểm thử được cho từng issue. | SRS-TEAM-WEB-001, AC checklist, Seed content duyệt |
| **BE** | Thiết kế schema/OpenAPI, xây dựng REST API ổn định (`GET /team`, `/members`, `/members/:id`), seed 4 thành viên, viết contract tests. | `packages/contracts`, `apps/api` + tests |
| **FE** | Dựng giao diện sạch, responsive (Hero, 4 cards, Filter, Detail modal), xử lý Loading/Error/Retry, kiểm chuẩn a11y. | `apps/web` + component tests + E2E flow |

---

## 6. Kế hoạch Đồng bộ lên GitHub Projects (`open-sdlc-skills`)

Theo chuẩn `open-sdlc-skills` (`/pm-sprint-delivery`, `_shared/labels.md`, `_shared/estimates.md`, `_shared/verification.md`), toàn bộ SRS sẽ được đồng bộ thành **1 Umbrella Issue + 6 Child Issues + 1 Release Verification Ticket** trong repository `Sonness1304/AI_THUC_CHIEN_2026` và tự động gắn vào **GitHub Project #1** (`https://github.com/users/Sonness1304/projects/1/views/1`).

### 6.1 Sprint Timetable (Forecast as of `2026-11-30` — *uncalibrated, first sprint*)

- **Sprint:** `Sprint 2026-W49: Ship Website giới thiệu Team MVP (PM, BA, FE, BE)`
- **Start:** `2026-11-30` · **Target ship:** `2026-12-06` · **Confidence:** P50 `2026-12-04` / P80 `2026-12-07`
- **Critical path:** `T1 (Contract)` → `T3 (FE Hero/List/Filter)` → `T4 (FE Detail/States)` → `T5 (Docker/E2E)` · **Buffer:** 1 ngày (batched deploy + QA verify)

### 6.2 Danh sách Issues đã đồng bộ lên GitHub Project #1

| Mã | GitHub Issue | Tiêu đề Issue | Type / Workflow Labels | Vai trò | Phase | Size | Blocked by | Verify? | Dự kiến (P50 / P80) |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :---: | :--- |
| **EPIC** | [#1](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/1) | `Sprint 2026-W49: Ship Website giới thiệu Team MVP (PM, BA, FE, BE)` | `epic`, `sprint`, `role:PM` | PM / BA | Umbrella | `L` | — | — | `12-04 / 12-07` |
| **T0** | [#2](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/2) | `[SRS/BA] Chốt câu hỏi mở (Q1–Q5) & chuẩn hóa nội dung seed 4 thành viên` | `documentation`, `product`, `phase-1-flow`, `size:S`, `needs-decision`, `role:BA`, `role:PM` | BA / PM | Phase 1 | `S` | none | CI/Review | `11-30 / 12-01` |
| **T1** | [#3](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/3) | `[Contract] Khởi tạo monorepo, OpenAPI/Zod schema & typed API client (FR-05)` | `enhancement`, `phase-1-flow`, `size:S`, `role:BE`, `role:FE` | BE + FE | Phase 1 | `S` | none | CI enough | `12-01 / 12-02` |
| **T2** | [#4](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/4) | `[BE] Xây dựng REST API Team & Members + seed data 4 vai trò (FR-05, AC4)` | `enhancement`, `phase-1-flow`, `size:M`, `role:BE` | BE | Phase 1 | `M` | `#3` | CI enough | `12-02 / 12-03` |
| **T3** | [#5](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/5) | `[FE] Dựng Hero/About, lưới 4 thẻ thành viên & bộ lọc vai trò (FR-01, FR-02, FR-04, AC1–AC3)` | `enhancement`, `phase-1-flow`, `size:M`, `needs-verification`, `role:FE` | FE | Phase 1 | `M` | `#3` | Dev verify | `12-02 / 12-04` |
| **T4** | [#6](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/6) | `[FE] Hồ sơ chi tiết thành viên, trạng thái Loading/Error & Responsive (FR-03, FR-06, AC2, AC4, AC5)` | `enhancement`, `phase-1-flow`, `size:M`, `needs-verification`, `role:FE` | FE | Phase 1 | `M` | `#5` | Dev verify | `12-03 / 12-05` |
| **T5** | [#7](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/7) | `[Integration/QA] Docker Compose FE↔BE & kiểm thử E2E Desktop/Mobile (AC1–AC5)` | `ci`, `phase-1-flow`, `size:S`, `needs-verification`, `role:BE`, `role:FE` | BE + FE + QA | Phase 1 | `S` | `#4`, `#6` | Dev verify | `12-04 / 12-06` |
| **T6** | [#8](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/8) | `[Optimize] Tối ưu ảnh, Accessibility (WCAG AA) & SEO metadata (NFR-02, NFR-04)` | `enhancement`, `accessibility`, `phase-2-optimize`, `size:S`, `needs-verification`, `role:FE` | FE | Phase 2 | `S` | `#7` | Dev verify | `12-05 / 12-07` |
| **REL** | [#9](https://github.com/Sonness1304/AI_THUC_CHIEN_2026/issues/9) | `Release verification: next release (opened 2026-11-30)` | `epic`, `release` | QA / Release | Verification | `S` | — | Batched pass | Post-release |

> **Lưu ý tuân thủ `_shared/labels.md`:** Repo `Sonness1304/AI_THUC_CHIEN_2026` đã có sẵn nhãn `enhancement` và `documentation`, nên theo quy tắc *"A repo's own labels win when they already cover a type"*, hệ thống tái sử dụng `enhancement` (thay cho `feature-request`) và `documentation` (thay cho `docs`), đồng thời tạo bổ sung các nhãn workflow còn thiếu: `epic`, `sprint`, `release`, `product`, `ci`, `phase-1-flow`, `phase-2-optimize`, `size:S`, `size:M`, `needs-verification`, `needs-decision`.
