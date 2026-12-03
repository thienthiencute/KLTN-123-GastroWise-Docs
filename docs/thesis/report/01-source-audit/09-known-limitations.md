# 09. Known Limitations & Technical Risks (`09-known-limitations.md`)

---

## 1. Tính năng Chỉ có UI / Chưa Nối Backend (`Mock/demo` hoặc `Not implemented`)
1. **Đặt bàn (Reservations)**: `FE/src/components/features/restaurant/BookingModal.tsx` và `Mobile/src/app/restaurant/booking/[id].tsx` chỉ có giao diện; Backend không có module/endpoint `/reservations`.
2. **Thông báo (Notifications)**: `FE/src/lib/api/notification.api.ts` tắt gọi API; `Mobile/src/app/notifications.tsx` dùng danh sách tĩnh `INITIAL_NOTIFICATIONS`.
3. **AI Nutri Camera trên Mobile**: `Mobile/src/app/ai-nutri.tsx` dùng 3 món mẫu tĩnh (`SAMPLE_DISHES`), chưa tích hợp camera/thư viện ảnh (`expo-camera`/`expo-image-picker`) như Web Customer FE.
4. **Admin FE Mock Elements**:
   - `activityChartData` trên Dashboard (`Admin-FE/src/app/page.tsx:25-33`).
   - `handleGenerateAiInfo` (`/restaurants`) và `handleSimulateScan` (`/menu`) dùng `setTimeout`.
   - `revenueGrowth` và thẻ Smart Promo/Weather trên `/ai-insights`.
   - Toàn bộ trang `/settings` (`Admin-FE/src/app/settings/page.tsx`).
5. **Quản lý Đơn hàng & Danh mục độc lập**: Không tồn tại trong hệ thống.

## 2. Chênh lệch Tích hợp & Kỹ thuật
1. **Refresh Token (`POST /api/v1/auth/refresh`)**: Đã có ở Backend (`BE/apps/core-service/src/auth/auth.controller.ts:89`), nhưng cả 3 client đều chưa cài interceptor tự động refresh (đăng xuất ngay khi gặp `401`).
2. **Legacy Monolith (`BE/src/`)**: Vẫn tồn tại song song trong repo Backend dù hệ thống thực tế chạy `apps/core-service` và `apps/planning-service`.
3. **OR-Tools trong `AI/requirements.txt`**: `ortools` không có trong `requirements.txt` (`AI/app/core/route_optimizer.py:143-146` import lười và fallback sang thuật toán Greedy nếu thiếu thư viện).
4. **Mobile Permissions & GPS**: `Mobile/app.json` chưa khai báo quyền `CAMERA`/`LOCATION`/`NOTIFICATIONS`; tọa độ GPS trên Mobile đang hardcode (`10.7769, 106.7009` / `10.8354, 106.666`), nút lọc `Giá tốt` trong `explore.tsx` chưa lọc theo giá.
5. **Build Flags trên Frontend**: `FE/next.config.mjs` bật `eslint.ignoreDuringBuilds: true` và `typescript.ignoreBuildErrors: true`; `Admin-FE/next.config.ts` bật `eslint.ignoreDuringBuilds: true` (dù CI có bước chạy `lint` và `type-check` riêng).
6. **Line Endings trên Windows (CRLF vs LF)**: `BE/nginx/15-generate-cors-map.sh` nếu bị Git trên Windows checkout thành `CRLF` sẽ gây lỗi exit `127` cho container `gastrowise-nginx-gateway` (đã ghi nhận khi dựng Docker trên Windows).

## 3. Thiếu hụt Số liệu Thực nghiệm Production (`Not verified`)
- Chưa có số liệu benchmark trên dữ liệu thật cho YOLOv11m (`best.pt`), ViSoBERT (`5CD-AI/Vietnamese-Sentiment-visobert`), NLU Copilot và OR-Tools TSPTW. Chỉ có kết quả benchmark tổng hợp (`gastrowise_synthetic_benchmark_v1`) cho Hybrid Recommender.
