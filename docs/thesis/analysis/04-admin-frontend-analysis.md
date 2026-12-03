# 04. Phân tích Admin Frontend (`04-admin-frontend-analysis.md`)

> Nguồn phân tích: `e:\KLTN-123-GASTROWISE\KLTN-123-GastroWise-Admin-FE`.

---

## A. Công nghệ & Kiến trúc

- **Framework & Ngôn ngữ**: Next.js `15.5.29` (App Router, cổng `3002`), React `19.3.1`, TypeScript `^5` (`strict: true`; `next.config.ts` đặt `eslint.ignoreDuringBuilds: true`).
- **UI & Biểu đồ**: Tailwind CSS `^4.3.3`, Recharts `^3.10.1`, Lucide React `^1.31.0`. (`@tanstack/react-query` có trong `package.json` nhưng không được sử dụng trong `src/`).
- **API Client & Auth**: `apiClient` (`src/shared/lib/axios.ts`) gọi `NEXT_PUBLIC_API_URL` (`http://localhost:8080/api/v1`).
  - Lưu token `gastrowise_admin_access_token` và user `gastrowise_admin_user` trong `localStorage`.
  - Interceptor `401`: tự động xóa phiên và chuyển hướng `/login` (trừ `/auth/login`). Lỗi `403` giữ nguyên phiên để hiển thị thông báo phân quyền.
- **Phân quyền RBAC (`src/shared/lib/auth.ts` & `AdminLayout.tsx`)**:
  - Chỉ cho phép vai trò `admin` hoặc `owner` đăng nhập (`ALLOWED_PORTAL_ROLES = ['admin', 'owner']`).
  - Các tuyến đường chỉ dành cho `admin` (`ADMIN_ONLY_ROUTE_PREFIXES`): `/users`, `/itineraries`, `/contacts`. Nếu `owner` truy cập, `AdminLayout` hiển thị màn hình `403 Forbidden - Admin Role Required` và ẩn khỏi sidebar.

---

## B. Phân loại Trạng thái Các Chức năng Quản trị

