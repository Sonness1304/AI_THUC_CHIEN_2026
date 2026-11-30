# E2E Happy-Path Test Report

**Date:** 2026-11-30
**App:** Website giới thiệu Team (PM, BA, FE, BE) @ http://localhost:3000 (API: http://localhost:4000)
**Environment:** Local production builds (`node backend/dist/server.js` + `next start`; fallback because Docker CLI is not installed on host)
**Launch command:** `npm run e2e`
**Tool:** Playwright Core + Chromium (headless)
**Run artifacts:** `e2e/screenshots/20261130-mvp/`
**Scope:** Happy path only — AC1–AC5 verified on Desktop (1440×900) and Mobile (375×812)

## Summary

| Flow | Result | Steps | Screenshots |
| :--- | :--- | :---: | :---: |
| Desktop Happy Path (1440×900) | ✅ PASS | 4 | 4 |
| Mobile Responsive (375×812) | ✅ PASS | 2 | 2 |

## Flow: Desktop Happy Path (1440×900)

**Sample data:** `backend/data/seed-data.json` (4 roles: PM, BA, FE, BE; contact `luongson8648@gmail.com`)

| # | Step | Expected | Observed | Screenshot |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Mở `http://localhost:3000` | Hero/About + 4 thẻ thành viên tải từ API `/api/v1/members`, không tràn ngang | Đủ 4 thẻ PM, BA, FE, BE, overflow = 0 | ![](screenshots/20261130-mvp/desktop-happy-path/01-landing-hero-and-4-cards.png) |
| 2 | Nhấn nút lọc vai trò `BE` | Chỉ hiển thị thành viên `BE`, ẩn các vai trò khác | Hiển thị duy nhất thẻ BE | ![](screenshots/20261130-mvp/desktop-happy-path/02-filter-be-role.png) |
| 3 | Chọn `All` → Nhấn **Xem chi tiết** thẻ `PM` | Mở native `<dialog>`, hiển thị kinh nghiệm, dự án tiêu biểu, email `luongson8648@gmail.com` | Modal mở chuẩn, đủ dữ liệu | ![](screenshots/20261130-mvp/desktop-happy-path/03-member-detail-modal.png) |
| 4 | Nhấn phím `Esc` | Modal đóng sạch, quay về danh sách 4 thành viên | Dialog `open=false`, không lỗi console | ![](screenshots/20261130-mvp/desktop-happy-path/04-modal-closed-all-roles.png) |

## Flow: Mobile Responsive (375×812)

| # | Step | Expected | Observed | Screenshot |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Mở `http://localhost:3000` ở 375×812 | Bố cục 1 cột gọn gàng, không có thanh cuộn ngang | 1 cột, `scrollWidth <= innerWidth` | ![](screenshots/20261130-mvp/mobile-responsive/01-mobile-landing.png) |
| 2 | Nhấn **Xem chi tiết** thẻ `FE` | Modal chi tiết hiển thị gọn trong viewport mobile | Modal hiển thị đầy đủ, đọc rõ | ![](screenshots/20261130-mvp/mobile-responsive/02-mobile-member-detail.png) |

## Test data cleanup
- Read-only MVP flows — không tạo dữ liệu phát sinh trên backend.

### Residual test data
- none

## Observations
- Console errors: **0**
- Desktop horizontal overflow: **false**
- Mobile (375px) horizontal overflow: **false**

## Not covered
- Edge cases, network error states (đã được bao phủ bởi component tests trong `frontend/src/components/__tests__/TeamShowcase.test.tsx`).
