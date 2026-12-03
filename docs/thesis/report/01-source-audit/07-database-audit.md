# 07. Database Audit (`07-database-audit.md`)

- **Repositories**: `maanxx/KLTN-123-GastroWise-BE` (`df19ca7`), `thienthiencute/KLTN-123-GastroWise-AI` (`3f56549`)
- **Chính sách An toàn Database**: Tuân thủ tuyệt đối chế độ **chỉ đọc mã nguồn**, **không** kết nối, **không** chạy migration, **không** truy vấn/sửa dữ liệu MongoDB Atlas hay local volume, và **không** trích xuất thông tin xác thực.

---

## 1. Phân tách Mức độ Xác minh Database

| Lớp Kiểm chứng | Trạng thái | Bằng chứng / Ghi chú |
|---|---|---|
| **Database Connection Configuration** | **Source Verified** | `BE/libs/shared/src/database/mongo-uri.util.ts` (`resolveServiceMongoUri`), `BE/docker-compose.yml`, `AI/app/db/mongo.py` (`build_mongo_uri_from_env`) |
| **Database Initialization Scripts (SCRAM & Least-Privilege)** | **Source Verified** | `BE/docker/mongo/01-init-users.js`, `ensure-auth-users.sh`: `CORE_DB_USER` (`readWrite` trên `gastro_core`), `PLANNING_DB_USER` (`readWrite` trên `gastro_planning`), `AI_DB_USER` (`read` trên `gastro_core`) |
| **Schema Definitions (Mongoose)** | **Source Verified** | 8 schema chính + 3 schema cascade-only + 1 schema chưa đăng ký trong `BE/apps/` |
| **Index Definitions** | **Source Verified** | Khai báo `2dsphere`, `text`, partial unique, sparse trong các `*.schema.ts` |
| **Migration Definitions** | **Source Verified** | `BE/scripts/migrations/core/v002_user_security_fields.ts`, `v003_geojson_cleanup.ts`, `v004_referential_hygiene_and_uniqueness.ts` |
| **Actual Runtime Collections (Production/Atlas)** | **Not Verified** | Không truy cập MongoDB Atlas hoặc runtime container để kiểm tra |
| **Actual Document Counts & Production Contents** | **Not Verified** | Không có bằng chứng số lượng bản ghi thực tế từ database production |

---

## 2. Danh mục Schema & Index Definitions (`Source Verified`)

### A. Database `gastro_core` (`BE/apps/core-service`)
1. `users` (`users/schemas/user.schema.ts`): `_id`, unique `username`, unique `email`, `savedRestaurants` (`ObjectId[]` ref `Restaurant`), `role`, `status`, `hashedRefreshToken`, `twoFactorSecret`, `resetOtp`.
2. `restaurants` (`restaurants/schemas/restaurant.schema.ts`): `_id`, `location` (`2dsphere`), text index (`tenQuan`, `tags`), partial unique (`externalSource`, `externalSourceId`), sparse (`slug`, `urlGoc`, `normalizedNameAddressKey`, `ingestionBatchId`), `ownerId` (`ObjectId` ref `User`), cùng `requiresManualReview`, `quarantineReason` (thêm ở PR #40).
3. `menu_items` (`restaurants/schemas/menu-item.schema.ts`): `_id`, `restaurantId` (`ObjectId` ref `Restaurant`), partial unique `uniq_dish_external_source_id_partial`.
4. `reviews` (`reviews/schemas/review.schema.ts`): `_id`, `restaurantId` (`ObjectId` ref `Restaurant`), `userId` (`ObjectId` ref `User`), partial unique `uniq_user_restaurant_review` (`userId`, `restaurantId`).
5. `taste_dna_profiles` (`taste-dna/schemas/taste-dna.schema.ts`): `_id`, unique `userId` (`ObjectId` ref `User`, quan hệ 1–1).
6. `user_interactions` (`interactions/schemas/interaction.schema.ts`): `_id`, indexes `{ userId, createdAt }`, `{ targetId, eventType }`, `{ createdAt }`.
7. `contacts` (`contacts/schemas/contact.schema.ts`): `_id`, `topic`, `status`, `aiClassification`.
8. **Cascade-Only Schemas** (không có CRUD API): `FavoriteCollection`, `Notification`, `ChatSession`.
9. **Unregistered Schema**: `AuditLog` (`users/schemas/audit-log.schema.ts` — chỉ có định nghĩa file, chưa đăng ký module).

### B. Database `gastro_planning` (`BE/apps/planning-service`)
1. `itineraries` (`itineraries/schemas/itinerary.schema.ts`): `_id`, indexes `{ user_id, created_at }`, `{ user_id, createdAt }`, tham chiếu chéo DB bằng chuỗi `user_id` và `stops[].restaurant_id`.

### C. Legacy Monolith Schemas (Không sử dụng)
- Các schema trong `BE/src/**/schemas/*.ts` thuộc monolith cũ, không được build/nạp trong cấu hình microservices hiện tại (`nest-cli.json`, `docker-compose.yml`).

---

## 3. Bằng chứng Ingestion & Chuẩn bị Chuyển dữ liệu Atlas (`M10.2.3`–`M10.2.6`, `df19ca7`)
- **Local `gastro_core_test` (`M10_2_5_LOCAL_CLUSTER01_IMPORT_REPORT.md`)**: Ghi nhận đã nạp 178 bản ghi từ `temp/source/Cluster01.archive.gz` (SHA-256 `bcbb69d6f5652001be1d7a1d1a06eb7d701a58de1fae377a9742cd679ce1e43d`, batch `cluster01-restaurants-local-20261203`) vào `gastro_core_test` local với toàn bộ 178 bản ghi ở trạng thái cách ly `status: 'closed'` (`requiresManualReview: true`, `quarantineReason: 'MISSING_UPSTREAM_STATUS'`).
- **MongoDB Atlas (`M10_2_6_ATLAS_TRANSFER_PREPARATION_REPORT.md`)**: Dry-run chạy ở chế độ `local_only_validation` (`atlasVerificationPerformed: false`, `atlasWritesExecuted: false`, `ATLAS_TRANSFER_TARGET_*` chưa cấu hình). **Số lượng bản ghi thực tế và nội dung hiện tại trên MongoDB Atlas vẫn là `Not Verified`**.
