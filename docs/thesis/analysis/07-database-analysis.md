# 07. Phân tích Cơ sở Dữ liệu (`07-database-analysis.md`)

> Nguồn phân tích: `KLTN-123-GastroWise-BE` (`apps/core-service`, `apps/planning-service`, `docker/mongo`, `scripts/migrations`, `scripts/ingestion`) và `KLTN-123-GastroWise-AI/app/db/mongo.py`.

---

## 1. Hệ quản trị Cơ sở Dữ liệu & Kiến trúc Phân tách

- **DBMS**: **MongoDB 7.0** (NoSQL Document Database, xác thực SCRAM `--auth` trong `docker-compose.yml`).
- **Phân tách Database theo Microservice**:
  - `gastro_core` (hoặc `gastro_core_test` trong Docker): thuộc quyền quản lý (`readWrite`) của `core-service` (`CORE_DB_USER`). `ai-service` được cấp quyền **chỉ đọc (`read`)** trên database này (`AI_DB_USER`, `docker/mongo/01-init-users.js`).
  - `gastro_planning` (hoặc `gastro_planning_test` trong Docker): thuộc quyền quản lý (`readWrite`) của `planning-service` (`PLANNING_DB_USER`).
- **Quy tắc liên kết chéo DB**: Không dùng khóa ngoại vật lý xuyên database; `itineraries` lưu `user_id` và `stops[].restaurant_id` dưới dạng chuỗi định danh (scalar string).

---

## 2. Danh sách Collections Đã Triển khai Thực tế (Mongoose Schemas)

### A. Database `gastro_core` (`apps/core-service`)

#### 1. Collection `users` (`apps/core-service/src/users/schemas/user.schema.ts`)
- **Chức năng**: Lưu tài khoản người dùng, xác thực, phân quyền, 2FA, OTP, danh sách quán yêu thích.
- **Khóa chính**: `_id` (`ObjectId`).
- **Các trường quan trọng**:
  - `username`: `String` (required, unique, trim)
  - `email`: `String` (required, unique, lowercase, trim)
  - `password`: `String` (required, tự động hash bcrypt salt 10 ở `pre('save')`)
  - `role`: `String` (enum `['user', 'admin', 'owner']`, default `'user'`)
  - `status`: `String` (enum `['active', 'banned']`, default `'active'`)
  - `preferences`: `[String]`, `savedRestaurants`: `[ObjectId]` (`ref: 'Restaurant'`)
  - `hashedRefreshToken`: `String | null`, `twoFactorSecret`: `String`, `isTwoFactorEnabled`: `Boolean` (`false`), `resetOtp`: `String | null`, `resetOtpExpiresAt`: `Date | null`
  - `firstName`, `lastName`, `phone`, `picture`, `company`, `designation`, `bio`
  - `createdAt`, `updatedAt` (`timestamps: true`)

#### 2. Collection `restaurants` (`apps/core-service/src/restaurants/schemas/restaurant.schema.ts`)
- **Chức năng**: Lưu thông tin nhà hàng/quán ăn, tọa độ địa lý GeoJSON, điểm đánh giá, trạng thái kiểm duyệt và metadata ingestion.
- **Khóa chính**: `_id` (`ObjectId`).
- **Các trường quan trọng**: `tenQuan`, `cityId` (`index`), `diemTrungBinh`, `rating`, `diaChi`, `gioMoCua`, `giaCa`, `tags` (`Mixed`), `lat`, `lon`, `location` (GeoJSON `Point`), `diemKhongGian`, `diemViTri`, `diemChatLuong`, `diemPhucVu`, `diemGiaCa`, `avatarUrl`, `urlGoc`, `ownerId` (`ObjectId`, `ref: 'User'`), `slug`, `description`, `contactPhone`, `reviewsCount` (`0`), `status` (`'open'|'closed'|'pending'`), `isVerified`, `isFeatured`, cùng các trường ingestion provenance (`externalSource`, `externalSourceId`, `ratingSource`, `ingestionBatchId`, `normalizedNameAddressKey`, v.v.).
- **Indexes**: `{ location: '2dsphere' }`, `{ status: 1, diemTrungBinh: -1 }`, `{ tenQuan: 'text', tags: 'text' }`, partial unique `{ externalSource: 1, externalSourceId: 1 }`, sparse `{ slug: 1 }`, `{ urlGoc: 1 }`, `{ normalizedNameAddressKey: 1 }`, `{ ingestionBatchId: 1 }`, và `{ tenQuan: 1, diaChi: 1 }`.

