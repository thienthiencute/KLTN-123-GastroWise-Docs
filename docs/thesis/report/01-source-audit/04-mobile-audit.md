# 04. Mobile Application Audit (`04-mobile-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-Mobile`
- **Audited `origin/main` Commit SHA**: `b1a7b17f8268dd3bac76882860401a8f25c73fdb` (`b1a7b17`)
- **CI Run References**:
  - `Mobile Quality CI` (`b1a7b17`) — `completed` / `success` ([Run #46477083276](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/actions/runs/46477083276))
  - `End-to-End Integration Tests` (`b1a7b17`) — `completed` / `success` ([Run #46477083602](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/actions/runs/46477083602))

---

## 1. Công nghệ & Cấu hình Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **Expo 58 + React Native 0.88.1 + Expo Router** | `package.json` (`expo ^58.0.0`, `react-native 0.88.1`, `expo-router ~58.0.33`) | **Source Verified**, **Test Passed** (CI export iOS/Android & `expo-doctor`) | CI run `46477083276` xác nhận `type-check`, `npm test`, Metro export iOS/Android, `expo-doctor` |
| **API Client, SecureStore & Auth** | `src/lib/api/client.ts`, `src/lib/storage/authStorage.ts` (`expo-secure-store`), `src/store/authStore.ts` | **Source Verified**, **Test Passed** (contract unit test) | Chưa có test UI trên thiết bị/Simulator tự động |
| **Analytics Tracker** | `src/lib/analytics/tracker.ts` (`POST /interactions/batch`) | **Source Verified** | Chưa kiểm chứng runtime trên thiết bị thật |

---

## 2. Kiểm toán Màn hình & Tính năng Đặc thù

| Màn hình / Tính năng | File Minh chứng | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **Auth (`login`, `register`, `forgot-password`)** | `src/app/(auth)/{login,register,forgot-password}.tsx` | **Source Verified**, **Integration Verified** (Gateway E2E CI) | `e2e-integration.yml` kiểm tra luồng HTTP qua Gateway |
| **Trang chủ (`/(tabs)/index`)** | `src/app/(tabs)/index.tsx` | **Source Verified** | Tọa độ GPS hardcode (`10.7769, 106.7009`) |
| **Khám phá (`/(tabs)/explore`)** | `src/app/(tabs)/explore.tsx` | **Partially Implemented** | Gọi `GET /restaurants/nearby` và `/restaurants`; nút lọc `Giá tốt` chưa có logic lọc |
| **Lộ trình AI (`itineraries`, `ai-planner`, `itinerary/[id]`)** | `src/app/(tabs)/itineraries.tsx`, `src/app/ai-planner.tsx`, `src/app/itinerary/[id].tsx` | **Source Verified** | Chưa có test UI tự động cho thao tác reorder/add/remove |
| **Chi tiết Quán & Đánh giá** | `src/app/restaurant/[id].tsx`, `src/app/restaurant/review/[id].tsx` | **Partially Implemented** | API thật; nút share quán và đính kèm ảnh đánh giá chưa gắn `onPress` |
| **AI Assistant, Taste DNA, 2FA Setup** | `src/app/ai-assistant.tsx`, `src/app/profile/{taste-dna,two-factor}.tsx` | **Source Verified** | — |
| **Yêu thích & Sửa Hồ sơ** | `src/app/favorites.tsx`, `src/app/profile/edit.tsx` | **Partially Implemented** | API thật; folder yêu thích là local-only; nút camera avatar chưa gắn handler |
| **AI Nutri Camera (`ai-nutri.tsx`)** | `src/app/ai-nutri.tsx` | **Mock/Demo** | Không cài `expo-camera`/`expo-image-picker`; dùng 3 món `SAMPLE_DISHES` |
| **Đặt bàn (`restaurant/booking/[id].tsx`)** | `src/app/restaurant/booking/[id].tsx` | **Mock/Demo** | Chỉ hiện Alert "Tính năng đang phát triển" |
| **Thông báo (`notifications.tsx`)** | `src/app/notifications.tsx` | **Mock/Demo** | Dùng `INITIAL_NOTIFICATIONS` tĩnh; chưa cài `expo-notifications` |
| **Quyền Thiết bị & Native Maps/GPS** | `app.json` | **Not Implemented** | Không khai báo `CAMERA`/`LOCATION`/`NOTIFICATIONS` trong `app.json`; mở Google Maps ngoài qua `Linking.openURL` |
