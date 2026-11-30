# PRD: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30
**Status:** draft
**Owner:** Sonness1304 (PM / Stakeholder)
**Source:** [user-story-team-website.md](../../user-story-team-website.md)

---

## Problem

Đối tác, khách hàng tiềm năng và nhà tuyển dụng hiện chưa có một điểm chạm trực tuyến tập trung để xem nhanh năng lực tổng thể của nhóm (4 vai trò cốt lõi: PM, BA, FE, BE) và hồ sơ chi tiết từng thành viên. Việc chia sẻ hồ sơ rời rạc (CV, link mạng xã hội, tin nhắn giới thiệu thủ công) gây mất thời gian cho cả team lẫn người xem, làm giảm mức độ chuyên nghiệp và khó cập nhật khi thông tin thành viên thay đổi.

> **Evidence status:** Chưa có số liệu đo lường hiện trạng (baseline) hoặc log hỗ trợ — đây là giả định kinh doanh ban đầu (*assumption to validate*) cần được gắn công cụ đo lường (analytics) sau khi phát hành MVP.

## Target user

- **Đối tác / Khách hàng tiềm năng:** Cần đánh giá nhanh cơ cấu đội ngũ, thế mạnh chuyên môn và tìm kênh liên hệ hợp tác phù hợp.
- **Nhà tuyển dụng / Đơn vị kết nối dự án:** Cần xem hồ sơ từng vai trò (`PM`, `BA`, `FE`, `BE`), kỹ năng chính, kinh nghiệm và liên kết LinkedIn/GitHub/Email.

## Success metrics

| Metric | Baseline | Target |
| :--- | :--- | :--- |
| Tỷ lệ khách truy cập xem chi tiết ít nhất 1 hồ sơ thành viên | Unknown — instrument first | ≥ 40% phiên truy cập trong 30 ngày đầu |
| Tỷ lệ nhấp vào kênh liên hệ / CTA (Email, LinkedIn, GitHub) | Unknown — instrument first | ≥ 10% phiên truy cập |
| Thời gian tải trang đầu tiên (LCP trên Desktop & Mobile 4G) | Unknown — measure at release | < 2.5 giây |
| Thời gian cập nhật hồ sơ thành viên qua Backend (không cần sửa code FE) | Hardcoded / gửi tay | < 5 phút |

---

## MVP scope — the core journey

**Core Journey:** Khách truy cập mở website (Desktop hoặc Mobile) → nắm bắt định vị của team tại Hero/About → nhấn CTA xuống danh sách 4 thành viên (`PM`, `BA`, `FE`, `BE`) được tải động từ Backend API → lọc theo vai trò nếu cần → mở hồ sơ chi tiết của một thành viên để xem kinh nghiệm, dự án tiêu biểu và nhấn link liên hệ (`LinkedIn` / `GitHub` / `Email`).

### P0 User Stories (MVP)

#### US-01: Hiển thị tổng quan Team (Hero / About Section)
**Story:** Là một khách truy cập, tôi muốn thấy ngay tên team, slogan, mô tả định hướng làm việc và nút CTA khi vào trang chủ, để hiểu nhanh giá trị cốt lõi của team và đi tới danh sách thành viên hoặc khu vực liên hệ.
**Acceptance criteria:**
- [ ] Hiển thị đầy đủ tên team, slogan và đoạn mô tả ngắn gọn về định hướng làm việc.
- [ ] Có nút CTA chính dẫn mượt (smooth scroll) xuống khu vực danh sách thành viên (`#team-members`) và/hoặc liên kết khu vực liên hệ (`#contact`).
- [ ] Thông tin hiển thị rõ ràng, không bị cắt chữ hoặc vỡ bố cục ở viewport 375px (Mobile) và 1440px (Desktop).
**Priority:** P0 (MVP)

