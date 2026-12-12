# Phiên 30 (2026-12-12): audit deployment, nội dung demo trên User Web, dữ liệu thật

Trạng thái chung: **PASS WITH CONDITIONS**. Cả 3 task được giao đều là audit và lập kế hoạch, đã làm xong. Kết luận dựa trên bằng chứng chỉ đọc. Phiên này **không sửa code, không tạo branch hay worktree code, không commit code, không deploy, không ghi DB**. Có một số phần chưa xác minh được vì thiếu quyền truy cập Render, Vercel, Modal và Atlas (mục 6).

Thời gian: khoảng 04:55 → 05:35 UTC. GitHub đầu phiên và cuối phiên **giống hệt** bàn giao phiên 29 (`91cd821`).

## 1. Khôi phục (đầu phiên)
- `main`: BE `d8d3811` (CI 681/681), FE `6459537`, Admin `003aee2`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: không có PR code. AI #6 (draft), Docs #4–#8. Issue mở: BE #60, BE #9 (cũ).
- Mọi worktree `wt-*` sạch (chỉ có symlink `node_modules` untracked). Commit duy nhất chưa push là `75760b9` (`wt-be-avatar-normalization`, đang BLOCKED như trước).
- Slug repo: BE, FE, Admin, Mobile thuộc `maanxx/…`. **AI và Docs thuộc `thienthiencute/…`**.
- `wt-docs-m13-3` báo "ahead 10" chỉ vì tham chiếu remote ở local cũ. Sau `git fetch`, `origin/docs/m13-3-session-handoff` = `91cd821`.

## 2. Task 1: audit deployment trước khi redeploy (PASS WITH CONDITIONS)
Phương pháp: `gh`; GET công khai tới Render (không POST, không đăng nhập); lệnh đọc của `eas`; log workflow sao lưu.

