# 01. Backend Audit (`01-backend-audit.md`)

- **Repository**: `maanxx/KLTN-123-GastroWise-BE`
- **Audited `origin/main` Commit SHA**: `aa91acbb4368e398d9f1cb801f8e070b424c8091` (`aa91acb`)

---

## 1. Kiến trúc & Công nghệ Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái |
|---|---|---|
| **NestJS 11 Monorepo** | `nest-cli.json` (`monorepo: true`, `root: "apps/core-service"`), `package.json` (`@nestjs/core ^11.0.1`, `mongoose ^8.19.2`, `typescript ^5.7.3`) | Implemented and verified |
| **Core Service (`:3001`)** | `apps/core-service/src/main.ts` (`bootstrap`), `apps/core-service/src/app.module.ts` (`AppModule`) | Implemented and verified |
| **Planning Service (`:3003`)** | `apps/planning-service/src/main.ts` (`bootstrap`), `apps/planning-service/src/app.module.ts` (`AppModule`) | Implemented and verified |
| **Nginx API Gateway (`:8080`)** | `nginx/nginx.conf`, `nginx/15-generate-cors-map.sh` (định tuyến `/api/v1/itineraries*` -> `:3003`, `/api/v1/*` & `/uploads/` -> `:3001`, rate limiting, CORS fail-closed) | Implemented and verified |
| **Shared Library (`@shared/*`)** | `libs/shared/src/{database,guards,health,ingestion,migrations,utils,contracts,enums}` | Implemented and verified |
| **Legacy Monolith (`src/`)** | `src/main.ts`, `src/app.module.ts` (không nằm trong `nest-cli.json` và `docker-compose.yml`) | **Not used in runtime** (tồn dư mã nguồn cũ) |

---

## 2. Xác thực & Phân quyền (`Auth` & `Security`)

| Cơ chế | Bằng chứng (File & Symbol) | Trạng thái |
|---|---|---|
| **JWT Access (1d) & Refresh (7d)** | `apps/core-service/src/auth/jwt.strategy.ts` (`JwtStrategy`, `issuer: 'gastrowise-auth'`, `audience: 'gastrowise-api'`), `auth.service.ts` (`login`, `refresh`, SHA-256 + bcrypt hash lưu ở `User.hashedRefreshToken`) | Implemented and verified |
| **Google OAuth 2.0** | `apps/core-service/src/auth/google.strategy.ts` (`GoogleStrategy`), `auth.controller.ts` (`googleAuth`, `googleAuthRedirect`) | Implemented but not verified (cần credentials Google OAuth thật để test end-to-end) |
| **Email OTP Reset Password** | `apps/core-service/src/auth/auth.service.ts` (`forgotPassword`, `resetPassword`, `nodemailer`, `timingSafeEqual`, TTL 15 phút) | Implemented and verified (có fallback Ethereal nếu thiếu SMTP) |
| **2FA Google Authenticator (TOTP)** | `apps/core-service/src/auth/auth.service.ts` (`generate2FA`, `enable2FA`, `resetPasswordWith2FA` dùng `otplib` + `qrcode`) | Implemented and verified |
| **RBAC (`user`, `owner`, `admin`)** | `apps/core-service/src/auth/roles.guard.ts` (`RolesGuard`), `apps/planning-service/src/auth/roles.guard.ts` | Implemented and verified |
| **Internal Service Auth** | `libs/shared/src/guards/internal-auth.guard.ts` (`InternalAuthGuard`, kiểm tra `X-Internal-Service-Key` bằng `timingSafeEqual`) | Implemented and verified |

---

## 3. Các Module & Endpoints Thực tế

