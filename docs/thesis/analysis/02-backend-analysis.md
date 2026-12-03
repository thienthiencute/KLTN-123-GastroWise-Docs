# 02. Phân tích Backend (`02-backend-analysis.md`)

> Nguồn phân tích: `e:\KLTN-123-GASTROWISE\KLTN-123-GastroWise-BE` (NestJS Monorepo).

---

## A. Kiến trúc Backend

1. **Kiểu kiến trúc**: Microservices Monorepo (`nest-cli.json`) gồm 2 service độc lập phía sau Nginx API Gateway (`nginx/nginx.conf`):
   - `core-service` (Port `3001`): Quản lý định danh, người dùng, nhà hàng, thực đơn, đánh giá, yêu thích, liên hệ, tương tác, Taste DNA, và các endpoint nội bộ (`/internal/*`).
   - `planning-service` (Port `3003`): Tạo và quản lý lộ trình (`itineraries`), giao tiếp với `core-service` qua lớp ACL (`CoreApiClient`) và với `ai-service` qua `AiApiClient`.
   - `libs/shared` (`@shared/*`): Dùng chung contracts, database URI resolver, `InternalAuthGuard`, `CorrelationIdMiddleware`, CORS utility, ingestion và migration engine.
   - Thư mục `src/` là monolith cũ, **không** tham gia build/runtime microservices.
2. **Validation, Middleware, Error Handling & Logging**:
   - Prefix toàn cục: `app.setGlobalPrefix('api/v1', { exclude: ['health', 'health/ready'] })` trong `apps/core-service/src/main.ts` (L24) và `apps/planning-service/src/main.ts` (L33).
   - `ValidationPipe({ whitelist: true, transform: true })` trên cả 2 service.
   - `CorrelationIdMiddleware` (`libs/shared/src/utils/correlation-id.middleware.ts:6-14`): Gắn/truyền `X-Correlation-Id` trên mọi request/response.
   - Không có custom `ExceptionFilter`; sử dụng các HTTP Exception chuẩn của NestJS.
   - Logging qua NestJS `Logger` (có log JSON có cấu trúc tại `AuthService`, `CoreApiClient`, `AiApiClient`, migration CLI).
   - Phục vụ file tĩnh `uploads/` tại `/uploads/` (`apps/core-service/src/main.ts:27-29`).

---

## B. Nginx API Gateway (`nginx/nginx.conf`)

- Lắng nghe cổng `8080`, `client_max_body_size 10M`.
- Định tuyến:
  - `GET /health` -> trả JSON trực tiếp từ Nginx (`{"status":"UP","gateway":"nginx-api-gateway",...}`).
  - `/api/v1/itineraries*` -> `http://planning-service:3003` (`limit_req zone=api_limit burst=20`).
  - `/api/v1/auth*` -> `http://core-service:3001` (`limit_req zone=auth_limit burst=10`).
  - `/api/v1/*` -> `http://core-service:3001` (`limit_req zone=api_limit burst=30`).
  - `/uploads/` -> `http://core-service:3001` (cache 200 1 ngày).
  - Rewrite tương thích ngược cho path thiếu `/api/v1` (L167–173).
- CORS fail-closed qua `nginx/15-generate-cors-map.sh` đọc từ `CORS_ALLOWED_ORIGINS`, `ALLOWED_ORIGINS`, `FRONTEND_URL`.

---

## C. Authentication & Authorization

- **JWT (`JwtStrategy`)**: `apps/core-service/src/auth/jwt.strategy.ts` & `apps/planning-service/src/auth/jwt.strategy.ts`. Kiểm tra chữ ký `JWT_SECRET`, `issuer: 'gastrowise-auth'`, `audience: 'gastrowise-api'`. Access Token hết hạn sau `1d`, Refresh Token sau `7d`.
- **Refresh Token**: Lưu hash `bcrypt(SHA-256(refreshToken))` trong `User.hashedRefreshToken`; `POST /api/v1/auth/refresh` xoay vòng cả 2 token.
- **Mật khẩu**: Hash tự động bằng `bcrypt` (salt 10) trong `UserSchema.pre('save')`.
- **Google OAuth 2.0**: `GoogleStrategy` (`apps/core-service/src/auth/google.strategy.ts`), redirect về `${FRONTEND_URL}/auth/callback?accessToken=...&refreshToken=...`.
- **Quên mật khẩu & 2FA**: Email OTP 6 chữ số (CSPRNG `randomInt`, TTL 15 phút, so sánh `timingSafeEqual`) gửi qua `nodemailer`; Google Authenticator 2FA dùng `otplib` + `qrcode`.
- **RBAC & Guards**:
  - `JwtAuthGuard` (`AuthGuard('jwt')`).
  - `RolesGuard` kiểm tra `@Roles(...)` với các giá trị `'user'`, `'owner'`, `'admin'`.
  - `InternalAuthGuard` (`libs/shared/src/guards/internal-auth.guard.ts`) kiểm tra `X-Internal-Service-Key` bằng `timingSafeEqual`.

