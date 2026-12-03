# 03. Admin Frontend Audit (`03-admin-fe-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-Admin-FE`
- **Audited `origin/main` Commit SHA**: `db35ef58841c217de96d8e05fe0e2c30c70b689a` (`db35ef5`)

---

## 1. Công nghệ & Phân quyền Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái |
|---|---|---|
| **Next.js 15 App Router + React 19** | `package.json` (`next: "15.5.29"`, `react: "19.3.1"`, `recharts: "^3.10.1"`, `tailwindcss: "^4.3.3"`; `@tanstack/react-query` cài nhưng không dùng) | Implemented and verified |
| **API Client & 401 Fail-Closed** | `src/shared/lib/axios.ts` (`apiClient`, base URL `NEXT_PUBLIC_API_URL`, interceptor `401` xóa phiên về `/login`, `403` giữ phiên) | Implemented and verified |
| **RBAC (`admin`, `owner`)** | `src/shared/lib/auth.ts` (`ALLOWED_PORTAL_ROLES = ['admin', 'owner']`, `ADMIN_ONLY_ROUTE_PREFIXES = ['/users', '/itineraries', '/contacts']`), `src/shared/components/layout/AdminLayout.tsx` | Implemented and verified |

---

## 2. Kiểm toán Từng Màn hình & Chức năng

| Chức năng / Tuyến đường | File Minh chứng | Trạng thái | Chi tiết Thực tế |
|---|---|---|---|
| **Đăng nhập (`/login`)** | `src/app/login/page.tsx` (`handleSubmit`, `verifyExistingSession`) | **Implemented and verified** | `POST /auth/login`, `GET /auth/profile`, kiểm tra role `admin`/`owner` |
| **Dashboard (`/`)** | `src/app/page.tsx` (`fetchAllStats`, `activityChartData` L25–33) | **Partially implemented** | Số liệu tổng hợp, top favorites, recent reviews/users lấy từ API thật; **biểu đồ 7 ngày `activityChartData` là dữ liệu mock tĩnh** |
| **Quản lý Nhà hàng (`/restaurants`)** | `src/app/restaurants/page.tsx` | **Partially implemented** | CRUD & duyệt `isVerified`/`isFeatured` (admin) dùng API thật; **nút `handleGenerateAiInfo` (L288–306) giả lập `setTimeout`** |
| **Quản lý Thực đơn (`/menu`)** | `src/app/menu/page.tsx` | **Partially implemented** | CRUD món ăn (`GET /dishes`, `POST /restaurants/:id/menu`, `PATCH/DELETE /restaurants/menu/:id`) & xuất CSV thật; **nút `handleSimulateScan` (L285–299) giả lập `setTimeout`** |
| **Kiểm duyệt Đánh giá (`/reviews`)** | `src/app/reviews/page.tsx` | **Implemented and verified** | Lọc cảm xúc/trạng thái (`GET /reviews/all`), ẩn/ghim/xóa (admin), chạy lại AI Sentiment (`POST /reviews/migrate-sentiment`), xuất CSV |
| **Quản lý Người dùng & Vai trò (`/users`)** | `src/app/users/page.tsx` (modal Edit Role L485–559) | **Implemented and verified** | Admin-only: `GET/PATCH/DELETE /users*`, đổi role `user`/`owner`/`admin`, xuất CSV (không có route `/roles` riêng) |
| **Quản lý Lộ trình AI (`/itineraries`)** | `src/app/itineraries/page.tsx` | **Implemented and verified** | Admin-only: `GET /itineraries/all`, `PATCH/DELETE /itineraries/:id`, Audit Trail, xuất CSV |
| **Quản lý Liên hệ (`/contacts`)** | `src/app/contacts/page.tsx` | **Implemented and verified** | Admin-only: `GET /contacts`, `PATCH/DELETE /contacts/:id` |
| **AI Insights (`/ai-insights`)** | `src/app/ai-insights/page.tsx` | **Partially implemented** | Thống kê nhà hàng/review/top favorite thật; **`revenueGrowth` (`+28.4%`) và các thẻ Smart Promo / Weather là mock UI** |
| **AI Copilot Widget** | `src/shared/components/ui/AiCopilot.tsx` | **Implemented and verified** | Gọi `POST /restaurants/chat` |
| **Cài đặt (`/settings`)** | `src/app/settings/page.tsx` | **Mock/demo (UI Only)** | Không gắn sidebar, dữ liệu tĩnh, nút lưu/upload không gọi API |
| **Đặt bàn (`/bookings`)** | `src/app/bookings/page.tsx` | **Redirect only** | Chuyển hướng sang `/itineraries` |
| **Order / Category / Standalone Analytics** | — | **Not implemented** | Không tồn tại route hay API |