### A. `core-service` (56 endpoints)
1. **Health** (`apps/core-service/src/health/health.controller.ts`): `GET /health`, `GET /health/ready` — *Implemented and verified*.
2. **Auth** (`apps/core-service/src/auth/auth.controller.ts`): 14 endpoints (`/auth/google`, `/auth/google/callback`, `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/profile` GET/PATCH, `/auth/avatar` POST, `/auth/forgot-password`, `/auth/reset-password`, `/auth/2fa/generate`, `/auth/2fa/enable`, `/auth/2fa/reset-password`) — *Implemented and verified* (trừ OAuth callback phụ thuộc môi trường ngoài).
3. **Users** (`apps/core-service/src/users/users.controller.ts`): 5 endpoints CRUD (`POST/GET /users`, `GET/PATCH/DELETE /users/:id` kèm cascade cleanup) — *Implemented and verified*.
4. **Restaurants, Dishes & Recommendations** (`restaurants.controller.ts`, `dishes.controller.ts`, `recommendations.controller.ts`): 21 endpoints (`/restaurants` CRUD, `/search-by-image`, `/nearby`, `/weather-recommend`, `/recommended`, `/recommender/sync-cf`, `/data-quality/validate`, `/chat`, `/menu/*`, `/:id/dishes`, `/dishes`, `/dishes/:id`, `/recommendations/food`) — *Implemented and verified*.
5. **Reviews** (`apps/core-service/src/reviews/reviews.controller.ts`): 8 endpoints (`POST /reviews`, `GET /reviews`, `/stats`, `/all`, `/restaurant/:id`, `PATCH/DELETE /reviews/:id`, `POST /migrate-sentiment`) — *Implemented and verified*.
6. **Favorites** (`favorites.controller.ts`): 3 endpoints (`GET /favorites/top`, `GET /favorites`, `POST /favorites/toggle`) — *Implemented and verified*.
7. **Contacts** (`contacts.controller.ts`): 4 endpoints (`POST/GET /contacts`, `PATCH/DELETE /contacts/:id`) — *Implemented and verified* (tích hợp Gemini `gemini-1.5-flash`, `nodemailer`, Google Sheet webhook).
8. **Interactions** (`interactions.controller.ts`): 5 endpoints (`POST /interactions`, `/batch`, `GET /me`, `/popular`, `/matrix`) — *Implemented and verified*.
9. **Taste DNA** (`taste-dna.controller.ts`): 4 endpoints (`GET/PATCH /taste-dna/me`, `POST /quiz`, `GET /vector/:userId`) — *Implemented and verified*.
10. **Internal ACL** (`apps/core-service/src/internal/*`): 5 endpoints (`/internal/restaurants/candidates`, `/internal/restaurants/:id`, `/internal/taste-dna/:userId`, `/internal/taste-dna/:userId/feedback`, `/internal/interactions/event`) — *Implemented and verified*.

### B. `planning-service` (12 endpoints)
1. **Health** (`apps/planning-service/src/health/health.controller.ts`): `GET /health`, `GET /health/ready` — *Implemented and verified*.
2. **Itineraries** (`apps/planning-service/src/itineraries/itineraries.controller.ts`): 10 endpoints (`POST /itineraries/generate`, `GET /itineraries`, `GET /itineraries/all`, `GET/PATCH/DELETE /itineraries/:id`, `PATCH /:id/reorder`, `POST /:id/stops`, `DELETE /:id/stops/:stopId`, `POST /:id/recalculate`) — *Implemented and verified*.
   - Sử dụng `CoreApiClient` (`apps/planning-service/src/acl/core-api.client.ts`) và `AiApiClient` (`apps/planning-service/src/acl/ai-api.client.ts`, timeout 3.5s -> fallback `solveGreedyHeuristic`).

### C. Tính năng Không Tồn tại trên Backend
- **Đặt bàn (`/reservations`)**: *Not implemented*.
- **Thông báo (`/notifications`)**: *Not implemented* (chỉ có schema `Notification` dùng cho cascade delete khi xóa user).
- **Đơn hàng (`/orders`) & Danh mục (`/categories`)**: *Not implemented*.

---

## 4. Thay đổi Mới nhất trên `origin/main` (`aa91acb`)
Commit `aa91acb` (Merge PR #36, `14cdcd5`) cập nhật pipeline thu thập & nạp dữ liệu có kiểm soát:
- `crawl-data.js`, `crawl_shopeefood.py`: Chuẩn hóa script crawl.
- `docs/data-ingestion/FOODY_INGESTION_GUIDE.md`: Tài liệu hướng dẫn ingestion.
- `libs/shared/src/ingestion/ingestion.pipeline.spec.ts`: Bổ sung unit test cho ingestion pipeline.