---

## D. Danh sách API Đã Xác minh (Theo Module Nghiệp vụ)

### 1. Health (`core-service` & `planning-service`, không qua `/api/v1`)
- `GET /health` (`HealthController.check`): Trả `{ status: 'UP', service, timestamp, uptime }` (Public).
- `GET /health/ready` (`HealthController.ready`): Kiểm tra kết nối MongoDB (`200 READY` hoặc `503 NOT_READY`) (Public).

### 2. Auth (`apps/core-service/src/auth/auth.controller.ts`)
| Method | Endpoint (`/api/v1/...`) | Handler (Line) | Auth / Role | Input | Output / DB |
|---|---|---|---|---|---|
| `GET` | `/auth/google` | `googleAuth` (L50) | Google OAuth | — | Redirect Google |
| `GET` | `/auth/google/callback` | `googleAuthRedirect` (L54) | Google OAuth | OAuth callback | Redirect FE + tokens (`users`) |
| `POST` | `/auth/register` | `register` (L69) | Public | `RegisterDto` (`email`, `password`, `username`) | `{ token, accessToken, refreshToken, user }` (`users`) |
| `POST` | `/auth/login` | `login` (L75) | Public | `LoginDto` (`email`, `password`) | `{ token, accessToken, refreshToken, user }` (`users`) |
| `POST` | `/auth/logout` | `logout` (L82) | `JwtAuthGuard` | JWT | `User` (`hashedRefreshToken: null`) (`users`) |
| `POST` | `/auth/refresh` | `refresh` (L89) | Public | `{ userId, refreshToken }` | `{ accessToken, refreshToken }` (`users`) |
| `GET` | `/auth/profile` | `getProfile` (L95) | `JwtAuthGuard` | JWT | Sanitized `User` + `id`, `fullName` (`users`) |
| `PATCH` | `/auth/profile` | `updateProfile` (L102) | `JwtAuthGuard` | `UpdateUserDto` | Sanitized `User` (`users`) |
| `POST` | `/auth/avatar` | `uploadAvatar` (L137) | `JwtAuthGuard` | Multipart `file` | `{ picture: ".../uploads/avatars/..." }` |
| `POST` | `/auth/forgot-password` | `forgotPassword` (L151) | Public | `{ email }` | `{ message }` (`users`) |
| `POST` | `/auth/reset-password` | `resetPassword` (L160) | Public | `{ email, otp, newPassword }` | `{ message }` (`users`) |
| `POST` | `/auth/2fa/generate` | `generate2FA` (L177) | `JwtAuthGuard` | JWT | `{ secret, qrCodeUrl }` (`users`) |
| `POST` | `/auth/2fa/enable` | `enable2FA` (L184) | `JwtAuthGuard` | `{ code }` | `{ message }` (`users`) |
| `POST` | `/auth/2fa/reset-password` | `resetPasswordWith2FA` (L190) | Public | `{ email, totpCode, newPassword }` | `{ message }` (`users`) |

### 3. Users (`apps/core-service/src/users/users.controller.ts`)
| Method | Endpoint (`/api/v1/...`) | Handler (Line) | Auth / Role | Input | Output / DB |
|---|---|---|---|---|---|
| `POST` | `/users` | `create` (L33) | `admin` | `CreateUserDto` | `User` (`users`) |
| `GET` | `/users` | `findAll` (L43) | `admin` | Query `page, limit, search, role, status` | `{ data, total, page, limit, totalPages }` (`users`) |
| `GET` | `/users/:id` | `findOne` (L53) | `JwtAuthGuard` (admin/self) | Param `id` | `SafeUserResponseDto` (`users`) |
| `PATCH` | `/users/:id` | `update` (L76) | `JwtAuthGuard` (admin/self) | `UpdateUserDto` (non-admin bị lọc `role`/`status`) | `SafeUserResponseDto` (`users`) |
| `DELETE` | `/users/:id` | `remove` (L105) | `admin` | Param `id` | Xóa User + cascade (`users`, `taste_dna_profiles`, `favoritecollections`, `notifications`, `chat_sessions`, `reviews`, `restaurants`) |