#### 3. Collection `menu_items` (`apps/core-service/src/restaurants/schemas/menu-item.schema.ts`)
- **Chức năng**: Lưu món ăn thuộc thực đơn của từng nhà hàng.
- **Khóa chính**: `_id` (`ObjectId`).
- **Khóa ngoại / Tham chiếu**: `restaurantId` (`ObjectId`, `ref: 'Restaurant'`, required).
- **Các trường quan trọng**: `name` (required), `description`, `price` (`Number`, required, `min: 0`), `image`, `isVegetarian` (`false`), `calories` (`min: 0`), `tags` (`[String]`), `isAvailable` (`true`), `isFeatured` (`false`), `externalSource`, `externalSourceId`, `ingestionBatchId`, `sourceMetadata`.
- **Indexes**: `{ restaurantId: 1, isAvailable: 1, price: 1 }`, `{ tags: 1 }`, `{ isFeatured: -1, createdAt: -1 }`, partial unique `uniq_dish_external_source_id_partial` trên `{ externalSource: 1, externalSourceId: 1 }`, sparse `{ ingestionBatchId: 1 }`.

#### 4. Collection `reviews` (`apps/core-service/src/reviews/schemas/review.schema.ts`)
- **Chức năng**: Lưu đánh giá của người dùng kèm nhãn/điểm cảm xúc AI và hashtags.
- **Khóa chính**: `_id` (`ObjectId`).
- **Tham chiếu**: `restaurantId` (`ObjectId`, `ref: 'Restaurant'`, required), `userId` (`ObjectId`, `ref: 'User'`, optional).
- **Các trường quan trọng**: `tenQuan`, `urlGoc` (`index`), `diemReview` (`1..5`), `noiDung`, `aiSentimentLabel`, `aiSentimentScore`, `hashtags` (`[String]`), `userName`, `images` (`[String]`), `likes` (`0`), `status` (`'active'|'hidden'|'pending'`), `isFeatured` (`false`), `pinnedAt`.
- **Indexes**: `{ restaurantId: 1, createdAt: -1 }`, `{ restaurantId: 1, status: 1, createdAt: -1 }`, partial unique `uniq_user_restaurant_review` trên `{ userId: 1, restaurantId: 1 }` (chặn 1 user đánh giá trùng 1 quán).

#### 5. Collection `taste_dna_profiles` (`apps/core-service/src/taste-dna/schemas/taste-dna.schema.ts`)
- **Chức năng**: Lưu hồ sơ vị giác 6 chiều của người dùng phục vụ gợi ý cá nhân hóa.
- **Khóa chính**: `_id` (`ObjectId`).
- **Tham chiếu**: `userId` (`ObjectId`, `ref: 'User'`, required, unique, indexed — quan hệ 1–1 với `users`).
- **Các trường quan trọng**: `spicy`, `sweet`, `sour`, `salty`, `umami`, `bitter` (`Number` `0.0..1.0`, default `0.5`), `favoriteCuisines` (`[String]`), `dietaryRestrictions` (`[String]`), `dislikedIngredients` (`[String]`), `budgetPreference` (`'budget'|'medium'|'fine_dining'`), `confidenceScore` (`0.3`), `interactionCount` (`0`).

