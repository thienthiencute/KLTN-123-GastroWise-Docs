# 03. Admin Frontend Audit (`03-admin-fe-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-Admin-FE`
- **Audited `origin/main` Commit SHA**: `db35ef58841c217de96d8e05fe0e2c30c70b689a` (`db35ef5`)
- **CI Run Reference**: `Web Admin CI` trên `main` (`db35ef5`) — `completed` / `success` ([Run #46384462151](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/actions/runs/46384462151))

---

## 1. Công nghệ & Phân quyền

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **Next.js 15 App Router + React 19** | `package.json` (`next 15.5.29`, `react 19.3.1`, `recharts ^3.10.1`) | **Source Verified**, **Test Passed** (CI build/lint/tsc) | CI run `46384462151` xác nhận lint, `tsc --noEmit`, `npm test`, `npm run build` |
| **API Client & 401 Fail-Closed** | `src/shared/lib/axios.ts` (`apiClient`), `src/shared/lib/__tests__/axios.test.ts` | **Source Verified**, **Test Passed** (unit CI) | Unit test kiểm tra interceptor 401/403 |
| **RBAC (`admin`, `owner`)** | `src/shared/lib/auth.ts`, `src/shared/components/layout/AdminLayout.tsx`, `auth.test.ts` | **Source Verified**, **Test Passed** (unit CI) | Chặn role ngoài `admin`/`owner`; khóa `/users`, `/itineraries`, `/contacts` với `owner` |

---

## 2. Kiểm toán Chức năng & Màn hình

| Chức năng / Tuyến đường | File Minh chứng | Trạng thái | Chi tiết & Giới hạn |
|---|---|---|---|
| **Đăng nhập (`/login`)** | `src/app/login/page.tsx` (`handleSubmit`, `verifyExistingSession`) | **Source Verified** | Gọi `POST /auth/login`, `GET /auth/profile`; chưa có E2E test |
| **Dashboard (`/`)** | `src/app/page.tsx` (`fetchAllStats`, `activityChartData` L25–33) | **Partially Implemented** | Số liệu tổng hợp từ API thật; **biểu đồ 7 ngày `activityChartData` là Mock/Demo** |
| **Quản lý Nhà hàng (`/restaurants`)** | `src/app/restaurants/page.tsx` | **Partially Implemented** | CRUD & duyệt `isVerified`/`isFeatured` gọi API thật; **nút `handleGenerateAiInfo` (L288–306) là Mock/Demo (`setTimeout`)** |
| **Quản lý Thực đơn (`/menu`)** | `src/app/menu/page.tsx` | **Partially Implemented** | CRUD món ăn & xuất CSV gọi API thật; **nút `handleSimulateScan` (L285–299) là Mock/Demo (`setTimeout`)** |
| **Kiểm duyệt Đánh giá (`/reviews`)** | `src/app/reviews/page.tsx` | **Source Verified** | Gọi `GET /reviews/all`, `PATCH/DELETE /reviews/:id`, `POST /reviews/migrate-sentiment` |
| **Quản lý Người dùng & Vai trò (`/users`)** | `src/app/users/page.tsx` (modal Edit Role L485–559) | **Source Verified** | Admin-only (`GET/PATCH/DELETE /users*`); không có route `/roles` độc lập |
| **Quản lý Lộ trình AI (`/itineraries`)** | `src/app/itineraries/page.tsx` | **Source Verified** | Admin-only (`GET /itineraries/all`, `PATCH/DELETE /itineraries/:id`) |
| **Quản lý Liên hệ (`/contacts`)** | `src/app/contacts/page.tsx` | **Source Verified** | Admin-only (`GET/PATCH/DELETE /contacts*`) |
| **AI Insights (`/ai-insights`)** | `src/app/ai-insights/page.tsx` | **Partially Implemented** | Thống kê nhà hàng/review/top favorite thật; **`revenueGrowth` (`+28.4%`) và thẻ Smart Promo/Weather là Mock/Demo** |
| **AI Copilot Widget** | `src/shared/components/ui/AiCopilot.tsx` | **Source Verified** | Gọi `POST /restaurants/chat` |
| **Cài đặt (`/settings`)** | `src/app/settings/page.tsx` | **Mock/Demo** | Dữ liệu tĩnh, không gọi API |
| **Đặt bàn (`/bookings`)** | `src/app/bookings/page.tsx` | **Source Verified** *(Redirect)* | Chuyển hướng sang `/itineraries` |
| **Order / Category / Standalone Analytics** | — | **Not Implemented** | Không tồn tại route hay API |
