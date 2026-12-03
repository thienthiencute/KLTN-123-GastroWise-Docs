# 09. Phân tích Nghiệp vụ Thực tế (`09-business-process-analysis.md`)

> Quy ước mức độ hoàn thiện: `IMPLEMENTED` (đã triển khai đầy đủ có bằng chứng), `PARTIALLY IMPLEMENTED` (triển khai một phần), `UI ONLY` (chỉ có giao diện), `BACKEND ONLY` (chỉ có Backend), `NOT IMPLEMENTED` (không tìm thấy).

---

## Nhóm 1: Định danh & Bảo mật Tài khoản

### BP-01: Đăng ký, Đăng nhập & Google OAuth
- **Actor**: Customer, Owner, Admin
- **Mục đích**: Cấp quyền truy cập hệ thống qua Email/Mật khẩu hoặc Google OAuth 2.0.
- **Input**: `{ email, password, username? }` hoặc OAuth callback.
- **Các bước xử lý**: Validate DTO -> chuẩn hóa email -> kiểm tra `bcrypt` -> kiểm tra `status !== 'banned'` -> cấp Access JWT (1d) + Refresh JWT (7d) -> lưu hash Refresh Token vào `users`.
- **API & DB**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/google*`; bảng `users`.
- **Repository minh chứng**: `BE/apps/core-service/src/auth/{auth.controller.ts,auth.service.ts,google.strategy.ts}`, `FE/src/app/(auth)/*`, `Admin-FE/src/app/login/page.tsx`, `Mobile/src/app/(auth)/*`.
- **Trạng thái**: **IMPLEMENTED** *(Lưu ý: `POST /auth/refresh` là `BACKEND ONLY` vì các client chưa gắn interceptor tự làm mới token)*.

### BP-02: Khôi phục Mật khẩu (Email OTP / 2FA TOTP) & Bật 2FA
- **Actor**: User
- **Mục đích**: Đặt lại mật khẩu qua OTP email (15 phút) hoặc mã Google Authenticator 6 số; kích hoạt 2FA.
- **API & DB**: `POST /api/v1/auth/forgot-password`, `reset-password`, `2fa/generate`, `2fa/enable`, `2fa/reset-password`; bảng `users`.
- **Repository minh chứng**: `BE/apps/core-service/src/auth/auth.service.ts`, `FE/src/app/(auth)/forgot-password/page.tsx`, `Mobile/src/app/(auth)/forgot-password.tsx`, `Mobile/src/app/profile/two-factor.tsx`.
- **Trạng thái**: **IMPLEMENTED** *(Trên Web Customer chỉ có khôi phục 2FA; màn hình bật QR 2FA chỉ có trên Mobile)*.

---

## Nhóm 2: Khám phá Ẩm thực & Gợi ý AI

### BP-03: Tìm kiếm, Lọc Quán ăn & Khám phá Lân cận
- **Actor**: Guest, Customer
- **Input**: Từ khóa, tags, khoảng giá, điểm tối thiểu, `openNow`, tọa độ GPS (`lat`, `lon`, `radiusKm`).
- **Xử lý**: Truy vấn MongoDB `restaurants` (`2dsphere` nếu nearby), hoặc gọi AI `/recommend` khi tìm kiếm ngữ nghĩa.
- **API & DB**: `GET /api/v1/restaurants`, `GET /api/v1/restaurants/nearby`, `GET /api/v1/restaurants/:id`, `GET /api/v1/restaurants/:id/dishes`; bảng `restaurants`, `menu_items`.
- **Trạng thái**: **IMPLEMENTED**.

### BP-04: Gợi ý Cá nhân hóa Hybrid & Hồ sơ Taste DNA
- **Actor**: Customer
- **Xử lý**: User chỉnh vector vị giác 6 chiều (`GET/PATCH /taste-dna/me`, `POST /taste-dna/quiz`) -> khi gọi `GET /api/v1/restaurants/recommended`, Core Service lấy `taste_dna_profiles` và gọi AI `POST /recommend/hybrid` (kết hợp Taste DNA + SVD CF + Thời tiết + Khoảng cách).
- **Repository minh chứng**: `BE/apps/core-service/src/taste-dna/*`, `AI/app/core/recommender.py`, `FE/src/components/features/preferences/AiTasteDnaCard.tsx`, `Mobile/src/app/profile/taste-dna.tsx`.
- **Trạng thái**: **IMPLEMENTED**.

### BP-05: Gợi ý Món ăn Theo Thời tiết Thời gian thực
- **Actor**: Guest, Customer
- **Xử lý**: Core Service gọi AI `POST /weather-recommend` -> AI gọi Open-Meteo -> ánh xạ `WEATHER_FOOD_MATRIX` -> trả banner thời tiết + danh sách quán phù hợp.
- **API**: `GET /api/v1/restaurants/weather-recommend`.
- **Trạng thái**: **IMPLEMENTED**.

### BP-06: Nhận diện Món ăn qua Hình ảnh (AI Vision)
- **Actor**: Customer
- **Xử lý**: Upload ảnh `POST /api/v1/restaurants/search-by-image` -> AI `/predict-food` (CLAHE + YOLOv11m `best.pt`) -> trả tên món, độ tin cậy, dinh dưỡng và quán phục vụ.
- **Trạng thái**: **PARTIALLY IMPLEMENTED** — **IMPLEMENTED** trên Backend, AI và Customer FE (`ai-nutri/page.tsx`, `ImageSearchModal.tsx`), nhưng trên **Mobile** (`ai-nutri.tsx`) chỉ mới là **UI ONLY** (dữ liệu mẫu cứng).

### BP-07: Trò chuyện với Trợ lý Ẩm thực (AI Copilot)
- **Actor**: Customer, Owner, Admin
- **Xử lý**: `POST /api/v1/restaurants/chat` -> AI `POST /copilot/message` -> phân loại 5 ý định, trích xuất slot (giá, quận, món) -> trả `reply`, `action_card`, `results`.
- **Trạng thái**: **IMPLEMENTED** (trên cả Customer FE `GastroBotWidget`, Admin FE `AiCopilot`, Mobile `ai-assistant.tsx`).

---

## Nhóm 3: Tương tác Người dùng & Lộ trình Food Tour

### BP-08: Đánh giá Quán ăn & Phân tích Cảm xúc AI
- **Actor**: Customer (đã đăng nhập)
- **Xử lý**: `POST /api/v1/reviews` -> AI `/analyze-sentiment` -> lưu `reviews` (chặn trùng `uniq_user_restaurant_review`) -> tính lại `diemTrungBinh` quán -> ghi `user_interactions` -> củng cố `taste_dna_profiles` (EMA).
- **Trạng thái**: **IMPLEMENTED**.

### BP-09: Lập & Quản lý Lộ trình Food Tour (OR-Tools TSPTW)
- **Actor**: Customer (đã đăng nhập)
- **Xử lý**: `POST /api/v1/itineraries/generate` -> `planning-service` lấy ứng viên & Taste DNA từ Core ACL -> gọi AI `POST /routes/optimize` (TSPTW hoặc Greedy fallback) -> lưu `itineraries`. Hỗ trợ thêm/xóa/sắp xếp điểm dừng, tính lại tuyến, đánh dấu `completed` (gửi feedback về Core ACL).
- **Trạng thái**: **IMPLEMENTED** *(Customer FE hỗ trợ tạo, xem, xác nhận; Mobile hỗ trợ đầy đủ cả thêm/xóa/đổi thứ tự/tính lại)*.

### BP-10: Đặt bàn Nhà hàng & Thông báo Hệ thống
- **Trạng thái**: **UI ONLY / NOT IMPLEMENTED** — Có modal đặt bàn trên Customer FE (`BookingModal.tsx`), màn hình đặt bàn trên Mobile (`restaurant/booking/[id].tsx`), màn hình thông báo tĩnh trên Mobile (`notifications.tsx`), nhưng **không có API Backend**.

---

## Nhóm 4: Quản trị & Đối tác (Admin / Owner)

### BP-11: Quản trị Nhà hàng, Thực đơn, Kiểm duyệt Đánh giá, Người dùng & Liên hệ
- **Actor**: `owner` (chỉ quán & thực đơn của mình), `admin` (toàn quyền)
- **API & DB**: `/restaurants`, `/restaurants/:id/menu`, `/reviews/*`, `/users/*`, `/itineraries/all`, `/contacts/*`.
- **Trạng thái**: **IMPLEMENTED** trên Backend và Admin FE *(Riêng trang `/settings` và một số thẻ trên `/ai-insights` của Admin FE là `UI ONLY`; Quản lý Đơn hàng và Danh mục độc lập là `NOT IMPLEMENTED`)*.
