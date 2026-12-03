# 08. Ma trận Tích hợp 5 Hệ thống (`08-api-integration-matrix.md`)

---

## 1. Bảng Integration Matrix Tổng thể

| Source | Target | Protocol | Endpoint / Mechanism | Purpose | Evidence (File & Line) |
|---|---|---|---|---|---|
| Customer FE (`:3000`) | Nginx Gateway (`:8080`) -> Core / Planning | HTTP/REST (JSON & Multipart) | `/api/v1/{auth,restaurants,dishes,recommendations,reviews,favorites,contacts,itineraries}` | Giao tiếp toàn bộ nghiệp vụ Web Khách hàng | `KLTN-123-GastroWise-FE/src/lib/api/{axiosClient.ts,axios.ts,client.ts}`, `AllRestaurantsSSR.tsx` |
| Admin FE (`:3002`) | Nginx Gateway (`:8080`) -> Core / Planning | HTTP/REST (JSON) | `/api/v1/{auth,restaurants,dishes,users,reviews,favorites,itineraries,contacts}` | Quản trị CMS, RBAC (`admin`/`owner`), duyệt nội dung, AI Copilot | `KLTN-123-GastroWise-Admin-FE/src/shared/lib/axios.ts`, `src/app/**/page.tsx` |
| Mobile App (Expo) | Nginx Gateway (`:8080`) -> Core / Planning | HTTP/REST (JSON) | `/api/v1/{auth,restaurants,reviews,favorites,taste-dna,itineraries,interactions}` | Nghiệp vụ Mobile App & đồng bộ hành vi (`interactions/batch`) | `KLTN-123-GastroWise-Mobile/src/lib/api/client.ts`, `src/constants/index.ts` |
| Nginx Gateway (`:8080`) | `core-service:3001` | HTTP Proxy | `/api/v1/auth*`, `/api/v1/*`, `/uploads/` | Định tuyến, giới hạn tốc độ (`rate_limit`), kiểm soát CORS | `KLTN-123-GastroWise-BE/nginx/nginx.conf:148-179` |
| Nginx Gateway (`:8080`) | `planning-service:3003` | HTTP Proxy | `/api/v1/itineraries*` | Định tuyến các API lập & quản lý lộ trình | `KLTN-123-GastroWise-BE/nginx/nginx.conf:137-142` |
| `planning-service` | `core-service` (ACL) | HTTP/REST + `X-Internal-Service-Key` | `/api/v1/internal/{restaurants,taste-dna,interactions}` | Lấy ứng viên quán, hồ sơ Taste DNA, ghi nhận tương tác & phản hồi EMA | `apps/planning-service/src/acl/core-api.client.ts:140-244`, `libs/shared/src/guards/internal-auth.guard.ts` |
| `core-service` | `ai-service:5000` | HTTP/REST + `X-Internal-AI-Key` | `/predict-food`, `/weather-recommend`, `/recommend/hybrid`, `/cf/train`, `/recommend`, `/copilot/message`, `/analyze-sentiment` | Thực thi AI (Vision, Thời tiết, Hybrid, CF, Search, Copilot, Sentiment) | `apps/core-service/src/restaurants/restaurants.service.ts`, `reviews.service.ts:60` |
| `planning-service` | `ai-service:5000` | HTTP/REST + `X-Internal-AI-Key` | `POST /routes/optimize` | Tối ưu lộ trình OR-Tools TSPTW (timeout 3.5s, fallback Greedy) | `apps/planning-service/src/acl/ai-api.client.ts:126-135` |
| `core-service` | MongoDB (`gastro_core`) | Mongo Wire (Mongoose) | `CORE_MONGODB_URI` / `CORE_DB_USER` (`readWrite`) | Lưu trữ & truy vấn dữ liệu lõi | `apps/core-service/src/app.module.ts`, `docker/mongo/01-init-users.js` |
| `planning-service` | MongoDB (`gastro_planning`) | Mongo Wire (Mongoose) | `PLANNING_MONGODB_URI` / `PLANNING_DB_USER` (`readWrite`) | Lưu trữ & truy vấn `itineraries` | `apps/planning-service/src/app.module.ts`, `docker/mongo/01-init-users.js` |
| `ai-service` | MongoDB (`gastro_core`) | Mongo Wire (PyMongo) | `AI_DB_USER` (**chỉ đọc `read`**) | Đọc collection `restaurants` để tạo DataFrame & TF-IDF | `KLTN-123-GastroWise-AI/app/db/mongo.py:308-311` |
| `ai-service` | Open-Meteo API | HTTPS GET | `api.open-meteo.com/v1/forecast` | Lấy thời tiết thực tế theo GPS | `KLTN-123-GastroWise-AI/app/core/weather_service.py:7-18` |
| `core-service` | Google OAuth / Gemini / SMTP / GSheet | HTTPS / SMTP | `passport-google-oauth20`, `@google/generative-ai`, `nodemailer`, `axios` | Đăng nhập Google, phân loại liên hệ, gửi OTP/email, lưu GSheet | `auth/google.strategy.ts`, `auth.service.ts`, `contacts.service.ts` |

