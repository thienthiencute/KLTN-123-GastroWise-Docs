# 02. Customer Frontend Audit (`02-customer-fe-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-FE`
- **Audited `origin/main` Commit SHA**: `a106c332924ae60f73c0d8d31e8d90f9c3e94e7d` (`a106c33`)

---

## 1. Công nghệ & Cấu hình Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái |
|---|---|---|
| **Next.js 14 App Router + React 18** | `package.json` (`next: "14.2.35"`, `react: "^18.3.1"`, `typescript: "^5.5.3"`) | Implemented and verified |
| **Build Config** | `next.config.mjs` (`eslint.ignoreDuringBuilds: true`, `typescript.ignoreBuildErrors: true`, security headers `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) | Implemented and verified (lưu ý cờ bỏ qua lỗi build) |
| **State & Fetching** | TanStack Query `^5.51.0`, Zustand `^4.5.4` (`useAuthStore`, `useCartStore`, `useFavoritesStore`, `useLangStore`, `usePreferenceStore`) | Implemented and verified |
| **API Clients** | 3 Axios instances (`src/lib/api/axiosClient.ts`, `axios.ts`, `client.ts`) + SSR `fetch` (`src/lib/api/config.ts`: `getSsrGatewayBaseUrl`) | Implemented and verified |
| **Auth & Session Guard** | `src/lib/utils/storage.ts`, `src/providers/SessionGuardProvider.tsx` (`BroadcastChannel('gastrowise_auth_channel')`). Không có `middleware.ts`. | Implemented and verified |

---

## 2. Kiểm toán Màn hình & Tích hợp Thực tế

| Tuyến đường / Thành phần | File Minh chứng | Trạng thái | Chi tiết Kiểm chứng |
|---|---|---|---|
| **Trang chủ (`/`) & Khám phá (`/explore`)** | `src/app/page.tsx`, `src/app/(main)/explore/page.tsx`, `AllRestaurantsSSR.tsx`, `FeaturedRestaurantsSSR.tsx`, `PersonalizedRecommendationsSSR.tsx`, `AiWeatherRecommendationCard.tsx` | **Implemented and verified** | SSR gọi `GET /restaurants`; CSR gọi `GET /restaurants/weather-recommend` |
| **Đăng nhập / Đăng ký / Quên MK / OAuth** | `src/app/(auth)/{login,register,forgot-password}/page.tsx`, `src/app/auth/callback/page.tsx` | **Implemented and verified** | Gọi `POST /auth/login`, `/register`, `/forgot-password`, `/reset-password`, `/2fa/reset-password`, `GET /auth/google`, `GET /auth/profile` |
| **Chi tiết Quán (`/restaurant/[id]`)** | `src/app/(main)/restaurant/[id]/page.tsx`, `RestaurantMap.tsx`, `ReviewModal.tsx` | **Implemented and verified** | Gọi `GET /restaurants/:id`, `/dishes`, `GET /reviews/restaurant/:id`, `POST /reviews`, `POST /favorites/toggle` |
| **Đặt bàn (`BookingModal.tsx`)** | `src/components/features/restaurant/BookingModal.tsx` | **Mock/demo (UI Only)** | Không có API `/reservations` ở Backend |
| **Lập Lộ trình (`/ai-planner`, `/preferences`, `/itinerary`, `/itinerary/[id]`)** | `src/app/(main)/{ai-planner,preferences,itinerary}/page.tsx`, `itinerary/[id]/page.tsx` | **Implemented and verified** | Gọi `POST /itineraries/generate`, `GET /itineraries`, `GET /itineraries/:id`, `PATCH /itineraries/:id` |
| **AI Nutri Camera (`/ai-nutri` & `ImageSearchModal`)** | `src/app/(main)/ai-nutri/page.tsx`, `src/components/layout/ImageSearchModal.tsx` | **Partially implemented** | Gọi thật `POST /restaurants/search-by-image` để nhận diện món & tìm quán, nhưng bảng macro dinh dưỡng (`getMockNutrition`) là heuristic local |
| **AI Chatbot (`GastroBotWidget.tsx`)** | `src/components/layout/GastroBotWidget.tsx` | **Implemented and verified** | Gọi `POST /restaurants/chat` |
| **Hồ sơ & Taste DNA (`/profile`)** | `src/app/(main)/profile/page.tsx`, `AiTasteDnaCard.tsx` | **Implemented and verified** | Gọi `GET/PATCH /auth/profile`, `POST /auth/avatar`, `POST /auth/logout` |
| **Yêu thích (`/favorites`)** | `src/app/(main)/favorites/page.tsx` | **Implemented and verified** | Gọi `GET /favorites`, `POST /favorites/toggle` (fallback `useFavoritesStore` khi chưa đăng nhập) |
| **Liên hệ (`/contact`)** | `src/app/(main)/contact/page.tsx` | **Implemented and verified** | Gọi `POST /contacts` |
| **Thông báo (`notification.api.ts`)** | `src/lib/api/notification.api.ts`, `src/hooks/queries/useNotification.ts` | **Not implemented** | Chủ động tắt (`enabled: false`) vì Backend chưa có `/notifications` |
| **Refresh Token tự động** | `src/lib/api/{axiosClient,axios,client}.ts`, `endpoints.ts` | **Not implemented** | Khai báo `API_ENDPOINTS.auth.refresh` nhưng chưa có interceptor refresh (gặp `401` là logout) |
| **Lịch sử & Thống kê (`/history`, `/statistics`)** | `src/lib/constants/routes.ts` | **Not implemented** | Chỉ khai báo constant, không có page file |
