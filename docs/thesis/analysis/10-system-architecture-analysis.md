# 10. Phân tích Kiến trúc Tổng thể Hệ thống (`10-system-architecture-analysis.md`)

---

## 1. Mô hình Kiến trúc Tổng thể

Hệ thống **GastroWise** được tổ chức theo kiến trúc **Microservices + API Gateway + Multi-Client** (`KLTN-123-GastroWise-BE/docker-compose.yml`, `nginx/nginx.conf`):

1. **Tầng Client (3 ứng dụng độc lập)**:
   - **Web Customer (`KLTN-123-GastroWise-FE`, cổng `3000`)**: Next.js 14 kết hợp SSR (Server Components gọi Gateway cho trang chủ `/`, `/explore`) và CSR (React Query + Zustand).
   - **Web Admin (`KLTN-123-GastroWise-Admin-FE`, cổng `3002`)**: Next.js 15 dành riêng cho `admin` và `owner`.
   - **Mobile App (`KLTN-123-GastroWise-Mobile`)**: Expo Router / React Native đa nền tảng (iOS, Android, Web).

2. **Tầng API Gateway (`nginx-gateway`, cổng `8080`)**:
   - Đóng vai trò điểm truy cập duy nhất (Single Entry Point) cho mọi client.
   - Thực hiện: Định tuyến đường dẫn (`/api/v1/itineraries*` -> `planning-service:3003`, `/api/v1/*` và `/uploads/` -> `core-service:3001`), Giới hạn tần suất truy cập (`rate_limit`: `auth_limit` 5r/s, `api_limit` 30r/s), Kiểm soát CORS fail-closed (`15-generate-cors-map.sh`), Gắn `X-Correlation-Id` xuyên suốt request.

3. **Tầng Microservices (3 services cô lập mạng nội bộ `gastrowise_network`)**:
   - **`core-service` (NestJS, cổng `3001`)**: Quản lý dữ liệu lõi (Auth, Users, Restaurants, Dishes, Reviews, Favorites, Contacts, Interactions, Taste DNA) và cung cấp **Internal ACL API** (`/api/v1/internal/*`).
   - **`planning-service` (NestJS, cổng `3003`)**: Xử lý nghiệp vụ lập và cập nhật lộ trình Food Tour (`itineraries`). Giao tiếp với `core-service` qua `CoreApiClient` (`X-Internal-Service-Key`) và với `ai-service` qua `AiApiClient` (`X-Internal-AI-Key`) kèm cơ chế Circuit Breaker (fallback về `solveGreedyHeuristic`).
   - **`ai-service` (FastAPI, cổng `5000`)**: Không mở cổng qua Nginx; chỉ phục vụ các lời gọi AI/ML nội bộ từ `core-service` và `planning-service` (xác thực `X-Internal-AI-Key`).

4. **Tầng Dữ liệu (MongoDB 7.0 — SCRAM Auth & Least-Privilege)**:
   - Database `gastro_core`: `core-service` có quyền `readWrite`; `ai-service` chỉ có quyền `read` (nguyên tắc đặc quyền tối thiểu).
   - Database `gastro_planning`: `planning-service` có quyền `readWrite`.

5. **Tầng Tích hợp Ngoài**:
   - `ai-service` gọi **Open-Meteo API** để lấy dữ liệu thời tiết thực tế.
   - `core-service` tích hợp **Google OAuth 2.0**, **SMTP (`nodemailer`)**, **Google Gemini (`gemini-1.5-flash`)** và **Google Apps Script Webhook**.

---

## 2. Đặc điểm Thiết kế Nổi bật Trong Mã nguồn

- **Tách biệt Database theo Bounded Context**: Không join chéo database; `planning-service` lưu snapshot thông tin quán vào `ItineraryStop` và đồng bộ qua Internal ACL.
- **Bảo mật nhiều lớp**: JWT (`issuer`/`audience`), Refresh Token hash 2 lớp (SHA-256 + bcrypt), khóa nội bộ `InternalAuthGuard` (`timingSafeEqual`) và `verify_internal_ai_key` (`compare_digest`), CORS fail-closed tại Nginx.
- **Khả năng chịu lỗi (Resilience)**:
  - `ai-service` khởi động ở chế độ degraded (`503`) nếu MongoDB chưa sẵn sàng thay vì crash process.
  - `planning-service` tự fallback sang thuật toán Greedy nếu AI `/routes/optimize` timeout (> 3.5s) hoặc lỗi 5xx.
  - `reviews.service.ts` tự fallback sang phân tích cảm xúc từ khóa cục bộ nếu AI `/analyze-sentiment` ngoại tuyến.
