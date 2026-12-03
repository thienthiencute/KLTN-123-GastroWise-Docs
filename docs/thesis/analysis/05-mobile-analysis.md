# 05. Phân tích Mobile Application (`05-mobile-analysis.md`)

> Nguồn phân tích: `e:\KLTN-123-GASTROWISE\KLTN-123-GastroWise-Mobile`.

---

## A. Công nghệ & Cấu hình

- **Framework & Ngôn ngữ**: Expo `^58.0.0`, React Native `0.88.1`, React `19.3.0`, Expo Router `~58.0.33` (`src/app/`), TypeScript `~6.0.3` (`strict: true`).
- **UI & Đồ họa**: `lucide-react-native` `^1.47.0`, `react-native-svg` `15.16.0` (vẽ biểu đồ radar lục giác 6 chiều Taste DNA), `react-native-safe-area-context`, `react-native-screens`, `expo-status-bar`.
- **State & Lưu trữ**: Zustand `^5.0.15` (`useAuthStore` trong `src/store/authStore.ts`), `expo-secure-store` `~58.0.3` (lưu `ACCESS_TOKEN`, `USER_INFO`, `gastrowise_guest_session_id` trên iOS/Android; fallback `localStorage` trên Web).
- **API Client**: `apiClient` (`src/lib/api/client.ts`) dùng Axios `^1.20.0` trỏ tới `EXPO_PUBLIC_API_URL` (`http://127.0.0.1:8080/api/v1` hoặc `10.0.2.2:8080/api/v1` cho Android Emulator). Timeout động: `30000ms` cho AI chat/itinerary, `20000ms` cho recommendations, `15000ms` mặc định. Interceptor `401` tự động xóa phiên và kích hoạt chuyển hướng `/(auth)/login` trong `_layout.tsx`.
- **Analytics Tracker**: `AnalyticsTracker` (`src/lib/analytics/tracker.ts`) gom nhóm sự kiện và flush mỗi 8 giây hoặc đủ 10 sự kiện lên `POST /interactions/batch` (chỉ gửi khi có `ACCESS_TOKEN`).

---

## B. Danh sách Màn hình & Luồng Điều hướng (`src/app/`)

### Layouts & Redirects
- `src/app/_layout.tsx`: Root Stack, gọi `checkAuth()` khi khởi động, điều hướng về `/(auth)/login` nếu `authRedirectReason === 'expired'`.
- `src/app/index.tsx`: Redirect ngay sang `/(tabs)`.
- `src/app/(auth)/_layout.tsx`: Stack cho `login`, `register`, `forgot-password`.
- `src/app/(tabs)/_layout.tsx`: Bottom Tabs gồm 4 tab: `index` (Trang Chủ), `explore` (Khám Phá), `itineraries` (Lộ Trình AI), `profile` (Cá Nhân).
- `src/app/(tabs)/bookings.tsx`: Redirect sang `/(tabs)/itineraries`.

