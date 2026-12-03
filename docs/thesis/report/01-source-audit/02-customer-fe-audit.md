# 02. Customer Frontend Audit (`02-customer-fe-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-FE`
- **Audited `origin/main` Commit SHA**: `a106c332924ae60f73c0d8d31e8d90f9c3e94e7d` (`a106c33`)
- **CI Run Reference**: `Web User CI` trên `main` (`a106c33`) — `completed` / `success` ([Run #46385878027](https://github.com/maanxx/KLTN-123-GastroWise-FE/actions/runs/46385878027))

---

## 1. Công nghệ & Cấu hình Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **Next.js 14 App Router + React 18** | `package.json` (`next 14.2.35`, `react ^18.3.1`, `typescript ^5.5.3`) | **Source Verified**, **Test Passed** (CI build/lint/type-check) | CI run `46385878027` chạy `npm run lint`, `type-check`, `npm test`, `npm run build` |
| **Build Config** | `next.config.mjs` (`eslint.ignoreDuringBuilds: true`, `typescript.ignoreBuildErrors: true`) | **Source Verified** | Rủi ro nếu build trực tiếp ngoài CI mà không chạy `type-check` |
| **State & Fetching** | TanStack Query `^5.51.0`, Zustand `^4.5.4` (`src/stores/*.ts`) | **Source Verified** | — |
| **API Clients** | `src/lib/api/{axiosClient,axios,client}.ts`, `config.ts` (`getSsrGatewayBaseUrl`) | **Source Verified**, **Test Passed** (contract unit test) | `npm test` chỉ kiểm tra gateway config, ObjectId, HH:MM & storage unit tests |
| **Multi-Tab Session Guard** | `src/providers/SessionGuardProvider.tsx` (`BroadcastChannel`), `src/lib/utils/storage.ts` | **Source Verified** | Không có Next.js `middleware.ts` (bảo vệ route ở client) |

---

## 2. Kiểm toán Màn hình & Tích hợp

| Tuyến đường / Thành phần | File Minh chứng | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **Trang chủ (`/`) & Khám phá (`/explore`)** | `src/app/page.tsx`, `src/app/(main)/explore/page.tsx`, `AllRestaurantsSSR.tsx`, `AiWeatherRecommendationCard.tsx` | **Source Verified** | Chưa có E2E browser test trong repo |
| **Auth (`/login`, `/register`, `/forgot-password`, `/auth/callback`)** | `src/app/(auth)/{login,register,forgot-password}/page.tsx`, `src/app/auth/callback/page.tsx` | **Source Verified** | Google OAuth phụ thuộc cấu hình Backend |
| **Chi tiết Quán (`/restaurant/[id]`)** | `src/app/(main)/restaurant/[id]/page.tsx`, `RestaurantMap.tsx`, `ReviewModal.tsx` | **Source Verified** | Chưa có E2E browser test |
| **Đặt bàn (`BookingModal.tsx`)** | `src/components/features/restaurant/BookingModal.tsx` | **Mock/Demo** | Chỉ có modal UI; không có API `/reservations` |
| **Lập Lộ trình (`/ai-planner`, `/preferences`, `/itinerary`, `/itinerary/[id]`)** | `src/app/(main)/{ai-planner,preferences,itinerary}/page.tsx`, `itinerary/[id]/page.tsx` | **Source Verified** | Chưa có E2E browser test |
| **AI Nutri Camera (`/ai-nutri` & `ImageSearchModal`)** | `src/app/(main)/ai-nutri/page.tsx`, `src/components/layout/ImageSearchModal.tsx` | **Partially Implemented** | Gọi thật `POST /restaurants/search-by-image`, nhưng macro dinh dưỡng (`getMockNutrition`) là heuristic local |
| **AI Chatbot (`GastroBotWidget.tsx`)** | `src/components/layout/GastroBotWidget.tsx` | **Source Verified** | Chưa có E2E browser test |
| **Hồ sơ, Yêu thích, Liên hệ** | `src/app/(main)/{profile,favorites,contact}/page.tsx` | **Source Verified** | — |
| **Thông báo (`notification.api.ts`)** | `src/lib/api/notification.api.ts`, `src/hooks/queries/useNotification.ts` | **Not Implemented** | Chủ động tắt (`enabled: false`) vì Backend chưa có `/notifications` |
| **Refresh Token tự động** | `src/lib/api/{axiosClient,axios,client}.ts`, `endpoints.ts` | **Not Implemented** | Khai báo endpoint nhưng chưa có interceptor tự refresh (gặp `401` là logout) |
| **Lịch sử & Thống kê (`/history`, `/statistics`)** | `src/lib/constants/routes.ts` | **Not Implemented** | Chỉ khai báo hằng số, không có page |