| Hạng mục / Tuyến đường | File | Trạng thái Triển khai | Chi tiết Thực tế |
|---|---|---|---|
| **Đăng nhập** (`/login`) | `src/app/login/page.tsx` | **Đã tích hợp API thật** | Kiểm tra phiên qua `GET /auth/profile`, đăng nhập `POST /auth/login`, chặn vai trò khác `admin`/`owner`. |
| **Admin Dashboard** (`/`) | `src/app/page.tsx` | **Kết hợp (API thật + Biểu đồ Mock)** | **API thật**: tổng quán ăn (`GET /restaurants?limit=1`), người dùng (`GET /users?limit=5`, admin), đánh giá & cảm xúc (`GET /reviews/all`, `GET /reviews/stats`), lộ trình (`GET /itineraries/all`, admin), top yêu thích (`GET /favorites/top?limit=5`). **Mock**: `activityChartData` (biểu đồ 7 ngày, L25–33) là dữ liệu tĩnh. |
| **Quản lý Nhà hàng** (`/restaurants`) | `src/app/restaurants/page.tsx` | **API thật + AI Helper giả lập** | CRUD đầy đủ (`GET/POST /restaurants`, `PATCH/DELETE /restaurants/:id`), bật/tắt `status`, `isVerified`, `isFeatured` (admin). **Mock**: nút `handleGenerateAiInfo` (L288–306) dùng `setTimeout` sinh tag/mô tả tĩnh. |
| **Quản lý Thực đơn / Món ăn** (`/menu`) | `src/app/menu/page.tsx` | **API thật + AI Scan giả lập** | CRUD món ăn (`GET /dishes`, `POST /restaurants/:id/menu`, `PATCH/DELETE /restaurants/menu/:id`), bật/tắt `isAvailable`/`isFeatured`, xuất CSV. **Mock**: `handleSimulateScan` (L285–299) dùng `setTimeout` trả về món mẫu trước khi lưu qua `POST` thật. |
| **Kiểm duyệt Đánh giá** (`/reviews`) | `src/app/reviews/page.tsx` | **Đã tích hợp API thật** | Tìm kiếm, lọc theo trạng thái/cảm xúc AI (`GET /reviews/all`), ẩn/hiện & ghim nổi bật (`PATCH /reviews/:id`, admin), xóa (`DELETE /reviews/:id`, admin), chạy lại AI Sentiment (`POST /reviews/migrate-sentiment`, admin), xuất CSV. |
| **Quản lý Người dùng** (`/users`) | `src/app/users/page.tsx` | **API thật (Admin-only)** | Danh sách phân trang, tìm kiếm, lọc role/status (`GET /users`), khóa/mở khóa (`PATCH /users/:id`), xóa (`DELETE /users/:id`), xuất CSV. |
| **Quản lý Vai trò (Role Management)** | Modal trong `/users` (`src/app/users/page.tsx:485-559`) | **API thật (không có trang riêng)** | Không có route `/roles`; việc đổi vai trò (`user` / `owner` / `admin`) nằm trong modal Edit Role của `/users` (`PATCH /users/:id`). |
| **Quản lý Lộ trình AI** (`/itineraries`) | `src/app/itineraries/page.tsx` | **API thật (Admin-only)** | Xem toàn bộ lộ trình (`GET /itineraries/all`), thống kê CO₂/ngân sách, đổi trạng thái `confirmed`/`cancelled` (`PATCH /itineraries/:id`), xóa (`DELETE /itineraries/:id`), Audit Trail modal, xuất CSV. |
| **Quản lý Liên hệ & Khiếu nại** (`/contacts`) | `src/app/contacts/page.tsx` | **API thật (Admin-only)** | Danh sách liên hệ (`GET /contacts`), lọc theo chủ đề/trạng thái, cập nhật trạng thái `ĐANG XỬ LÝ` / `ĐÃ GIẢI QUYẾT` (`PATCH /contacts/:id`), xóa (`DELETE /contacts/:id`). |
| **Đặt bàn** (`/bookings`) | `src/app/bookings/page.tsx` | **Chỉ chuyển hướng** | Chuyển hướng thẳng sang `/itineraries` (`router.replace('/itineraries')`). |
| **AI Insights & Reports** (`/ai-insights`) | `src/app/ai-insights/page.tsx` | **Kết hợp (API thật + UI Mock)** | **API thật**: tổng quán, thống kê review, top quán yêu thích. **Mock**: chỉ số `revenueGrowth` (`+28.4%`), các thẻ Smart Promo / AI Weather Recommender chưa gắn API. Hỗ trợ xuất CSV & in (`window.print()`). |
| **Cài đặt** (`/settings`) | `src/app/settings/page.tsx` | **Chỉ có UI (Mock)** | Không gắn trên sidebar, dữ liệu tĩnh ("Nhà hàng Biển Đông"), nút lưu/đổi mật khẩu/upload không gọi API. |
| **AI Copilot Widget** | `src/shared/components/ui/AiCopilot.tsx` | **Đã tích hợp API thật** | Gắn trên `AdminLayout`, gọi `POST /restaurants/chat`. |
| **Topbar Search & Bell** | `AdminLayout.tsx:361-378` | **Chỉ có UI** | Ô tìm kiếm và nút chuông thông báo chưa gắn sự kiện xử lý. |
| **Quản lý Đơn hàng (Order)** | — | **Chưa triển khai** | Không có route, UI hay API. |
| **Quản lý Danh mục (Category)** | — | **Chưa triển khai** | Không có route, UI hay API (tags là chuỗi tự do). |
| **Trang Analytics / Reports riêng** | — | **Chưa triển khai** | Không có route `/analytics` hay `/reports` độc lập; tính năng thống kê & xuất CSV lồng trong `/`, `/ai-insights`, `/users`, `/menu`, `/reviews`, `/itineraries`. |
