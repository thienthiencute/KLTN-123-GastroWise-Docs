# 07. Database Audit (`07-database-audit.md`)

- **Repositories**: `maanxx/KLTN-123-GastroWise-BE` (`aa91acb`), `thienthiencute/KLTN-123-GastroWise-AI` (`3f56549`)

---

## 1. Kiến trúc Phân tách Database & Quyền Truy cập

Cấu hình bởi `docker/mongo/01-init-users.js` và `libs/shared/src/database/mongo-uri.util.ts`:
- **Database `gastro_core`** (hoặc `gastro_core_test` trong Docker):
  - `core-service` (`CORE_DB_USER`): quyền `readWrite`.
  - `ai-service` (`AI_DB_USER`): quyền **`read` (chỉ đọc)** trên `gastro_core` (`AI/app/db/mongo.py`).
- **Database `gastro_planning`** (hoặc `gastro_planning_test` trong Docker):
  - `planning-service` (`PLANNING_DB_USER`): quyền `readWrite`.

---

## 2. Kiểm toán Collections & Schemas

### A. Collections Hoạt động Đầy đủ (`Implemented and verified`)

| Collection | Database | Schema File | Khóa & Indexes Chính | Quan hệ / Tham chiếu |
|---|---|---|---|---|
| `users` | `gastro_core` | `apps/core-service/src/users/schemas/user.schema.ts` | `_id`, unique `username`, unique `email` | `savedRestaurants` -> `restaurants` (`ObjectId[]`) |
| `restaurants` | `gastro_core` | `apps/core-service/src/restaurants/schemas/restaurant.schema.ts` | `_id`, `2dsphere` (`location`), text (`tenQuan`, `tags`), partial unique (`externalSource`, `externalSourceId`), sparse (`slug`, `urlGoc`, `normalizedNameAddressKey`, `ingestionBatchId`) | `ownerId` -> `users` (`ObjectId`) |
| `menu_items` | `gastro_core` | `apps/core-service/src/restaurants/schemas/menu-item.schema.ts` | `_id`, `{ restaurantId, isAvailable, price }`, `{ tags }`, partial unique `uniq_dish_external_source_id_partial` | `restaurantId` -> `restaurants` (`ObjectId`, required) |
| `reviews` | `gastro_core` | `apps/core-service/src/reviews/schemas/review.schema.ts` | `_id`, `{ restaurantId, createdAt }`, partial unique `uniq_user_restaurant_review` (`userId`, `restaurantId`) | `restaurantId` -> `restaurants`, `userId` -> `users` |
| `taste_dna_profiles` | `gastro_core` | `apps/core-service/src/taste-dna/schemas/taste-dna.schema.ts` | `_id`, unique `userId` | Quan hệ 1–1 với `users` |
| `user_interactions` | `gastro_core` | `apps/core-service/src/interactions/schemas/interaction.schema.ts` | `_id`, `{ userId, createdAt }`, `{ targetId, eventType }` | `userId` -> `users` |
| `contacts` | `gastro_core` | `apps/core-service/src/contacts/schemas/contact.schema.ts` | `_id` | Độc lập |
| `itineraries` | `gastro_planning` | `apps/planning-service/src/itineraries/schemas/itinerary.schema.ts` | `_id`, `{ user_id, created_at }`, `{ user_id, createdAt }` | Tham chiếu chéo DB bằng chuỗi `user_id` và `stops[].restaurant_id` |

### B. Schemas Cascade-Only / Hạ tầng / Không dùng
- **Cascade-Only** (đăng ký trong `UsersModule`/`RestaurantsModule` chỉ để xóa dọn, không có API CRUD): `FavoriteCollection`, `Notification`, `ChatSession`.
- **Model chỉ có trong code (chưa đăng ký)**: `AuditLog` (`apps/core-service/src/users/schemas/audit-log.schema.ts`).
- **Hạ tầng Ingestion & Migration**: `restaurants_raw_staging`, `ingestion_batches` (`libs/shared/src/ingestion/`), `_migration_audit_v003`, `_archive_reviews_duplicates`, `_archive_orphan_refs` (`scripts/migrations/core/v002..v004*.ts`).
- **Legacy Monolith (không dùng)**: Các schema trong `KLTN-123-GastroWise-BE/src/`.

---

## 3. Lưu ý Xác minh Dữ liệu Runtime
- Toàn bộ cấu trúc trên được xác minh trực tiếp từ Mongoose Schemas, Migrations và Docker scripts. Số lượng bản ghi thực tế trong MongoDB Atlas / volume local không được kiểm đếm trong phạm vi audit tĩnh (`Not verified at runtime`).