#### 6. Collection `user_interactions` (`apps/core-service/src/interactions/schemas/interaction.schema.ts`)
- **Chức năng**: Nhật ký hành vi người dùng (dùng cho Collaborative Filtering & thống kê phổ biến).
- **Khóa chính**: `_id` (`ObjectId`).
- **Tham chiếu**: `userId` (`ObjectId`, `ref: 'User'`, indexed), `sessionId` (indexed), `targetId` (`String`, required, indexed).
- **Các trường**: `eventType` (enum `InteractionEventType`), `targetType` (enum `TargetType`), `durationMs` (`0`), `metadata` (`Mixed`).
- **Indexes**: `{ userId: 1, createdAt: -1 }`, `{ targetId: 1, eventType: 1 }`, `{ createdAt: -1 }`.

#### 7. Collection `contacts` (`apps/core-service/src/contacts/schemas/contact.schema.ts`)
- **Chức năng**: Lưu yêu cầu liên hệ/khiếu nại/hợp tác và trạng thái xử lý của Admin.
- **Các trường**: `name`, `phone`, `email`, `topic` (`FEEDBACK`, `MERCHANT`, `COMPLAINT`, `OTHER`), `message`, `aiClassification`, `status` (`'CHỜ XỬ LÝ'|'ĐANG XỬ LÝ'|'ĐÃ GIẢI QUYẾT'`), `resolvedBy`, `processingAt`, `resolvedAt`.

---

### B. Database `gastro_planning` (`apps/planning-service`)

#### 8. Collection `itineraries` (`apps/planning-service/src/itineraries/schemas/itinerary.schema.ts`)
- **Chức năng**: Lưu lộ trình Food Tour AI và danh sách điểm dừng nhúng (embedded subdocuments).
- **Khóa chính**: `_id` (`ObjectId`).
- **Tham chiếu chéo DB**: `user_id` (`String`, required, indexed), `stops[].restaurant_id` (`String`).
- **Các trường quan trọng**: `prompt`, `title`, `start_time`, `end_time`, `budget`, `start_location` (GeoJSON `Point`), `status` (`'generated'|'confirmed'|'completed'|'cancelled'`), `stops` (`[ItineraryStop]`: `stop_id`, `restaurant_id`, `order_index`, `restaurant_name`, `restaurant_lat`, `restaurant_lng`, `meal_type`, `arrival_time`, `departure_time`, `dining_duration_mins`, `transit_time_mins`, `distance_to_next_km`, `estimated_cost`, `tags`), `shareToken`, `co2SavedKg`, `total_distance_km`, `total_duration_mins`, `total_cost`, `remaining_budget`, `desired_stops`, `routing_mode` (`'motorbike'|'car'|'walking'`), `optimizedBy`, audit fields (`confirmedBy`, `cancelledBy`, `completedBy`).
- **Indexes**: `{ user_id: 1, created_at: -1 }`, `{ user_id: 1, createdAt: -1 }`.

---

## 3. Phân loại Các Schema Đặc biệt / Chưa dùng đầy đủ

| Tên Schema | Vị trí | Trạng thái Thực tế |
|---|---|---|
| `FavoriteCollection`, `Notification`, `ChatSession` | `apps/core-service/src/{favorites,users,restaurants}/schemas/` | **Cascade-Only**: Chỉ đăng ký trong `UsersModule` / `RestaurantsModule` để xóa dọn dữ liệu khi xóa User/Restaurant; **chưa có API CRUD** phục vụ trực tiếp. |
| `AuditLog` | `apps/core-service/src/users/schemas/audit-log.schema.ts` | **Model chỉ tồn tại trong code**: Không đăng ký trong bất kỳ `MongooseModule.forFeature()` nào. |
| `restaurants_raw_staging`, `ingestion_batches` | `libs/shared/src/ingestion/` | **Bảng hạ tầng Ingestion**: Dùng khi chạy CLI `npm run ingest:restaurants`. |
| `_migration_audit_v003`, `_archive_reviews_duplicates`, `_archive_orphan_refs` | `scripts/migrations/core/*.ts` | **Bảng lưu vết Migration**: Tạo ra khi chạy `v003_geojson_cleanup` và `v004_referential_hygiene_and_uniqueness`. |
| Schemas trong `KLTN-123-GastroWise-BE/src/` | `src/**/schemas/*.ts` | **Legacy Monolith (Không sử dụng)**: Không chạy trong bản microservices. |