### Các Màn hình Chức năng (19 màn hình)
| Nhóm | File | Mục đích & Tính năng | API sử dụng |
|---|---|---|---|
| **Auth** | `(auth)/login.tsx` | Đăng nhập email/mật khẩu | `POST /auth/login` |
| **Auth** | `(auth)/register.tsx` | Đăng ký (tên, SĐT, email, mật khẩu; tự sinh `username`) | `POST /auth/register` |
| **Auth** | `(auth)/forgot-password.tsx` | Quên mật khẩu (2 tab: Email OTP hoặc Google 2FA TOTP) | `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/2fa/reset-password` |
| **Tabs** | `(tabs)/index.tsx` | Trang chủ: Banner thời tiết, CTA Lập lộ trình AI, Danh mục, Taste DNA carousel, Quán nổi bật | `GET /restaurants/weather-recommend`, `GET /restaurants/recommended`, `GET /restaurants` |
| **Tabs** | `(tabs)/explore.tsx` | Tìm kiếm & lọc quán (`Tất cả`, `Gần bạn 1-3km`, `Đánh giá cao`, `Giá tốt` — lưu ý `Giá tốt` chưa có logic lọc riêng) | `GET /restaurants/nearby`, `GET /restaurants` |
| **Tabs** | `(tabs)/itineraries.tsx` | Danh sách lộ trình AI đã tạo | `GET /itineraries` |
| **Tabs** | `(tabs)/profile.tsx` | Tổng quan tài khoản (hoặc nhắc đăng nhập), menu tới Edit, Taste DNA, Favorites, AI Nutri, 2FA, AI Assistant, Đăng xuất | `POST /auth/logout` |
| **AI** | `ai-assistant.tsx` | Trợ lý AI Copilot NLU hiển thị action card (`nutrition_card`, `planner_action`, `navigate_action`, `quick_prompts`) và thẻ quán ăn | `POST /restaurants/chat` |
| **AI** | `ai-nutri.tsx` | **Giả lập** quét dinh dưỡng món ăn (xoay vòng 3 món `SAMPLE_DISHES` với `setTimeout` 1000ms) | Không gọi API |
| **AI** | `ai-planner.tsx` | Form tạo lộ trình AI (prompt, số điểm 2–5, phương tiện, ngân sách, khung giờ) | `POST /itineraries/generate` |
| **User** | `favorites.tsx` | Danh sách quán yêu thích, tạo folder lưu trữ local, modal chỉnh sở thích | `GET /favorites`, `POST /favorites/toggle`, `PATCH /auth/profile` |
| **User** | `notifications.tsx` | Hộp thư thông báo **tĩnh local** (`INITIAL_NOTIFICATIONS`) | Không gọi API |
| **Itinerary** | `itinerary/[id].tsx` | Timeline lộ trình: đổi thứ tự điểm dừng, thêm/xóa điểm, tính lại lộ trình, đổi trạng thái, xóa, chia sẻ QR (`api.qrserver.com`) + `Share.share`, nhắc nhở (Alert local) | `GET/PATCH/DELETE /itineraries/:id`, `PATCH /itineraries/:id/reorder`, `POST/DELETE /itineraries/:id/stops*`, `POST /itineraries/:id/recalculate`, `GET /restaurants` |
| **Profile** | `profile/edit.tsx` | Cập nhật `firstName`, `phone` (nút camera avatar chưa gắn `onPress`) | `PATCH /auth/profile` |
| **Profile** | `profile/taste-dna.tsx` | Biểu đồ radar lục giác SVG 6 chiều, chỉnh vị giác, món yêu thích, kiêng khem | `GET /taste-dna/me`, `PATCH /taste-dna/me` |
| **Profile** | `profile/two-factor.tsx` | Tạo mã QR & secret 2FA, xác thực mã 6 số để bật 2FA | `POST /auth/2fa/generate`, `POST /auth/2fa/enable` |
| **Restaurant** | `restaurant/[id].tsx` | Chi tiết quán, tóm tắt đánh giá AI, thực đơn (`MAIN`/`SIDE`/`DRINK`), đánh giá, gọi điện/chỉ đường ngoài | `GET /restaurants/:id`, `GET /restaurants/:id/dishes`, `GET /reviews/restaurant/:id` |
| **Restaurant** | `restaurant/booking/[id].tsx` | Form đặt bàn **chưa nối Backend** (bấm xác nhận hiện Alert đang phát triển) | Không gọi API |
| **Restaurant** | `restaurant/review/[id].tsx` | Viết đánh giá 1–5 sao, nhận nhãn cảm xúc AI trả về (nút đính kèm ảnh chưa gắn `onPress`) | `POST /reviews` |

---

## C. Tính năng Đặc thù Mobile (Đối chiếu Bằng chứng)

- **Đã triển khai thực tế**:
  - `expo-secure-store` (`app.json:25`, `src/lib/storage/authStorage.ts`): Lưu token bảo mật trên thiết bị thật.
  - `Linking.openURL` (`restaurant/[id].tsx:74-83`, `itinerary/[id].tsx:226-230`): Mở Google Maps chỉ đường và gọi điện thoại `tel:`.
  - `Share.share` (`itinerary/[id].tsx:232-240`): Chia sẻ lộ trình qua OS Share Sheet.
  - Deep link scheme `gastrowise://` (`app.json:7`, `expo-linking`).
  - Vẽ SVG Radar Chart (`react-native-svg` trong `profile/taste-dna.tsx`).
- **Chưa triển khai Native (chỉ có UI hoặc hardcode)**:
  - **Không có quyền thiết bị nào trong `app.json`** (`CAMERA`, `LOCATION`, `NOTIFICATIONS` đều chưa khai báo).
  - **Camera / Chọn ảnh**: Không cài `expo-camera` hay `expo-image-picker` (`ai-nutri.tsx` dùng dữ liệu giả, nút ảnh ở `edit.tsx` và `review/[id].tsx` chưa có handler).
  - **GPS / Vị trí**: Không cài `expo-location`; tọa độ được hardcode (`10.7769, 106.7009` tại TP.HCM hoặc `10.8354, 106.666`).
  - **Push Notifications**: Không cài `expo-notifications`; màn hình `notifications.tsx` dùng danh sách tĩnh.
  - **Bản đồ nhúng**: Không cài `react-native-maps`; chỉ mở Google Maps bên ngoài.