#### US-02: Cung cấp Backend API dữ liệu Team & Thành viên
**Story:** Là một thành viên vận hành team, tôi muốn toàn bộ thông tin team và hồ sơ 4 thành viên (`PM`, `BA`, `FE`, `BE`) được quản lý và trả về từ Backend API, để có thể cập nhật nội dung mà không phải sửa hardcode trên giao diện.
**Acceptance criteria:**
- [ ] Endpoint `GET /api/v1/members` trả về HTTP 200 cùng danh sách 4 thành viên hợp lệ theo schema chuẩn, hỗ trợ query filter `?role=PM|BA|FE|BE`.
- [ ] Endpoint `GET /api/v1/members/:id` trả về HTTP 200 với đầy đủ hồ sơ chi tiết (kinh nghiệm, dự án tiêu biểu, link liên hệ); trả về HTTP 404 có cấu trúc lỗi rõ ràng nếu `id` không tồn tại.
- [ ] Trả về HTTP 400 nếu tham số `role` không thuộc tập hợp hợp lệ (`PM`, `BA`, `FE`, `BE`).
- [ ] Dữ liệu ban đầu được nạp sẵn (seed data) cho đủ 4 vai trò `PM`, `BA`, `FE`, `BE`.
**Priority:** P0 (MVP)

#### US-03: Hiển thị danh sách 4 thẻ thành viên & Hồ sơ chi tiết
**Story:** Là một khách truy cập, tôi muốn xem danh sách 4 thẻ thành viên tóm tắt và mở xem chi tiết từng người, để nắm bắt vai trò, kỹ năng, kinh nghiệm, dự án tiêu biểu và kênh liên hệ.
**Acceptance criteria:**
- [ ] Hiển thị đủ 4 thẻ thành viên tương ứng 4 vai trò `PM`, `BA`, `FE`, `BE` lấy từ API `GET /api/v1/members`.
- [ ] Mỗi thẻ hiển thị tối thiểu: ảnh đại diện (có fallback nếu ảnh lỗi), họ tên, vai trò (badge), giới thiệu ngắn (bio) và danh sách kỹ năng nổi bật (tags).
- [ ] Nhấn vào thẻ hoặc nút **Xem chi tiết** sẽ gọi `GET /api/v1/members/:id` (hoặc hiển thị chi tiết tương ứng) gồm: kinh nghiệm, danh sách dự án tiêu biểu, và link liên hệ (`LinkedIn`, `GitHub`, `Email` với `mailto:` / `target="_blank" rel="noopener noreferrer"`).
- [ ] Có thể đóng chế độ xem chi tiết bằng nút Đóng, phím `Esc`, hoặc nhấn ra ngoài backdrop.
**Priority:** P0 (MVP)

#### US-04: Lọc danh sách thành viên theo vai trò (Role Filter)
**Story:** Là một nhà tuyển dụng hoặc đối tác, tôi muốn lọc danh sách thành viên theo từng vai trò (`All`, `PM`, `BA`, `FE`, `BE`), để tập trung nhanh vào vị trí tôi quan tâm.
**Acceptance criteria:**
- [ ] Thanh lọc hiển thị 5 tùy chọn: `All`, `PM`, `BA`, `FE`, `BE`, mặc định chọn `All`.
- [ ] Khi chọn một vai trò cụ thể (ví dụ `BE`), giao diện chỉ hiển thị thành viên có vai trò tương ứng và đánh dấu rõ nút đang active (`aria-pressed="true"`).
- [ ] Chọn lại `All` sẽ hiển thị đủ cả 4 thành viên.
**Priority:** P0 (MVP)

#### US-05: Tương thích thiết bị (Responsive) & Xử lý trạng thái Loading/Error
**Story:** Là một khách truy cập trên điện thoại hoặc máy tính, tôi muốn trang web hiển thị gọn gàng và thông báo thân thiện khi đang tải dữ liệu hoặc gặp lỗi API, để trải nghiệm không bị gián đoạn hay vỡ giao diện.
**Acceptance criteria:**
- [ ] Desktop (≥ 1024px): danh sách thành viên hiển thị dạng lưới 2 hoặc 4 cột cân đối; Mobile (< 640px): hiển thị 1 cột, không xuất hiện thanh cuộn ngang (`horizontal overflow = 0`).
- [ ] Khi API đang tải: hiển thị skeleton/spinner thay cho khu vực danh sách và chi tiết.
- [ ] Khi API lỗi (5xx / network error / timeout): hiển thị thông báo lỗi thân thiện kèm nút **Thử lại (Retry)**, giữ nguyên khung layout Hero/Header.
**Priority:** P0 (MVP)