### 2.1 Commit đang chạy
| Nền tảng | Commit `main` | Đang chạy | Cách xác định |
|---|---|---|---|
| Render Core `gastrowise-core.onrender.com` | `d8d3811` | **khoảng `d14aa27`/`b0307fa`** | `GET /api/v1/admin/permissions` và `/admin/owner/reviews` trả 401 (có #54, #55). `GET /api/v1/reviews/restaurant/000000000000000000000000` trả **200 với 5 review bịa** (chưa có #56). Vì #56, #57, #59 merge cùng lúc nên #59 nhiều khả năng cũng chưa có (login vẫn 404). Không thử đăng nhập để kiểm chứng |
| Render Planning `gastrowise-planning.onrender.com` | `d8d3811` | không xác định | `/health/ready` READY, DB ping OK |
| AI (Modal app `gastrowise-ai`) | `9932854` | không xác định | URL chỉ có trong env Render, không có Modal CLI. `GET /api/v1/restaurants/recommended` luôn `degraded: true, fallbackSource: nearby` (hybrid timeout 3,5 s) |
| Vercel User FE | `6459537` | `6459537` (Production 04:26 UTC) | GitHub deployments |
| Vercel Admin FE | `003aee2` | `003aee2` (Production 2026-12-11 08:19) | GitHub deployments |
| EAS Mobile (owner `minhman910`, CLI đã đăng nhập) | `5019d76` | nhánh update `preview`, group `5e3920ce…`, khoảng 07/12. EAS không lưu commit | `eas update:list`, `eas branch:list` |

- `/health` không trả commit. Free tier cold start khoảng 28 s, nên `uptime` không nói được gì về phiên bản.
- `api-gastrowise.onrender.com/health` trả 404 (host cũ, không dùng).

### 2.2 Biến môi trường (chỉ tên và có/không)
- **EAS:** `eas env:list` cho `preview` và `production` đều trả "No variables found". `eas channel:list` trả rỗng. Mobile cần `EXPO_PUBLIC_API_URL` và `EXPO_PUBLIC_PLANNING_API_URL` khi bundle (`metro.config.js` có guard kiểm tra).
- **GitHub Actions BE:** `gh secret list` của repo và environment `production-backup` đều rỗng. Không có repo variable.
- Render, Vercel, Modal: **chưa xác minh** (không có quyền). Danh sách tên biến cần có theo code nằm trong HANDOFF mục 8.

### 2.3 Sao lưu MongoDB (đọc log run `48755398008`)
- Workflow `Scheduled MongoDB Encrypted Backup` (cron `0 19 * * *`) fail ở cả hai job `gastro_core` và `gastro_planning`, bước 4. Lỗi: `[mongo-backup] ERROR: Missing required environment variable BACKUP_MONGO_URI`.
- `BACKUP_ENCRYPTION_PASSPHRASE`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID` và `AWS_SECRET_ACCESS_KEY` cũng trống.
- Đã fail từ 2026-12-07 đến 2026-12-11. `mongodb-weekly-restore-drill` cũng fail (11-30, 12-07).
- **Kết luận: chưa có bản sao lưu tự động nào.** Nguyên nhân là thiếu cấu hình, không phải lỗi code.

### 2.4 Kết luận
**NOT READY FOR PRODUCTION DEPLOYMENT.** Điểm chặn: issue #60, sao lưu, bootstrap super_admin (Q100), Render Core chạy bản cũ. Rủi ro cao: AI degraded, EAS chưa có biến và channel.

## 3. Task 2: audit nội dung demo trên User Web (PASS WITH CONDITIONS)
Làm trên `wt-fe-honest-detail` `e30cbae`, có tree `65c3b3e47d` trùng FE `main` `6459537`.

### 3.1 Nguyên nhân chính là dữ liệu
- `GET /api/v1/restaurants` trên production có **31 quán**:
  - 30 quán là **seed demo M10.3**: tên có "(Demo)", sinh bởi `libs/shared/src/seeding/demo-seeder.ts` qua `npm run seed:demo`;
  - 1 quán không phải demo (mục 4.4).
- 125 review trên 31 quán:
  - **120 review demo**: `isDemo: true`, `ingestionBatchId: m10-3-demo-seed-20261203`, 9 nội dung, 17 người viết;
  - 5 review bịa từ `generateFallbackReviews` cho quán thật (BE cũ trên Render).
- Món ăn: 4 món demo mỗi quán demo. Quán thật có 0 món.
- Tỷ lệ demo trong gợi ý: `/recommendations/food` 10/10, `/restaurants/weather-recommend` 5/5, `/restaurants/recommended` 6/6.
- BE `main` `publicVisibilityFilter()` (`apps/core-service/src/restaurants/restaurant-visibility.ts`) **không lọc `isDemo`**. Mapper bỏ trường `isDemo`. Schema restaurant, review, menu-item và user không khai báo `isDemo` (Mongoose 8 vẫn lọc được trường chưa khai báo). **Redeploy `main` không làm demo biến mất.**
- N11: `mapRestaurantToDTO` (khoảng dòng 1351–1384 trên `d8d3811`) tự điền tên `Nhà hàng GastroWise`, địa chỉ `TP. Hồ Chí Minh`, giá `30.000đ - 150.000đ`, giờ `08:00 - 22:00`, số điện thoại `0901 234 567`, `cuisineTypes ['Nhà hàng']`, `status 'open'`. FE #18 chỉ hiện "Chưa có …" khi giá trị trống, nên hiện các giá trị này như dữ liệu thật.

### 3.2 Nội dung giả trong FE (`src/`)
| File | Vấn đề |
|---|---|
| `src/stores/useFavoritesStore.ts:27-48` | 2 quán yêu thích viết cứng (Phở Thìn 4.8, Cơm Tấm Ba Gái 4.9, Unsplash), được lưu trong localStorage. `/favorites` hiện chúng khi API rỗng |
| `src/components/layout/CartDrawer.tsx:44-52`, `src/stores/useCartStore.ts:83` | Đặt đơn bằng `setTimeout` rồi báo "Quán ăn đã nhận được đơn", không gọi API. Mã `GASTRO20`/`CHAO2026`/`FREESHIP` −20% |
| `src/components/features/restaurant/BookingModal.tsx` | "Giả lập UI lịch", ngày viết cứng "Thứ 3 ngày 13", nút xác nhận chỉ đóng modal |
| `src/components/features/landing/HeroSection.tsx:58-82` | "4.9 / 5 (AI Rating)", "178+ Quán" |
| `src/components/features/restaurant/CollectionsSlider.tsx:15-20` | "178 địa điểm chuẩn vị", "Phục vụ ăn muộn 24h", ảnh Unsplash và ivivu |
| `src/app/(main)/{cookies,privacy,support,terms}/page.tsx:14` | "This is a placeholder for …" |
| `src/components/layout/ImageSearchModal.tsx:44-48,178` | "Hoặc chọn ảnh mẫu thử nghiệm" (Unsplash) |
| `src/components/layout/Footer.tsx:33`, `src/components/layout/FloatingSidebar.tsx:14` | `tel:0909943237` (cần xác nhận là số thật) |
| `src/lib/mock/*`, `src/lib/api/endpoints.ts:16-19` | Code chết (chỉ import kiểu dữ liệu; `/preferences` không có trên BE) |

### 3.3 Kế hoạch (chưa làm, chờ duyệt)
- **PR BE:**
  - lọc `isDemo` hoặc `externalSource: gastrowise_demo` trong `publicVisibilityFilter` và mọi luồng công khai (quán, review, món, gợi ý, chat, ảnh, favorites top);
  - `reviewsCount` và điểm không tính review demo;
  - mapper trả `null` thay vì tự điền (N11);
  - thêm spec cho các thay đổi trên.
- **PR FE:**
  - bỏ favorites viết cứng và thêm `migrate` để xoá dữ liệu cũ trong localStorage;
  - ẩn giỏ hàng, đặt đơn, đặt bàn (hoặc "Sắp ra mắt");
  - bỏ số liệu không có nguồn ở Hero và Collections;
  - xử lý trang pháp lý;
  - bỏ "ảnh mẫu thử nghiệm";
  - xoá `src/lib/mock`.

## 4. Task 3: Real Data Readiness Audit (PASS WITH CONDITIONS, không có Atlas)
`ATLAS_READONLY_URI` không có trong env. Theo quyết định cũ, không đọc `.env`. Nguồn dữ liệu đã dùng:
- `KLTN-123-GastroWise-BE/temp/source/Cluster01.archive.gz` (SHA-256 `bcbb69d6…e43d`, **khớp** báo cáo M10.2.5);
- `.temp/normalized/cluster01/*.json` (gitignored);
- `wt-be-avatar-normalization/.temp/avatar-normalization-input/classification.tsv`;
- API công khai.

Archive được đọc bằng script Node chỉ đọc (thư viện `bson` của BE), không restore vào DB.

### 4.1 Archive Cluster01 (dump cả cluster ngày 2026-11-23)
- Namespace: `gastrowise.restaurants` 178, `gastrowise.reviews` 761, `gastrowise.users` 2, `gastrowise.contacts` 4, `gastrowise.itineraries` 2, `gastrowise.menu_items` 0. Ngoài ra có `sample_mflix.*` (dataset mẫu của MongoDB) và `test.users` 1.
- Review: 760/761 là **review lấy từ Foody** (2013-09 → 2025-08, 671 tác giả, `userId` không khớp user nào trong archive), nằm trên 104 quán. Có 1 review native (`status: active`). Không có `urlGoc` hay ảnh review.

### 4.2 Phân nhóm 178 quán
Danh sách đủ ở `docs/audit/2026-12-12-cluster01-readiness.csv`.

| Nhóm | Số lượng | Điều kiện |
|---|---|---|
| A: đủ thông tin, chờ duyệt thủ công | 111 | định danh hợp lệ, ảnh thật (món, không gian hoặc logo thương hiệu), có giờ mở cửa và giá |
| B: thiếu giá | 46 | thiếu `giaCa` (Mì KOI Ramen thiếu cả giờ mở cửa) |
| C: ảnh sai | 21 | 17 `A_platform_default_logo`, 2 `B_mismatched_with_name`, 2 `B?_possibly_mismatched_or_generic` |
| Định danh không hợp lệ hoặc trùng | 0 | 178/178 có tên, địa chỉ, toạ độ, `urlGoc`, `externalSourceId`; `normalizedNameAddressKey` không trùng |

- Cả 178 quán: `status: closed`, `requiresManualReview: true`, `quarantineReason: MISSING_UPSTREAM_STATUS`. **0 quán đủ điều kiện công khai khi chưa duyệt thủ công.**
- Thiếu dữ liệu: số điện thoại 176/178, giá 60, điểm 74 (`ratingSource: none`), giờ mở cửa 1. Ảnh đều trên `down-vn.img.susercontent.com` (CDN bên thứ ba).
- Dấu hiệu nhận biết: dữ liệu thật có `externalSource: foody_shopeefood`, batch `cluster01-restaurants-local-20261203` (trên local). Dữ liệu demo có `isDemo`, `gastrowise_demo`, `m10-3-demo-seed-20261203`.

### 4.3 Ước tính
Tối đa 111 (chỉ A), 157 (A+B), 178 (A+B+C). Thực tế khoảng 120–150 sau khi loại các quán đã đóng cửa (chưa xác minh).

### 4.4 Phát hiện cần làm rõ
- Quán "Mì Vịt Tiềm Minh Mẫn" (`6b1cc91e24655c94c5f1212b`) được **tạo lúc 2026-12-12 04:10:06 UTC** (giải từ ObjectId), không có trong dataset nào. Điểm 5 ghi "imported" nhưng không có review; giá, giờ và số điện thoại do mapper tự điền.
- Công cụ `seed:demo --env=atlas` chỉ cho ghi vào `gastro_core_staging`/`gastro_planning_staging`, vậy mà dữ liệu demo lại có trên production. **Có thể Render production đang dùng DB staging.** Chưa xác minh.

## 5. Kiểm thử trong phiên
Phiên này không đổi code nên không chạy test suite. Các lệnh xác minh đã chạy:
- `gh api …/commits/main/check-runs` cho 6 repo: mọi check trên `main` đều success.
- `curl` GET `/health`, `/health/ready` (Core, Planning): 200 READY. Các GET dùng để nhận diện phiên bản và đo dữ liệu (mục 2.1, 3.1).
- `eas whoami`, `eas update:list --branch preview --json`, `eas update:view`, `eas branch:list`, `eas channel:list --json`, `eas env:list --environment {preview,production}`.
- `gh run view 48755398008 --log-failed` (URI được che khi in).
- `shasum -a 256` archive; phân tích dữ liệu đã chuẩn hoá và archive bằng Python và Node.

## 6. Chưa xác minh
- Commit thực tế trên Render và Modal; biến môi trường Render, Vercel, Modal; vì sao `d8d3811` chưa deploy (auto-deploy tắt, build lỗi hay đang chờ).
- Login trên production còn trả 404 hay không (chủ ý không thử).
- Nội dung Atlas thật: DB nào, có 178 quán không, có seed demo không.
- Lộ trình demo trên Planning production (cần đăng nhập).

## 7. Câu hỏi mới
Xem HANDOFF mục 18, từ Q106 trở đi.
