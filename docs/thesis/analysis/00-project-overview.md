# 00. Tổng quan Dự án GastroWise (`00-project-overview.md`)

> Tài liệu thuộc **Phase 1: Discovery & Source Code Analysis** cho Khóa luận Tốt nghiệp dự án **GastroWise** — Hệ thống khám phá ẩm thực, gợi ý cá nhân hóa (AI/ML) và lập lộ trình Food Tour tối ưu (TSPTW).

---

## 1. Phạm vi và Danh sách 5 Repositories

Toàn bộ 5 repository đã được xác minh truy cập trực tiếp trên workspace local `e:\KLTN-123-GASTROWISE` (không chỉnh sửa mã nguồn gốc, không đưa giá trị bí mật từ `.env` vào tài liệu):

| STT | Tên Repository | Owner (GitHub Remote) | Remote URL (đã xác minh) | Branch / Commit | Vai trò trong hệ thống |
|---|---|---|---|---|---|
| 1 | `KLTN-123-GastroWise-AI` | `thienthiencute` | `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git` | `main` (`24cacc9`) | Microservice AI/ML (FastAPI): gợi ý TF-IDF & Hybrid (Taste DNA + SVD CF + Thời tiết), nhận diện món ăn YOLOv11m, phân tích cảm xúc ViSoBERT/Rule-based, NLU Copilot, tối ưu lộ trình OR-Tools TSPTW |
| 2 | `KLTN-123-GastroWise-BE` | `maanxx` | `https://github.com/maanxx/KLTN-123-GastroWise-BE.git` | `fix/thien-config-LF` (`735a73d`) | Backend NestJS Monorepo (`core-service` `:3001`, `planning-service` `:3003`, `libs/shared`), Nginx API Gateway (`:8080`), MongoDB 7.0 (`gastro_core`, `gastro_planning`), migration & ingestion |
| 3 | `KLTN-123-GastroWise-FE` | `maanxx` | `https://github.com/maanxx/KLTN-123-GastroWise-FE.git` | `main` (`a106c33`) | Web Khách hàng (Next.js 14 App Router, `:3000`): khám phá quán ăn, tìm kiếm, gợi ý thời tiết, nhận diện món ăn qua ảnh, lập lộ trình AI, hồ sơ & Taste DNA |
| 4 | `KLTN-123-GastroWise-Admin-FE` | `maanxx` | `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git` | `main` (`db35ef5`) | Web Quản trị & Đối tác (`admin`, `owner`; Next.js 15 App Router, `:3002`): quản lý nhà hàng, thực đơn, kiểm duyệt đánh giá, người dùng, lộ trình AI, liên hệ, AI Copilot |
| 5 | `KLTN-123-GastroWise-Mobile` | `maanxx` | `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git` | `main` (`b1a7b17`) | Ứng dụng di động (Expo 58 / React Native 0.88.1 / Expo Router): khám phá, lộ trình AI, Taste DNA radar chart, đánh giá, yêu thích, xác thực & 2FA |

---

## 2. Mục tiêu và Chức năng Thực tế của Hệ thống

Qua phân tích mã nguồn thực tế, GastroWise triển khai mô hình **Microservices + API Gateway**:
1. **Cổng giao tiếp thống nhất (`nginx-gateway:8080`)**: Toàn bộ client (Web Customer, Web Admin, Mobile) đều gọi API qua tiền tố `/api/v1/*` tại Nginx API Gateway. Nginx định tuyến `/api/v1/itineraries*` tới `planning-service:3003` và các route `/api/v1/*` còn lại tới `core-service:3001`. Service `ai-service:5000` không mở ra ngoài qua Nginx mà chỉ nhận gọi nội bộ từ `core-service` và `planning-service` (bảo vệ bằng header `X-Internal-AI-Key`).
2. **Quản lý Người dùng & Bảo mật (`core-service`)**: Đăng ký, đăng nhập JWT (Access Token 1 ngày + Refresh Token 7 ngày lưu hash SHA-256 + bcrypt), Google OAuth 2.0, quên mật khẩu qua Email OTP (6 số, TTL 15 phút) hoặc Google Authenticator 2FA (TOTP), phân quyền RBAC (`user`, `owner`, `admin`).
3. **Khám phá Ẩm thực & Thực đơn (`core-service` + `ai-service`)**: Tìm kiếm nhà hàng/món ăn, truy vấn địa lý `2dsphere` (`/restaurants/nearby`), gợi ý theo thời tiết thực tế (Open-Meteo), gợi ý Hybrid 4 tầng (6-D Taste DNA + SVD Collaborative Filtering + Ngữ cảnh thời tiết + Suy giảm khoảng cách), nhận diện món ăn từ ảnh (YOLOv11m).
4. **Đánh giá & Phân tích Cảm xúc (`core-service` + `ai-service`)**: Đánh giá 1–5 sao (tối đa 1 review/user/quán), phân tích cảm xúc tự động qua AI (`/analyze-sentiment`), tự động cập nhật điểm trung bình quán và củng cố hồ sơ Taste DNA (EMA `alpha=0.15`).
5. **Lập Lộ trình Food Tour Thông minh (`planning-service` + `core-service` ACL + `ai-service`)**: Sinh lộ trình theo prompt, ngân sách, khung giờ, phương tiện (`motorbike`, `car`, `walking`) bằng OR-Tools TSPTW (có fallback Greedy), cho phép thêm/xóa/sắp xếp lại điểm dừng và tính lại lịch trình.
6. **Quản trị & Vận hành (`KLTN-123-GastroWise-Admin-FE`)**: Phân tách quyền `admin` và `owner`, quản lý nhà hàng, món ăn, kiểm duyệt bình luận, quản lý người dùng/vai trò, theo dõi lộ trình AI và xử lý liên hệ.

---

## 3. Lưu ý Quan trọng về Trạng thái Triển khai

- **Legacy Monolith (`KLTN-123-GastroWise-BE/src/`)**: Tồn tại song song trong repo Backend nhưng **không được build hoặc chạy** trong kiến trúc microservices hiện tại (`nest-cli.json` và `docker-compose.yml` chỉ dùng `apps/core-service` và `apps/planning-service`).
- **Tính năng chưa nối Backend / Mock UI**:
  - Đặt bàn (`BookingModal` trên Web FE / `restaurant/booking/[id].tsx` trên Mobile): chỉ có UI hoặc thông báo đang phát triển (`/reservations` chưa tồn tại ở Backend).
  - Thông báo (`notifications` trên Web FE & Mobile): tắt gọi API hoặc dùng dữ liệu mẫu tĩnh vì chưa có endpoint `/notifications` trên Gateway.
  - Camera/Thư viện ảnh AI Nutri trên Mobile (`src/app/ai-nutri.tsx`): dùng 3 món mẫu cố định (`SAMPLE_DISHES`), chưa cài `expo-camera` / `expo-image-picker` (trong khi Web FE gọi `POST /restaurants/search-by-image` thật).
  - Quản lý đơn hàng (Order Management) & Danh mục độc lập (Category Management): không tồn tại trong hệ thống.