### 4. Restaurants, Dishes & Recommendations
(`apps/core-service/src/restaurants/restaurants.controller.ts`, `dishes.controller.ts`, `recommendations.controller.ts`)
- `POST /api/v1/restaurants` (`create`, L91, `admin`/`owner`) -> `restaurants`
- `POST /api/v1/restaurants/search-by-image` (`searchByImage`, L101, Public, multipart `file`) -> gọi AI `/predict-food` -> `{ predicted_food, confidence, restaurants }`
- `GET /api/v1/restaurants/nearby` (`findNearby`, L110, Public, `lat, lon/lng, radiusKm, limit, tags, search`) -> Geo query `2dsphere` trên `restaurants`
- `GET /api/v1/restaurants` (`findAll`, L137, Public, `QueryRestaurantsDto`) -> `{ data, total, page, limit, totalPages }` (có thể gọi AI `/recommend` khi tìm kiếm ngữ nghĩa)
- `GET /api/v1/restaurants/menu/all` (`getAllMenuItems`, L193, Public, legacy deprecated) -> `menu_items`
- `GET /api/v1/restaurants/:id/menu` (`getMenu`, L207, Public, legacy deprecated) -> `menu_items`
- `GET /api/v1/restaurants/:id/dishes` (`getRestaurantDishes`, L221, Public, `QueryDishesDto`) -> `{ data, meta, total, page, limit, totalPages }` (`menu_items`)
- `POST /api/v1/restaurants/:id/menu` (`createMenuItem`, L234, `admin`/`owner` sở hữu) -> `menu_items`
- `PATCH /api/v1/restaurants/menu/:menuId` (`updateMenuItem`, L252, `admin`/`owner` sở hữu) -> `menu_items`
- `DELETE /api/v1/restaurants/menu/:menuId` (`deleteMenuItem`, L270, `admin`/`owner` sở hữu) -> `menu_items`
- `GET /api/v1/restaurants/weather-recommend` (`getWeatherRecommendation`, L278, Public, `lat, lon`) -> gọi AI `/weather-recommend`
- `GET /api/v1/restaurants/recommended` (`getPersonalizedRecommendations`, L291, Public + optional JWT) -> lấy `taste_dna_profiles` + gọi AI `/recommend/hybrid`
- `POST /api/v1/restaurants/recommender/sync-cf` (`syncInteractionsToAi`, L318, `admin`) -> đồng bộ `user_interactions` sang AI `/cf/train`
- `POST /api/v1/restaurants/data-quality/validate` (`validateDataQuality`, L329, `admin`) -> dry-run kiểm tra chất lượng dữ liệu nhập
- `GET /api/v1/restaurants/:id` (`findOne`, L334, Public, ObjectId hoặc slug) -> `restaurants`
- `PATCH /api/v1/restaurants/:id` (`update`, L344, `admin`/`owner` sở hữu) -> `restaurants`
- `DELETE /api/v1/restaurants/:id` (`remove`, L362, `admin`) -> xóa `restaurants` + cascade `menu_items`, `reviews`, `users.savedRestaurants`, `favoritecollections`
- `POST /api/v1/restaurants/chat` (`chat`, L367, Public + optional JWT) -> gọi AI `/copilot/message`
- `GET /api/v1/dishes` (`DishesController.findAll`, L14, Public) & `GET /api/v1/dishes/:id` (`DishesController.findOne`, L23, Public) -> `menu_items`, `restaurants`
- `GET /api/v1/recommendations/food` (`RecommendationsController.getFoodRecommendations`, L14, Public) -> gọi AI `/recommend` kết hợp `restaurants`, `menu_items`

### 5. Reviews (`apps/core-service/src/reviews/reviews.controller.ts`)
- `POST /api/v1/reviews` (`create`, L31, `JwtAuthGuard`): gọi AI `/analyze-sentiment`, lưu `reviews`, cập nhật điểm `restaurants`, ghi `user_interactions`, củng cố `taste_dna_profiles` (EMA).
- `GET /api/v1/reviews` (`findAll`, L43, Public), `GET /api/v1/reviews/stats` (`getStats`, L55, Public), `GET /api/v1/reviews/all` (`getAll`, L60, Public), `GET /api/v1/reviews/restaurant/:id` (`getByRestaurantId`, L65, Public).
- `PATCH /api/v1/reviews/:id` (`update`, L102, `JwtAuthGuard` owner/admin), `DELETE /api/v1/reviews/:id` (`delete`, L74, `JwtAuthGuard` owner/admin).
- `POST /api/v1/reviews/migrate-sentiment` (`migrateOldData`, L135, `admin`).

