# 01. Backend Audit (`01-backend-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-BE`
- **Audited `origin/main` Commit SHA**: `aa91acbb4368e398d9f1cb801f8e070b424c8091` (`aa91acb`)
- **CI Run Reference**: `Backend CI` trên `main` (`aa91acb`) — `completed` / `success` ([Run #47038802510](https://github.com/maanxx/KLTN-123-GastroWise-BE/actions/runs/47038802510))

---

## 1. Kiến trúc & Cấu trúc Thực tế

| Hạng mục | Bằng chứng Mã nguồn (File & Symbol) | Trạng thái | Phương pháp & Giới hạn |
|---|---|---|---|
| **NestJS 11 Monorepo** | `nest-cli.json` (`monorepo: true`), `package.json` (`@nestjs/core ^11.0.1`, `mongoose ^8.19.2`) | **Source Verified**, **Test Passed** (build CI) | Đọc code + CI run `47038802510` chạy `npm run build:all` |
| **Core Service (`:3001`)** | `apps/core-service/src/main.ts` (`bootstrap`), `apps/core-service/src/app.module.ts` (`AppModule`) | **Source Verified**, **Test Passed** (unit CI) | Unit test chạy qua `npm run test:microservices` |
| **Planning Service (`:3003`)** | `apps/planning-service/src/main.ts` (`bootstrap`), `apps/planning-service/src/app.module.ts` (`AppModule`) | **Source Verified**, **Test Passed** (unit CI) | Unit test chạy qua `npm run test:microservices` |
| **Nginx API Gateway (`:8080`)** | `nginx/nginx.conf`, `nginx/15-generate-cors-map.sh` | **Source Verified** | Không chạy E2E Docker trong `Backend CI`; cấu hình tĩnh đã kiểm tra |
| **Shared Library (`@shared/*`)** | `libs/shared/src/{database,guards,health,ingestion,migrations,utils,contracts,enums}` | **Source Verified**, **Test Passed** (unit CI) | `npm run build:shared` & `test:microservices` |
| **Legacy Monolith (`src/`)** | `src/main.ts`, `src/app.module.ts` | **Source Verified** *(Inactive)* | Không được build/chạy trong `nest-cli.json` hay `docker-compose.yml` |

---

## 2. Xác thực & Phân quyền

| Cơ chế | Bằng chứng Mã nguồn | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **JWT Access (1d) & Refresh (7d)** | `apps/core-service/src/auth/jwt.strategy.ts` (`JwtStrategy`), `auth.service.ts` (`login`, `refresh`) | **Source Verified** | Chưa có log E2E xác minh vòng đời refresh trên môi trường thật |
| **Google OAuth 2.0** | `apps/core-service/src/auth/google.strategy.ts` (`GoogleStrategy`), `auth.controller.ts` (`googleAuth`, `googleAuthRedirect`) | **Source Verified** | Chưa kiểm chứng runtime với Google OAuth credentials thật |
| **Email OTP Reset Password** | `apps/core-service/src/auth/auth.service.ts` (`forgotPassword`, `resetPassword`, `nodemailer`, `timingSafeEqual`) | **Source Verified** | Phụ thuộc cấu hình SMTP ngoài (có fallback Ethereal) |
| **2FA Google Authenticator (TOTP)** | `apps/core-service/src/auth/auth.service.ts` (`generate2FA`, `enable2FA`, `resetPasswordWith2FA`, `otplib`, `qrcode`) | **Source Verified** | Chưa có bằng chứng test E2E |
| **RBAC (`user`, `owner`, `admin`)** | `apps/core-service/src/auth/roles.guard.ts` (`RolesGuard`), `apps/planning-service/src/auth/roles.guard.ts` | **Source Verified** | Kiểm tra qua unit/code audit |
| **Internal Service Auth** | `libs/shared/src/guards/internal-auth.guard.ts` (`InternalAuthGuard`, `timingSafeEqual`) | **Source Verified** | Bảo vệ `/api/v1/internal/*` |

---

## 3. Kiểm toán Các Module & Endpoints

### A. `core-service` (56 endpoints — **Source Verified**)
1. **Health** (`apps/core-service/src/health/health.controller.ts`): `GET /health`, `GET /health/ready`.
2. **Auth** (`apps/core-service/src/auth/auth.controller.ts`): 14 endpoints (`/auth/google`, `/auth/google/callback`, `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/profile` GET/PATCH, `/auth/avatar`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/2fa/generate`, `/auth/2fa/enable`, `/auth/2fa/reset-password`).
3. **Users** (`apps/core-service/src/users/users.controller.ts`): 5 endpoints CRUD (`POST/GET /users`, `GET/PATCH/DELETE /users/:id`).
4. **Restaurants, Dishes & Recommendations** (`restaurants.controller.ts`, `dishes.controller.ts`, `recommendations.controller.ts`): 21 endpoints (`/restaurants` CRUD, `/search-by-image`, `/nearby`, `/weather-recommend`, `/recommended`, `/recommender/sync-cf`, `/data-quality/validate`, `/chat`, `/menu/*`, `/:id/dishes`, `/dishes`, `/dishes/:id`, `/recommendations/food`).
5. **Reviews** (`apps/core-service/src/reviews/reviews.controller.ts`): 8 endpoints (`POST/GET /reviews`, `/stats`, `/all`, `/restaurant/:id`, `PATCH/DELETE /reviews/:id`, `POST /migrate-sentiment`).
6. **Favorites** (`favorites.controller.ts`): 3 endpoints (`GET /favorites/top`, `GET /favorites`, `POST /favorites/toggle`).
7. **Contacts** (`contacts.controller.ts`): 4 endpoints (`POST/GET /contacts`, `PATCH/DELETE /contacts/:id`).
8. **Interactions** (`interactions.controller.ts`): 5 endpoints (`POST /interactions`, `/batch`, `GET /me`, `/popular`, `/matrix`).
9. **Taste DNA** (`taste-dna.controller.ts`): 4 endpoints (`GET/PATCH /taste-dna/me`, `POST /quiz`, `GET /vector/:userId`).
10. **Internal ACL** (`apps/core-service/src/internal/*`): 5 endpoints (`/internal/restaurants/candidates`, `/internal/restaurants/:id`, `/internal/taste-dna/:userId`, `/internal/taste-dna/:userId/feedback`, `/internal/interactions/event`).

### B. `planning-service` (12 endpoints — **Source Verified**)
1. **Health** (`apps/planning-service/src/health/health.controller.ts`): `GET /health`, `GET /health/ready`.
2. **Itineraries** (`apps/planning-service/src/itineraries/itineraries.controller.ts`): 10 endpoints (`POST /itineraries/generate`, `GET /itineraries`, `/all`, `GET/PATCH/DELETE /itineraries/:id`, `PATCH /:id/reorder`, `POST /:id/stops`, `DELETE /:id/stops/:stopId`, `POST /:id/recalculate`).

### C. Tính năng Không Tồn tại (`Not Implemented`)
- Đặt bàn (`/reservations`), Thông báo (`/notifications`), Đơn hàng (`/orders`), Danh mục độc lập (`/categories`).

### D. Thay đổi Mới trên `origin/main` (`aa91acb`)
- PR #36 (`14cdcd5`): Cập nhật `crawl-data.js`, `crawl_shopeefood.py`, thêm `docs/data-ingestion/FOODY_INGESTION_GUIDE.md` và `libs/shared/src/ingestion/ingestion.pipeline.spec.ts` (**Source Verified**, **Test Passed** trong `Backend CI` run `47038802510`).
