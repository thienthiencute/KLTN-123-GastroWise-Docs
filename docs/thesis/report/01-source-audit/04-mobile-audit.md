# 04. Mobile Application Audit (`04-mobile-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-Mobile`
- **Audited `origin/main` Commit SHA**: `b1a7b17f8268dd3bac76882860401a8f25c73fdb` (`b1a7b17`)

---

## 1. Công nghệ & Cấu hình Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái |
|---|---|---|
| **Expo 58 + React Native 0.88.1 + Expo Router** | `package.json` (`expo ^58.0.0`, `react-native 0.88.1`, `expo-router ~58.0.33`, `typescript ~6.0.3`) | Implemented and verified |
| **API Client & Auth Store** | `src/lib/api/client.ts` (`apiClient`, timeout động `15s/20s/30s`, `401` tự động logout), `src/store/authStore.ts` (`useAuthStore`), `src/lib/storage/authStorage.ts` (`expo-secure-store`) | Implemented and verified |
| **Analytics Event Batching** | `src/lib/analytics/tracker.ts` (`AnalyticsTracker`, flush mỗi 8s hoặc 10 events lên `POST /interactions/batch`) | Implemented but not verified |

---

## 2. Kiểm toán Màn hình & Tính năng Đặc thù

| Màn hình / Tính năng | File Minh chứng | Trạng thái | Chi tiết Thực tế |
|---|---|---|---|
| **Auth (`login`, `register`, `forgot-password`)** | `src/app/(auth)/{login,register,forgot-password}.tsx` | **Implemented and verified** | Gọi `POST /auth/login`, `/register`, `/forgot-password`, `/reset-password`, `/2fa/reset-password` |
| **Trang chủ (`/(tabs)/index`)** | `src/app/(tabs)/index.tsx` | **Implemented and verified** | Gọi `/restaurants/weather-recommend`, `/restaurants/recommended`, `/restaurants` (GPS hardcode `10.7769, 106.7009`) |
| **Khám phá (`/(tabs)/explore`)** | `src/app/(tabs)/explore.tsx` | **Partially implemented** | Gọi `GET /restaurants/nearby` và `/restaurants`; nút lọc `Giá tốt` chưa có logic lọc riêng |
| **Lộ trình AI (`/(tabs)/itineraries`, `ai-planner`, `itinerary/[id]`)** | `src/app/(tabs)/itineraries.tsx`, `src/app/ai-planner.tsx`, `src/app/itinerary/[id].tsx` | **Implemented and verified** | Đầy đủ tạo, xem, đổi thứ tự (`reorder`), thêm/xóa điểm dừng, tính lại (`recalculate`), đổi trạng thái, xóa, chia sẻ QR & `Share.share` |
| **Chi tiết Quán & Đánh giá** | `src/app/restaurant/[id].tsx`, `src/app/restaurant/review/[id].tsx` | **Partially implemented** | Xem quán, thực đơn, đánh giá, gửi đánh giá (`POST /reviews`) thật; nút share quán và nút đính kèm ảnh đánh giá chưa gắn `onPress` |
| **AI Assistant (`ai-assistant.tsx`)** | `src/app/ai-assistant.tsx` | **Implemented and verified** | Gọi `POST /restaurants/chat` với action cards |
| **Taste DNA & 2FA Setup** | `src/app/profile/taste-dna.tsx`, `src/app/profile/two-factor.tsx` | **Implemented and verified** | Biểu đồ radar SVG 6 chiều (`GET/PATCH /taste-dna/me`); bật 2FA QR (`POST /auth/2fa/generate`, `/enable`) |
| **Yêu thích & Sửa Hồ sơ** | `src/app/favorites.tsx`, `src/app/profile/edit.tsx` | **Partially implemented** | API `GET /favorites`, `POST /favorites/toggle`, `PATCH /auth/profile` thật; folder yêu thích là local-only; nút camera avatar chưa gắn handler |
| **AI Nutri Camera (`ai-nutri.tsx`)** | `src/app/ai-nutri.tsx` | **Mock/demo (UI Only)** | Không cài `expo-camera`/`expo-image-picker`; xoay vòng 3 món `SAMPLE_DISHES` với `setTimeout` 1s |
| **Đặt bàn (`restaurant/booking/[id].tsx`)** | `src/app/restaurant/booking/[id].tsx` | **Mock/demo (UI Only)** | Hiển thị Alert "Tính năng đang phát triển" vì chưa có `/reservations` |
| **Thông báo (`notifications.tsx`)** | `src/app/notifications.tsx` | **Mock/demo (UI Only)** | Dùng `INITIAL_NOTIFICATIONS` tĩnh; chưa cài `expo-notifications` |
| **Quyền Thiết bị & Native Maps/GPS** | `app.json` | **Not implemented** | Không khai báo `CAMERA`/`LOCATION`/`NOTIFICATIONS` trong `app.json`; chỉ mở Google Maps ngoài qua `Linking.openURL` |