### 6. Favorites, Contacts, Interactions & Taste DNA
- **Favorites** (`favorites.controller.ts`): `GET /api/v1/favorites/top` (Public), `GET /api/v1/favorites` (`JwtAuthGuard`), `POST /api/v1/favorites/toggle` (`JwtAuthGuard`).
- **Contacts** (`contacts.controller.ts`): `POST /api/v1/contacts` (Public — dùng Gemini phân loại + gửi mail xác nhận + webhook Google Sheet), `GET /api/v1/contacts` (`admin`), `PATCH /api/v1/contacts/:id` (`admin`), `DELETE /api/v1/contacts/:id` (`admin`).
- **Interactions** (`interactions.controller.ts`): `POST /api/v1/interactions` (Public), `POST /api/v1/interactions/batch` (Public, 1–100 events), `GET /api/v1/interactions/me` (`JwtAuthGuard`), `GET /api/v1/interactions/popular` (Public), `GET /api/v1/interactions/matrix` (`admin`).
- **Taste DNA** (`taste-dna.controller.ts`): `GET /api/v1/taste-dna/me` (`JwtAuthGuard`), `PATCH /api/v1/taste-dna/me` (`JwtAuthGuard`), `POST /api/v1/taste-dna/quiz` (`JwtAuthGuard`), `GET /api/v1/taste-dna/vector/:userId` (Public).

### 7. Internal ACL (`apps/core-service/src/internal/*` — `InternalAuthGuard`)
- `GET /api/v1/internal/restaurants/candidates`, `GET /api/v1/internal/restaurants/:id`
- `GET /api/v1/internal/taste-dna/:userId`, `POST /api/v1/internal/taste-dna/:userId/feedback`
- `POST /api/v1/internal/interactions/event`

### 8. Itineraries (`apps/planning-service/src/itineraries/itineraries.controller.ts` — `JwtAuthGuard`)
- `POST /api/v1/itineraries/generate` (`generateItinerary`, L28): Lấy ứng viên & Taste DNA từ Core ACL -> gọi AI `/routes/optimize` (có fallback `solveGreedyHeuristic`) -> lưu `itineraries`.
- `GET /api/v1/itineraries` (`getItineraries`, L41): Lộ trình của user.
- `GET /api/v1/itineraries/all` (`getAllItineraries`, L53, `admin`): Toàn bộ lộ trình.
- `GET /api/v1/itineraries/:id` (`getItineraryById`, L59, owner/admin).
- `PATCH /api/v1/itineraries/:id/reorder` (`reorderStops`, L71), `POST /api/v1/itineraries/:id/stops` (`addStop`, L92), `DELETE /api/v1/itineraries/:id/stops/:stopId` (`removeStop`, L108), `POST /api/v1/itineraries/:id/recalculate` (`recalculateItinerary`, L124).
- `PATCH /api/v1/itineraries/:id` (`updateStatus`, L146 — nếu `'completed'` sẽ gửi feedback + interaction sang Core ACL), `DELETE /api/v1/itineraries/:id` (`remove`, L167).

---

## E. Tích hợp Hệ thống Bên ngoài (Có bằng chứng Source Code)
1. **AI Service (`AI_SERVICE_URL`)**: Gọi qua `X-Internal-AI-Key` tới 7 endpoint (`/predict-food`, `/weather-recommend`, `/recommend/hybrid`, `/cf/train`, `/recommend`, `/copilot/message`, `/analyze-sentiment`, `/routes/optimize` — thực tế là 8 endpoint).
2. **Email Service (`nodemailer`)**: Gửi OTP reset password (`auth.service.ts:413-483`) và email xác nhận liên hệ (`contacts.service.ts:118-178`).
3. **Google OAuth 2.0**: `passport-google-oauth20` (`google.strategy.ts`).
4. **Google Gemini AI (`@google/generative-ai`)**: Phân loại tin nhắn liên hệ với model `gemini-1.5-flash` (`contacts.service.ts:41-55`).
5. **Google Apps Script Webhook**: Đồng bộ liên hệ ra Google Sheet qua `GOOGLE_SHEET_WEBHOOK_URL` (`contacts.service.ts:76-109`).
6. **Không gọi trực tiếp**: Không có thanh toán (Payment Gateway), Cloud Storage (Cloudinary/S3 — avatar lưu ổ đĩa cục bộ `uploads/`), Push Notification hay Open-Meteo trực tiếp từ NestJS.