---

## Later phases

- **P1 — Form gửi tin nhắn liên hệ trực tiếp:** Cho phép khách để lại thông tin ngay trên web thay vì chuyển sang email client (cần chống spam và lưu/gửi thông báo).
- **P1 — Mục Dự án tiêu biểu của Team (Team Portfolio):** Giới thiệu các sản phẩm chung của cả nhóm, liên kết tới từng thành viên tham gia.
- **P2 — Trang quản trị (Admin CMS) & xác thực:** Cho phép chỉnh sửa hồ sơ thành viên qua UI bảo mật thay vì cập nhật qua database/seed data.
- **P2 — Đa ngôn ngữ (VI/EN) & Analytics Dashboard:** Hỗ trợ đối tác quốc tế và theo dõi tỷ lệ chuyển đổi liên hệ.

## Out of scope

- **Hệ thống đăng nhập / phân quyền người dùng cuối:** Không phục vụ mục tiêu giới thiệu công khai của MVP; tăng chi phí bảo mật và kiểm thử không cần thiết.
- **Upload ảnh trực tiếp lên Object Storage (S3/GCS):** Giai đoạn MVP dùng URL ảnh tĩnh/CDN hoặc tài nguyên lưu trong repo để tối giản hạ tầng.
- **Blog / Tin tức / Tuyển dụng nội bộ:** Ngoài phạm vi giới thiệu đội ngũ 4 thành viên cốt lõi.

---

## Decided

| # | Câu hỏi | Quyết định đã chốt | Người chốt | Nguồn |
| :--- | :--- | :--- | :--- | :--- |
| **Q1** | Kênh liên hệ trong MVP (form trực tiếp hay link)? | **Chỉ hiển thị link liên hệ**, sử dụng Gmail chính thức `luongson8648@gmail.com` (kèm link GitHub/LinkedIn). Form gửi tin nhắn trực tiếp đẩy sang P1. | `Sonness1304` | Phiên trao đổi 2026-11-30 / Issue #2 |
| **Q2** | Dự án tiêu biểu của Team trong MVP? | **Lấy chính dự án Website giới thiệu Team (`AI_THUC_CHIEN_2026`)** làm dự án tiêu biểu hiển thị trong hồ sơ từng thành viên; mục Dự án chung tách riêng để Sprint sau (P1). | `Sonness1304` | Phiên trao đổi 2026-11-30 / Issue #2 |
| **Q3** | Cách quản lý dữ liệu thành viên trong MVP? | **Sử dụng dữ liệu mẫu (Seed data)** dựa trên dự án (`docs/srs/seed-data.json`); không làm trang Admin CMS trong MVP (đưa sang P2). | `Sonness1304` | Phiên trao đổi 2026-11-30 / Issue #2 |

---

## Open questions & assumptions

Các câu hỏi còn lại cần xác nhận (có thể xác nhận áp dụng mặc định):

| # | Câu hỏi | Mặc định đề xuất (Default) | Tác động |
| :--- | :--- | :--- | :--- |
| **Q4** | Khi nhấn **Xem chi tiết** thành viên, ưu tiên hiển thị dạng **Modal/Drawer** trên cùng trang hay **Trang riêng (`/members/:id`)**? | **Modal/Drawer trên cùng trang** (nhanh, giữ ngữ cảnh filter, vẫn hỗ trợ URL query `?member=<id>`). | UX & Routing FE |
| **Q5** | Các trường nào trong hồ sơ thành viên là **bắt buộc** so với **tùy chọn**? | Bắt buộc: `id`, `fullName`, `role`, `avatarUrl`, `shortBio`, `skills[]`, `contacts.email`. Tùy chọn: `experience`, `featuredProjects[]`, `contacts.linkedinUrl`, `contacts.githubUrl`. | API Contract & Validation |
