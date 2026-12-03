# 06. Cross-Repository Integration Audit (`06-cross-repository-integration.md`)

> Tài liệu phân tách rõ 6 lớp kiểm chứng cho từng cặp tích hợp: **(1) Source-level API contract**, **(2) Client invocation**, **(3) Backend controller**, **(4) Auth config**, **(5) Integration test evidence**, và **(6) Runtime verification**.

---

## 1. Bảng Kiểm toán Tích hợp Liên Hệ thống

| Cặp Tích hợp | Contract & Invocation (`Source Verified`) | Backend Controller & Auth (`Source Verified`) | Integration Test Evidence | Runtime / Production Verification |
|---|---|---|---|---|
| **Customer FE ↔ Backend** (`a106c33` ↔ `df19ca7`) | `FE/src/lib/api/{axiosClient,axios,client}.ts`, `endpoints.ts` gọi `/api/v1/*` | `BE/nginx/nginx.conf` -> `core-service` (`3001`) / `planning-service` (`3003`), `Bearer JWT` | **Test Passed** (chỉ unit contract phía FE trong `Web User CI` run `46385878027`; không có E2E browser test nối BE thật) | **Not Verified** |
| **Admin FE ↔ Backend** (`db35ef5` ↔ `df19ca7`) | `Admin-FE/src/shared/lib/axios.ts` gọi `/api/v1/*` | `RolesGuard` (`admin`, `owner`) + `JwtAuthGuard` trên `BE` | **Test Passed** (chỉ unit RBAC/401 phía Admin FE trong `Web Admin CI` run `46384462151`; không có E2E nối BE thật) | **Not Verified** |
| **Mobile ↔ Backend** (`b1a7b17` ↔ `df19ca7`) | `Mobile/src/lib/api/client.ts` gọi `/api/v1/*` | `BE/nginx/nginx.conf` + `JwtAuthGuard` | **Integration Verified** (CI `e2e-integration.yml` run `46477083602` trên `b1a7b17` chạy HTTP E2E qua Gateway) | **Production Verified: Not Verified** |
| **Core Service ↔ Planning Service** (`df19ca7`) | `BE/apps/planning-service/src/acl/core-api.client.ts` gọi `/api/v1/internal/*` | `BE/apps/core-service/src/internal/*` + `InternalAuthGuard` (`X-Internal-Service-Key`) | **Test Defined** (`Backend CI` run `47049361619` chạy unit test & E2E safety test độc lập Docker, không chạy full cross-service E2E) | **Not Verified** |
| **Backend (Core & Planning) ↔ AI Service** (`df19ca7` ↔ `3f56549`) | `BE/apps/core-service/src/restaurants/restaurants.service.ts`, `reviews.service.ts`, `BE/apps/planning-service/src/acl/ai-api.client.ts` | `AI/app/api/v1/*.py` + `verify_internal_ai_key` (`X-Internal-AI-Key`) | **Test Passed** (contract test phía AI trong `AI Service CI` run `46852266470`; chưa có live BE↔AI E2E CI run) | **Not Verified** |
| **Database Ownership (BE & AI ↔ MongoDB)** | `BE/docker/mongo/01-init-users.js`, `BE/libs/shared/src/database/mongo-uri.util.ts`, `AI/app/db/mongo.py` | SCRAM Auth (`CORE_DB_USER` rw, `PLANNING_DB_USER` rw, `AI_DB_USER` read-only) | **Integration Verified** (một phần: `AI Service CI` `ai-startup-smoke` run `46852266470` nối `mongo:7.0` thật) | **Production Atlas: Not Verified** |

---

## 2. Kiểm toán Luồng Nghiệp vụ Chính (End-to-End Workflows)

1. **Food Recommendation Workflow (Discovery + Hybrid + Weather)**:
   - *Source Verified*: Customer FE (`PersonalizedRecommendationsSSR`, `AiWeatherRecommendationCard`) & Mobile (`(tabs)/index.tsx`) -> `GET /api/v1/restaurants/recommended` & `/weather-recommend` -> Core Service -> AI `/recommend/hybrid` & `/weather-recommend`.
   - *Limitation*: Chưa có E2E test tự động chạy xuyên suốt Client → BE → AI → MongoDB cho luồng Hybrid.
2. **Restaurant Discovery & Itinerary Optimization Workflow**:
   - *Source Verified*: Customer FE (`/ai-planner`, `/preferences`) & Mobile (`ai-planner.tsx`, `itinerary/[id].tsx`) -> `POST /api/v1/itineraries/generate` -> `planning-service` -> `CoreApiClient` (`/internal/restaurants/candidates`, `/internal/taste-dna/:userId`) -> `AiApiClient` (`/routes/optimize`, fallback Greedy) -> MongoDB `itineraries`.
   - *Limitation*: `planning-service ↔ ai-service` E2E đầy đủ chưa chạy tự động trong `Backend CI`.

---

## 3. Các Điểm Thiếu / Chưa Nối / Mock Giữa Các Hệ thống

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| **Đặt bàn (`/reservations`)** | **Not Implemented** (BE) / **Mock/Demo** (FE & Mobile UI) | `FE/BookingModal.tsx`, `Mobile/restaurant/booking/[id].tsx` |
| **Thông báo (`/notifications`)** | **Not Implemented** (BE API) / **Mock/Demo** (Mobile UI) | `FE/notification.api.ts` (tắt), `Mobile/notifications.tsx` (tĩnh) |
| **Refresh Token tự động** | **Backend Only (`Source Verified`)** / **Not Implemented** (3 Clients) | `BE` có `POST /auth/refresh`; FE, Admin FE, Mobile logout khi gặp `401` |
| **AI Nutri Camera trên Mobile** | **Mock/Demo** (Mobile) vs **Source Verified** (Web FE + BE + AI) | `Mobile/ai-nutri.tsx` dùng 3 món mẫu cứng |
| **Admin AI Helpers & `/settings`** | **Mock/Demo** | `Admin-FE/restaurants/page.tsx`, `menu/page.tsx`, `ai-insights/page.tsx`, `settings/page.tsx` |