---

## 2. Cơ chế Xác thực Giữa Các Thành phần

1. **Client -> Gateway -> Backend**: Dùng `Authorization: Bearer <JWT>` (`issuer: 'gastrowise-auth'`, `audience: 'gastrowise-api'`).
2. **Planning Service -> Core Service (ACL)**: Dùng header `X-Internal-Service-Key` kiểm tra bởi `InternalAuthGuard` (`crypto.timingSafeEqual`).
3. **Backend -> AI Service**: Dùng header `X-Internal-AI-Key` kiểm tra bởi `verify_internal_ai_key` (`secrets.compare_digest`). `ai-service` không mở qua Nginx.

---

## 3. Các Điểm Khác biệt & Lỗi Tích hợp Tiềm ẩn Đã Nhận diện

1. **Quản lý Khác biệt Token Refresh**: Backend cung cấp `POST /api/v1/auth/refresh` xoay vòng Refresh Token, nhưng cả Customer FE, Admin FE và Mobile đều **chưa cài interceptor tự động refresh**; khi gặp `401` đều lập tức đăng xuất và đá về `/login`.
2. **Tính năng Đặt bàn & Thông báo**: Customer FE (`BookingModal`) và Mobile (`restaurant/booking/[id].tsx`, `notifications.tsx`) có UI nhưng Backend **không có** controller `/reservations` hay `/notifications` (Mobile `booking/[id].tsx` tự báo đang phát triển; Customer FE `notification.api.ts` chủ động tắt `enabled: false`).
3. **Nhận diện món ăn (`ai-nutri`)**: Customer FE gọi thật `POST /restaurants/search-by-image` -> Backend -> AI `/predict-food`, nhưng Mobile `ai-nutri.tsx` hiện đang dùng dữ liệu mẫu tĩnh (`SAMPLE_DISHES`).
4. **Lọc `Giá tốt` trên Mobile (`explore.tsx`)**: Nút filter `Giá tốt` có trên giao diện nhưng logic lọc client rơi vào nhánh mặc định `true` (chưa lọc theo giá).
5. **Tạo dữ liệu AI Helper & AI Scan trong Admin FE**: Nút `handleGenerateAiInfo` (`/restaurants`) và `handleSimulateScan` (`/menu`) trên Admin FE là giả lập `setTimeout`, không gọi AI Service.
6. **File script Nginx trên Windows (`CRLF`)**: Trong quá trình kiểm chứng thực tế trên Windows, `nginx/15-generate-cors-map.sh` bị lỗi exit `127` nếu checkout dưới dạng `CRLF`, làm `nginx-gateway` không thể mở cổng `8080` (đã xác minh và chuyển về `LF`).
