# Audit: Kiến trúc upload và import ảnh – GastroWise

- Ngày audit: 2026-12-08
- Loại: **audit chỉ đọc**. Không sửa code nghiệp vụ, không đổi schema, không ghi database, không upload hay xoá ảnh, không deploy.
- Người thực hiện: Claude Code (phiên 16), theo yêu cầu của thien.
- Tài liệu liên quan: `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md` (Docs PR #6, audit ảnh 178 quán Cluster01).

## 0. Phạm vi và phiên bản code đã kiểm tra

Mọi kết luận dựa trên `main` của từng repo tại thời điểm audit. Code nằm trong PR chưa merge được ghi riêng và **không** được coi là đã có trên `main`.

| Repo | `main` đã kiểm tra | PR liên quan (chưa merge) |
|---|---|---|
| `maanxx/KLTN-123-GastroWise-BE` | `11ff293` | [#53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53) `5240d02` (bỏ ảnh picsum/Unsplash ở Core), mở, 0 review |
| `maanxx/KLTN-123-GastroWise-Admin-FE` | `ae89789` | [#6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6) `796c3e1` (form món không gửi ảnh Unsplash), mở, 0 review |
| `maanxx/KLTN-123-GastroWise-FE` | `d61ae37` | – |
| `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` | – |
| `thienthiencute/KLTN-123-GastroWise-AI` | `9932854` | – |
| `thienthiencute/KLTN-123-GastroWise-Docs` | `74d7ea5` | [#6](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/6) `b3e5ad2` (audit ảnh Cluster01), [#5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) (handoff), mở |

Phương pháp: đọc mã nguồn bằng `git show`/`git grep` trên commit `main` ở trên. Không chạy ứng dụng, không gọi API deploy, không kết nối MongoDB/Atlas.

Ký hiệu trạng thái dùng trong báo cáo:

| Ký hiệu | Nghĩa |
|---|---|
| ✅ **Có, hoạt động** | Có code trên `main` và có bằng chứng chạy được (test/CI hoặc audit trước) |
| 🟡 **Có code, chưa xác minh runtime** | Có code trên `main`, chưa thấy chạy thật trên bản deploy |
| ❌ **Chưa có** | Không tìm thấy code |
| 🔧 **Có nhưng cần cải thiện** | Có code, nhưng có lỗi hoặc thiếu sót đã chỉ ra |

---

## 1. Executive Summary

1. **GastroWise chưa có chức năng upload ảnh cho nhà hàng hay món ăn.** Endpoint upload file duy nhất là avatar người dùng (`POST /api/v1/auth/avatar`). Ảnh nhà hàng (`restaurants.avatarUrl`) và ảnh món (`menu_items.image`) chỉ là **chuỗi URL** do client gửi lên hoặc do pipeline ingestion ghi.
2. **Không có dịch vụ lưu trữ ảnh bên ngoài.** Không tìm thấy Cloudinary, S3, Firebase Storage, GridFS hay SDK lưu trữ nào trong code BE. Avatar được ghi vào **đĩa local của container Core** (`uploads/avatars/`) và phục vụ qua static route `/uploads/`. Cấu hình `next.config.mjs` của Web có cho phép host `res.cloudinary.com` với chú thích "ảnh thật lưu trên Cloudinary", nhưng **không có code nào dùng Cloudinary**.
3. **Ảnh thật hiện tại là hotlink tới CDN bên ngoài.** 178 quán Cluster01 dùng `avatarUrl` trỏ tới CDN ShopeeFood (`*.img.susercontent.com`); audit ngày 2026-12-08 cho thấy 176 asset đều truy cập được. Hệ thống không lưu bản sao, nên nếu CDN đổi hoặc chặn hotlink thì ảnh mất.
4. **Data model không có metadata nguồn ảnh.** Không phân biệt được ảnh do chủ quán nhập, admin nhập, import hay demo. Provenance chỉ có ở mức bản ghi (`externalSource`, `ingestionBatchId`), không có ở mức ảnh.
5. **Có dữ liệu giả được ghi vào thực đơn thật.** Nút "Simulate AI Scan" của Admin không quét ảnh nào: nó luôn trả về một món cố định ("Sườn nướng tảng xốt BBQ", 185.000 đ, ảnh Unsplash, "Độ tin cậy: 98%"), và nút lưu ghi món đó vào `menu_items` của quán được chọn (**Critical**).
6. **Bulk import ảnh: chưa sẵn sàng.** Pipeline ingestion hiện có (dry-run mặc định, upsert idempotent theo `externalSource + externalSourceId`, báo cáo JSON) là nền tốt. Tuy vậy, nó không kiểm tra URL ảnh còn sống, không kiểm tra loại và dung lượng ảnh, không loại trùng theo nội dung ảnh, không ghi nguồn ảnh, và khi chạy lại sẽ ghi đè ảnh món.
7. **AI không dùng ảnh trong database.** Predict Food nhận file ảnh do người dùng tải lên (qua Core), chạy YOLO (`best.pt`) và trả về tên món. Core sau đó tìm quán bằng **tên món** (text search), không so khớp ảnh. AI không có nguy cơ học nhầm ảnh demo trong DB, vì nó không đọc ảnh từ DB.

**Kết luận:** muốn nhập ảnh thật một cách đáng tin cậy, cần làm theo thứ tự: (a) chặn dữ liệu giả và placeholder đang được ghi vào DB; (b) kiểm tra URL ảnh ở BE; (c) công cụ import ảnh có dry-run và báo cáo; (d) chỉ sau khi người dùng chọn nơi lưu trữ mới làm upload file cho quán và món.

---

## 2. Kiến trúc upload và lưu trữ ảnh hiện tại

### 2.1 Bảng tổng hợp (Backend, `main` `11ff293`)

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| Upload avatar người dùng | 🟡 Có code, chưa xác minh trên Render | `apps/core-service/src/auth/auth.controller.ts:124-171` (`POST auth/avatar`, `FileInterceptor('file')`, `diskStorage`) |
| Upload ảnh nhà hàng | ❌ Chưa có | Không có `FileInterceptor` nào khác ngoài avatar và search-by-image (`git grep FileInterceptor`) |
| Upload ảnh món ăn | ❌ Chưa có | như trên |
| Upload nhiều ảnh cùng lúc | ❌ Chưa có | Không có `FilesInterceptor`; avatar giới hạn `files: 1` |
| Nhận ảnh để nhận diện món (không lưu) | ✅ Có | `restaurants.controller.ts:106-125` `POST restaurants/search-by-image`, giữ trong bộ nhớ (`file.buffer`), chuyển tiếp sang AI, không ghi ra đĩa hay DB |
| Nơi lưu file | 🔧 Đĩa local container | `avatar-upload.util.ts:6-7` `UPLOADS_ROOT_DIR = resolve(process.cwd(), 'uploads')`, `AVATAR_UPLOAD_DIR = uploads/avatars` |
| Dịch vụ lưu trữ ngoài | ❌ Không có | Không có `cloudinary`, `aws-sdk`, `@aws-sdk`, `S3Client`, `firebase`, `GridFS`, `supabase` trong `apps/`, `libs/`, `package.json` |
| Phục vụ file | 🟡 Có code | `main.ts:28-31` `useStaticAssets(UPLOADS_ROOT_DIR, { prefix: '/uploads/' })`; `nginx/nginx.conf:176-179` proxy `/uploads/` về Core, `proxy_cache_valid 200 1d` |
| Cách tạo URL | 🔧 | `auth.controller.ts:165-170`: `${PUBLIC_GATEWAY_URL \|\| 'http://localhost:8080'}/uploads/avatars/<uuid>.<ext>`. Thiếu biến môi trường thì URL lưu vào profile sẽ là `localhost` |
| Volume lưu `uploads/` | ❌ | `docker-compose.yml` không mount volume cho `core-service`; `Dockerfile` của Core `COPY uploads/` vào image (dòng 16, 32) |

### 2.2 Kiểm tra file upload (chỉ áp dụng cho avatar)

| Kiểm tra | Avatar (`auth/avatar`) | Search-by-image |
|---|---|---|
| MIME whitelist | ✅ jpeg, png, gif, webp (`avatar-upload.util.ts:10-15`) | ✅ jpeg, jpg, png, webp (`ai-integration.util.ts:42-54`) |
| Extension whitelist | ✅ (`:17-23`, `:30-49`, chặn `..`, `/`, `\`) | – (không lưu file) |
| Dung lượng | ✅ 5 MB (`:8`, multer `limits.fileSize`) | ✅ 8 MB (`ai-integration.util.ts:40`), nginx `client_max_body_size 10M` |
| Kiểm tra nội dung thật (magic bytes) | ✅ `hasValidImageMagicBytes` + `verifyUploadedAvatarSignature` (`:59-147`), xoá file nếu sai | ❌ chỉ kiểm tra MIME do client khai báo; AI tự mở ảnh bằng PIL và trả 400 nếu lỗi |
| Tên file an toàn | ✅ `randomUUID()` + ext theo MIME (`:51-57`) | – |
| Kích thước (pixel) | ❌ không giới hạn | ❌ |
| Ảnh trùng lặp | ❌ không xử lý | – |
| Xoá ảnh cũ khi thay | ❌ không có; file cũ còn trên đĩa | – |
| File mồ côi | 🔧 Có nguy cơ: upload trả URL (`POST auth/avatar`), client gọi riêng `PATCH auth/profile` để lưu; nếu bước 2 lỗi hoặc người dùng bỏ ngang thì file còn lại mà không có bản ghi nào trỏ tới | – |

### 2.3 Dữ liệu người dùng nằm trong Git

Thư mục `uploads/avatars/` đã được commit vào repo BE (**9 file ảnh** trên `main`, commit từ 2026-08-13 đến 2026-09-09). `.gitignore` không loại trừ `uploads/`. `Dockerfile` của Core còn copy thư mục này vào image. Đây là ảnh đại diện do người dùng tải lên (dữ liệu cá nhân) và chúng đi theo mọi bản clone và mọi image.

---

## 3. Luồng upload từ Admin/BE tới Database

### 3.1 Data model (`main` `11ff293`)

| Collection | Trường ảnh | Kiểu | Validation ở DTO | Bằng chứng |
|---|---|---|---|---|
| `restaurants` | `avatarUrl` | `string` (1 ảnh) | `@IsOptional() @IsString()`, không kiểm tra URL | `restaurant.schema.ts:65`; `create-restaurant.dto.ts:85-87` |
| `menu_items` | `image` | `string` (1 ảnh) | `@IsOptional() @IsString()`, không kiểm tra URL | `menu-item.schema.ts:24-25`; `create-menu-item.dto.ts:25-27` |
| `reviews` | `images` | `string[]` | `@IsArray() @IsString({ each: true })`, không kiểm tra URL | `review.schema.ts` (`images: string[]`); `create-review.dto.ts:47-50` |
| `users` | `picture` | `string` | `update-profile.dto.ts:42-45` chỉ nhận `http(s)://…` hoặc `/uploads/…` (tốt) | `user.schema.ts:55` |
| Collection riêng cho ảnh | – | ❌ không có | – | – |

Trả lời các câu hỏi của task:

| Câu hỏi | Trả lời |
|---|---|
| Trường nào lưu URL ảnh? | `restaurants.avatarUrl`, `menu_items.image`, `reviews.images[]`, `users.picture` |
| Có metadata nguồn ảnh? | ❌ Không. Chỉ có provenance cấp bản ghi: `externalSource`, `externalSourceId`, `ingestionBatchId` (restaurant `:113-158`, menu item `:43-54`), và `sourceMetadata` (Mixed) ở `menu_items` |
| Phân biệt ảnh owner/admin/import/demo? | ❌ Không. Dữ liệu demo có cờ `isDemo` (`libs/shared/src/seeding/demo-seeder.ts:628…`), nhưng `isDemo` **không có trong schema Mongoose**, được ghi qua collection thô, và là cờ của cả bản ghi chứ không phải của ảnh |
| Truy vết ảnh thuộc quán/món nào? | 🟡 Gián tiếp: ảnh nằm trong chính document quán hoặc món. Không có chỉ mục ngược từ URL hay asset về bản ghi |
| Thay ảnh mà không mất liên kết? | 🟡 Có thể, vì thay ảnh chỉ là cập nhật một chuỗi trên cùng document. Nhưng không có lịch sử, nên ảnh cũ mất dấu |

### 3.2 Luồng Admin → BE → DB (trên `main`)

```text
Admin /menu (form)                    Core                                   MongoDB
  ô "URL Hình ảnh món ăn" (text) ──►  POST /restaurants/:id/menu       ──►  menu_items.image
  rỗng → gửi URL Unsplash (379)       createMenuItem: rỗng → Unsplash (522-524)
                                      PATCH /restaurants/menu/:menuId ──►  findByIdAndUpdate(dto) (550-552)

Admin /restaurants (form)             PATCH /restaurants/:id
  không có ô ảnh (payload 259-275)    update(): avatarUrl chỉ đổi nếu client tự gửi
```

| Hạng mục Admin FE (`main` `ae89789`) | Trạng thái | Bằng chứng |
|---|---|---|
| Form thêm/sửa món: nhập URL ảnh | 🔧 Ô text, placeholder gợi ý Unsplash | `src/app/menu/page.tsx:750-759` |
| Form món: ảnh rỗng | 🔧 Gửi URL Unsplash cố định (đã sửa trong Admin PR #6, **chưa merge**) | `menu/page.tsx:379` |
| Form món: tag mặc định | 🔧 Tự thêm `['Hot']` khi không nhập tag | `menu/page.tsx:380` |
| Form thêm/sửa nhà hàng: ảnh | ❌ Không có ô ảnh; payload không có `avatarUrl` | `src/app/restaurants/page.tsx:259-275` |
| Chọn file và upload trực tiếp | ❌ Không có `<input type="file">` hay `FormData` trong Admin | `git grep` trên `src/` |
| Preview ảnh trước khi lưu | ❌ Không có trong form. Thẻ món chỉ hiện ảnh sau khi lưu | `menu/page.tsx:546-554` |
| Báo lỗi khi upload thất bại | – (không có upload). Lưu món lỗi thì có `alert(extractApiErrorMessage(...))` | `menu/page.tsx:320-322` |
| Xử lý khi xoá ảnh | 🔧 Xoá trắng ô URL thì trên `main` sẽ lưu ảnh Unsplash thay vì rỗng | `menu/page.tsx:379` |
| Quyền | 🟡 BE: `@Roles('admin', 'owner')` cho tạo/sửa/xoá món và sửa quán; owner bị `assertRestaurantOwnership` giới hạn trong quán của mình. Admin FE cho `super_admin`, `admin`, `owner` vào portal; `/menu`, `/restaurants` không nằm trong `ADMIN_ONLY_ROUTE_PREFIXES` | BE `restaurants.controller.ts:260-300, 416-421`; `restaurants.service.ts:515, 543-549`; Admin `src/shared/lib/auth.ts:16-21, 38-42` |
| Hiển thị ảnh khi rỗng | 🔧 Thẻ món: Unsplash; bảng quán: `picsum.photos/seed/<id>` | `menu/page.tsx:549`; `restaurants/page.tsx:444, 689`; `src/app/page.tsx:414-415` |

### 3.3 "Simulate AI Scan": demo hay ghi dữ liệu giả?

**Kết luận: ghi dữ liệu giả vào thực đơn thật.** Bằng chứng (`src/app/menu/page.tsx`, `main` `ae89789`):

- `:286-300` `handleSimulateScan`: không đọc file nào; `setTimeout(1500)` rồi gán kết quả cố định: tên "Sườn nướng tảng xốt BBQ", mô tả, giá `185000`, ảnh Unsplash `photo-1544025162-…`.
- `:810-825`: giao diện ghi "Chụp hoặc Tải ảnh món ăn… AI sẽ tự động nhận diện món, đề xuất mức giá" nhưng không có ô chọn file.
- `:838`: hiển thị "Độ tin cậy: 98%" là chữ cố định.
- `:303-316` `handleSaveAiItem` → `POST /restaurants/${aiSelectedRestId}/menu` với dữ liệu cố định ở trên → bản ghi thật trong `menu_items`.

Không có nhãn "demo" và không có cờ nào trên bản ghi để phân biệt món này với món thật. Admin PR #6 **không** sửa phần này.

### 3.4 Thay đổi đang chờ merge (không có trên `main`)

| PR | Thay đổi | Ảnh hưởng |
|---|---|---|
| BE #53 `5240d02` | `firstRealImageUrl()`; `createMenuItem` lưu `''` thay vì Unsplash (`service:534`); mapper `coverImage`/`avatarUrl` trả `''` thay vì picsum (`service:1318-1319`) | Chặn placeholder ở Core. `updateMenuItem` vẫn nhận nguyên `dto.image` |
| Admin #6 `796c3e1` | `normalizeMenuItemImage` (`src/shared/lib/menu-item-image.ts`); form món không gửi URL Unsplash | Chặn placeholder từ form Admin. Không đụng Simulate AI Scan và fallback hiển thị |

---

## 4. Luồng hiển thị ảnh trên Web User và Mobile

### 4.1 Web User (`main` `d61ae37`)

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| Ảnh quán ở thẻ danh sách | 🔧 `avatarUrl \|\| cover_image \|\| picsum.photos/seed/<id>` | `src/components/features/restaurant/RestaurantCard.tsx:78-79` |
| Ảnh bìa trang chi tiết | 🔧 `avatarUrl \|\| cover_image \|\| picsum…` | `src/app/(main)/restaurant/[id]/page.tsx:51` |
| Ảnh món ở trang chi tiết | 🔧 Rỗng thì thay bằng Unsplash **trước khi** truyền xuống component | `restaurant/[id]/page.tsx:77` → `RestaurantMenu` (`:110-114`) |
| Ẩn ảnh món khi rỗng | 🔧 `RestaurantMenu.tsx:197` có nhánh ẩn, nhưng không bao giờ chạy với dữ liệu từ trang chi tiết vì `:77` đã điền Unsplash. **Điều này sửa lại nhận định ở audit phiên 15** ("ảnh món ở Web được ẩn khi rỗng") | `RestaurantMenu.tsx:179, 197-200` |
| Tối ưu ảnh | ✅ `next/image` với `fill` + `sizes` ở `RestaurantCard`, `RestaurantHero`, `CollectionsSlider` | `RestaurantCard.tsx:107-113` |
| Host được phép | 🔧 `images.unsplash.com`, `res.cloudinary.com`, `**.img.susercontent.com`, `picsum.photos` | `next.config.mjs` (`images.remotePatterns`) |
| URL ảnh từ host khác | 🟡 `next/image` báo lỗi với host không khai báo. Vì BE không kiểm tra host, admin/owner nhập URL host khác có thể làm hỏng thẻ quán (chưa chạy thử) | `next.config.mjs`; DTO `@IsString()` |
| URL lỗi / 404 | 🔧 Chỉ `CollectionsSlider.tsx:53-54` có `onError` (và nó thay bằng ảnh Unsplash khác) | – |
| Cache | 🟡 Do Next.js Image Optimization và CDN của host phụ trách; không có cấu hình riêng | – |
| Upload ảnh | ✅/🟡 Avatar ở `profile/page.tsx:176-195` → `profile.api.ts:19` `POST /auth/avatar`; Image search: `ImageSearchModal` → `POST /restaurants/search-by-image` (`src/lib/api/restaurant.api.ts:90`) | – |
| Ảnh mẫu trong Image Search | 🟡 4 ảnh Unsplash, được tải về rồi gửi lên Core như file người dùng (`ImageSearchModal.tsx:44-48, 68-78`). Đây là demo có chủ đích, không ghi DB | – |

### 4.2 Mobile (`main` `5019d76`)

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| Thư viện ảnh | 🔧 `Image` của `react-native`; không có `expo-image`, `react-native-fast-image` | `package.json`, `src/app/(tabs)/index.tsx:12` |
| Chọn ảnh / camera / upload | ❌ Không có `expo-image-picker`, `expo-camera`, `FormData` | `git grep` trên `src/` |
| Ảnh quán khi rỗng | 🔧 Unsplash `photo-1517248135467-…` ở 6 màn hình | `(tabs)/index.tsx:327, 429`; `(tabs)/explore.tsx:183`; `ai-assistant.tsx:434`; `favorites.tsx:355`; `restaurant/[id].tsx:100` |
| Ảnh món khi rỗng | ✅ Ẩn ảnh | `restaurant/[id].tsx:292-294` |
| URL lỗi | ❌ Không có `onError` hay `defaultSource` | `git grep` |
| Cache / tối ưu theo thiết bị | 🟡 Chỉ có cache mặc định của RN `Image`; không có `cachePolicy`, không yêu cầu ảnh theo kích thước | – |
| Contract với BE | ✅ Đọc `coverImage \|\| image \|\| hinhAnh` (BE trả `coverImage` và `avatarUrl`) | `restaurant/[id].tsx:100` |
| Màn "AI Nutri" | 🔧 **Mô phỏng hoàn toàn**: `SAMPLE_DISHES` cố định (ảnh Unsplash, calo, protein), `handleSimulateScan` chỉ `setTimeout`, không gọi API. Không ghi DB, nhưng người dùng không được báo đây là demo | `src/app/ai-nutri.tsx:15-45, 51-57` |

### 4.3 Nguy cơ hiển thị ảnh demo như ảnh thật

Cả 3 client đều có. Khi quán hoặc món không có ảnh, giao diện hiện ảnh picsum (ngẫu nhiên theo seed) hoặc ảnh Unsplash đẹp, và người dùng không có cách nào biết đó không phải ảnh của quán. Sau khi BE #53 merge, Core trả `''`, nên tần suất hiển thị fallback ở client sẽ **tăng**: mọi quán không có ảnh sẽ hiện ảnh stock ở client thay vì ở BE.

---

## 5. Luồng sử dụng ảnh trong AI

```text
Client (file) ─► Core POST /restaurants/search-by-image (MIME + 8 MB, giữ trong bộ nhớ)
             ─► AI POST /predict-food (X-Internal-AI-Key) ─► YOLO best.pt ─► food_name, confidence
Core ◄─ food_name ─► findAll(search = food_name) (tìm theo text) ─► danh sách quán
```

| Câu hỏi | Trả lời | Bằng chứng |
|---|---|---|
| AI có dùng ảnh món từ DB? | ❌ Không. Không có tham chiếu `avatarUrl`, `image`, `menu_items` trong `app/` | `git grep` trên AI `main` `9932854` |
| Image Search lấy ảnh từ đâu? | File người dùng tải lên. Core không lưu file, chỉ chuyển tiếp | BE `restaurants.service.ts:749-788` |
| Predict Food nhận ảnh thế nào? | `UploadFile` (multipart), `PIL.Image.open`, tiền xử lý CLAHE, YOLO `conf=0.25`, ngưỡng từ chối 0.45 | AI `app/api/v1/vision.py:7-9`; `app/core/vision_service.py:76-140` |
| Kết quả nối với quán thế nào? | Theo **tên món** (text search), không theo ảnh | BE `restaurants.service.ts:811-820` |
| Dữ liệu huấn luyện | Bộ ảnh local `datasets/` (`data.yaml`: `train/images`, `valid/images`, `test/images`), không lấy từ DB | AI `data.yaml` |
| Nguy cơ AI dùng nhầm ảnh demo hoặc ảnh sai món | Thấp với dữ liệu DB (AI không đọc ảnh DB). Có 2 rủi ro khác: (1) dinh dưỡng mặc định 450 kcal khi không khớp tên món (`vision_service.py:44-51`), trông như số đo thật; (2) Admin "Simulate AI Scan" và Mobile "AI Nutri" **giả** kết quả AI, không gọi model | xem mục 3.3, 4.2 |
| Giới hạn ảnh ở AI | 🔧 AI không tự giới hạn dung lượng hay số pixel; dựa vào Core (8 MB) và nginx | `vision_service.py:82-83` |

---

## 6. Đánh giá khả năng bulk import ảnh

Công cụ hiện có: `libs/shared/src/ingestion/` (`ingestion.pipeline.ts` cho quán, `food-dataset.pipeline.ts` + `dish-ingestion.normalizer.ts` cho món, `ingestion.cli.ts`).

| Yêu cầu | Trạng thái | Bằng chứng / ghi chú |
|---|---|---|
| Dry-run mặc định | ✅ | `ingestion.cli.ts:18-24, 49-52`; `ingestion.pipeline.ts:646-653`; `food-dataset.pipeline.ts:34, 56` |
| Báo cáo ra file | ✅ `--report-out=` | `ingestion.cli.ts:83-84` |
| Nhập ảnh cho 178 quán hiện có | 🔧 Chỉ gián tiếp: ghi `avatarUrl` khi upsert cả bản ghi quán (`ingestion.pipeline.ts:453`). Không có lệnh "chỉ cập nhật ảnh" | – |
| Nhập ảnh cho món mới | 🔧 Có `image` trong upsert món (`food-dataset.pipeline.ts:360-375`), URL qua `normalizeDishImageUrl` | – |
| Gắn đúng `restaurantId` | ✅ Món resolve quán theo `externalSource::externalSourceId` (`food-dataset.pipeline.ts:241-290`) | – |
| Gắn đúng món | ✅ Khoá idempotent `externalSource + externalSourceId`, unique index partial | `menu-item.schema.ts:64-74`; `food-dataset.pipeline.ts:383-394` |
| Kiểm tra URL hợp lệ (cú pháp) | ✅ http/https, chặn credential trong URL (món) | `dish-ingestion.normalizer.ts:146-185`; `ingestion.normalizer.ts:475-488` |
| Kiểm tra URL truy cập được, đúng loại ảnh, dung lượng | ❌ Không có HEAD/GET, không kiểm tra `Content-Type` hay kích thước | – |
| Phát hiện ảnh trùng | 🔧 Chỉ trùng chuỗi URL (`extractImages`, `ingestion.normalizer.ts:552-575`). Cùng một ảnh ở các kích cỡ khác nhau (hậu tố `@resize_…` của ShopeeFood) bị coi là ảnh khác | Audit phiên 15: 3 quán dùng chung 1 ảnh |
| Lưu nhiều ảnh | ❌ `extractImages` tính ra danh sách, nhưng pipeline không ghi `images` (schema không có trường này) | – |
| Idempotent khi chạy lại | 🔧 Không tạo bản ghi trùng, **nhưng** `$set` ghi đè `image` (và tên, giá, mô tả) mỗi lần chạy, kể cả khi owner đã sửa, và kể cả khi nguồn không có ảnh (ghi `''`) | `food-dataset.pipeline.ts:360-375, 390` |
| Ghi nguồn ảnh và trạng thái xác minh | ❌ Chỉ có nguồn của bản ghi (`externalSource`, `ingestionBatchId`, `sourceMetadata`) | – |
| Báo cáo từng bản ghi | 🟡 Có thống kê (`dishBreakdown.inserted…`) và danh sách reject của normalizer; chưa có báo cáo kết quả ảnh từng dòng (URL, HTTP status, lý do) | – |
| Rollback | 🟡 Theo `ingestionBatchId` ở cấp bản ghi; không lưu giá trị ảnh cũ trước khi ghi đè | – |

**Đánh giá:** có thể dựa vào kiến trúc ingestion (dry-run, khoá idempotent, batch ID, báo cáo) để làm công cụ nhập ảnh. Nhưng **hiện chưa có công cụ nào nhập ảnh an toàn**. Thiếu: kiểm tra URL thực tế, loại trùng theo nội dung ảnh, chính sách "không ghi đè ảnh đã có", nguồn ảnh, và báo cáo từng dòng.

---

## 7. Các vấn đề phát hiện

| ID | Mức | Vấn đề | Bằng chứng | Có trên `main`? |
|---|---|---|---|---|
| C1 | **Critical** | "Simulate AI Scan" ghi một món cố định (tên, giá, ảnh Unsplash, "98%") vào thực đơn thật của quán được chọn; giao diện giả là đã nhận diện bằng AI | Admin `src/app/menu/page.tsx:286-316, 810-838` | Có; chưa có PR sửa |
| H1 | High | Core vẫn ghi URL Unsplash vào `menu_items.image` khi tạo món không có ảnh; Admin cũng gửi URL Unsplash. Ảnh stock thành dữ liệu thật | BE `restaurants.service.ts:522-524`; Admin `menu/page.tsx:379` | Có; **đã sửa trong BE #53 + Admin #6, chưa merge** |
| H2 | High | File upload nằm trên đĩa local của container, không có volume. Trên Render (khả năng cao là filesystem không bền) ảnh có thể mất sau redeploy hoặc restart. Chưa xác minh runtime | `avatar-upload.util.ts:6-7`; `docker-compose.yml` (không volume cho `core-service`); Core `Dockerfile:16, 32` | Có |
| H3 | High | 9 avatar người dùng được commit vào repo BE và đóng vào Docker image; `.gitignore` không loại `uploads/` | BE `uploads/avatars/*` | Có |
| H4 | High | Không có metadata nguồn ảnh (owner/admin/import/demo, URL gốc, trạng thái xác minh). Không thể audit hay dọn dữ liệu ảnh một cách chính xác | `restaurant.schema.ts`, `menu-item.schema.ts` | Có |
| M1 | Medium | `avatarUrl` và `image` chỉ được kiểm tra `@IsString()`: nhận mọi chuỗi (không phải URL, `http:`, host tuỳ ý). Web `next/image` chỉ nhận 4 host, nên URL hợp lệ nhưng khác host có thể làm hỏng thẻ quán | `create-restaurant.dto.ts:85-87`; `create-menu-item.dto.ts:25-27`; FE `next.config.mjs` | Có |
| M2 | Medium | Client hiển thị picsum/Unsplash khi không có ảnh, nên ảnh stock trông như ảnh của quán (Web quán + món, Mobile quán, Admin) | FE `RestaurantCard.tsx:78`, `restaurant/[id]/page.tsx:51, 77`; Mobile 6 vị trí (mục 4.2); Admin `menu/page.tsx:549`, `restaurants/page.tsx:444, 689` | Có |
| M3 | Medium | Import món chạy lại sẽ `$set` ghi đè ảnh (và dữ liệu owner đã sửa), kể cả ghi `''` khi nguồn không có ảnh | `food-dataset.pipeline.ts:360-375` | Có |
| M4 | Medium | Ingestion không kiểm tra URL ảnh truy cập được hay đúng loại; loại trùng theo chuỗi URL, không theo ảnh | `ingestion.normalizer.ts:475-488, 552-575`; `dish-ingestion.normalizer.ts:146-185` | Có |
| M5 | Medium | Upload avatar không xoá ảnh cũ; upload và lưu profile là 2 request riêng nên có file mồ côi | `auth.controller.ts:160-171`; FE `profile/page.tsx:176-195` | Có |
| M6 | Medium | URL avatar được tạo từ `PUBLIC_GATEWAY_URL`, mặc định `http://localhost:8080`. Thiếu biến này trên bản deploy thì URL lưu vào DB sẽ hỏng. Chưa xác minh cấu hình Render | `auth.controller.ts:165-167` | Có |
| M7 | Medium | Mobile "AI Nutri" là mô phỏng với kết quả cố định, không có nhãn demo | Mobile `src/app/ai-nutri.tsx:15-57` | Có |
| L1 | Low | `reviews.images[]` nhận chuỗi tuỳ ý; không có endpoint upload ảnh review | `create-review.dto.ts:47-50` | Có |
| L2 | Low | Mobile dùng RN `Image`, không có `onError`, cache policy hay ảnh theo kích thước; Admin dùng `<img>` thô | Mobile mục 4.2; Admin `menu/page.tsx:548` | Có |
| L3 | Low | `next.config.mjs` cho phép `res.cloudinary.com` với chú thích "ảnh thật lưu trên Cloudinary", nhưng không có code Cloudinary. Cấu hình gây hiểu nhầm về kiến trúc | FE `next.config.mjs` | Có |
| L4 | Low | Search-by-image chỉ kiểm tra MIME do client khai báo, không kiểm tra magic bytes; AI không giới hạn số pixel | BE `restaurants.controller.ts:106-125`; AI `vision_service.py:82-83` | Có |
| L5 | Low | Ảnh thật phụ thuộc hotlink CDN ShopeeFood (không lưu bản sao); 3 quán dùng chung 1 ảnh | Docs #6 `RESTAURANT_IMAGE_DATA_AUDIT.md` | Dữ liệu |

---

## 8. Bằng chứng (tóm tắt đường dẫn)

Đường dẫn và số dòng theo commit `main` ở mục 0.

- **BE**
  - `apps/core-service/src/auth/auth.controller.ts:124-171`
  - `apps/core-service/src/auth/avatar-upload.util.ts:6-147`
  - `apps/core-service/src/main.ts:28-31`
  - `nginx/nginx.conf:176-179`
  - `apps/core-service/src/restaurants/restaurants.controller.ts:95-125, 260-300, 416-421`
  - `apps/core-service/src/restaurants/restaurants.service.ts:491-574, 749-820, 1301-1317`
  - `apps/core-service/src/restaurants/ai-integration.util.ts:40-54`
  - `apps/core-service/src/restaurants/schemas/restaurant.schema.ts:65, 113-158`
  - `apps/core-service/src/restaurants/schemas/menu-item.schema.ts:24-75`
  - `apps/core-service/src/restaurants/dto/create-restaurant.dto.ts:85-87`
  - `apps/core-service/src/restaurants/dto/create-menu-item.dto.ts:25-27`
  - `apps/core-service/src/reviews/dto/create-review.dto.ts:47-50`
  - `apps/core-service/src/auth/dto/update-profile.dto.ts:42-45`
  - `libs/shared/src/ingestion/ingestion.normalizer.ts:475-488, 552-575`
  - `libs/shared/src/ingestion/dish-ingestion.normalizer.ts:146-185`
  - `libs/shared/src/ingestion/food-dataset.pipeline.ts:241-401`
  - `libs/shared/src/ingestion/ingestion.pipeline.ts:453, 646-653`
  - `libs/shared/src/ingestion/ingestion.cli.ts:18-119`
  - `libs/shared/src/seeding/demo-seeder.ts:628-1024`
  - `uploads/avatars/` (9 file)
  - `docker-compose.yml`
  - `apps/core-service/Dockerfile:16, 32`
- **Admin FE**
  - `src/app/menu/page.tsx:286-326, 379-380, 546-554, 750-759, 810-847`
  - `src/app/restaurants/page.tsx:259-275, 444, 689`
  - `src/app/page.tsx:414-415`
  - `src/shared/lib/auth.ts:16-21, 38-49`
- **Web FE**
  - `next.config.mjs`
  - `src/components/features/restaurant/RestaurantCard.tsx:78-113`
  - `src/app/(main)/restaurant/[id]/page.tsx:51, 77, 110-114`
  - `src/components/features/restaurant/RestaurantMenu.tsx:179-200`
  - `src/components/features/restaurant/CollectionsSlider.tsx:53-54`
  - `src/components/layout/ImageSearchModal.tsx:44-78`
  - `src/lib/api/profile.api.ts:19`
  - `src/lib/api/restaurant.api.ts:90`
- **Mobile**
  - `package.json`
  - `src/app/(tabs)/index.tsx:327, 429`
  - `src/app/(tabs)/explore.tsx:183`
  - `src/app/ai-assistant.tsx:434`
  - `src/app/favorites.tsx:355`
  - `src/app/restaurant/[id].tsx:100, 292-294`
  - `src/app/ai-nutri.tsx:15-57`
- **AI**
  - `app/api/v1/vision.py:7-9`
  - `app/core/vision_service.py:14-140`
  - `data.yaml`

---

## 9. Những phần chưa thể xác minh

| Nội dung | Lý do |
|---|---|
| Số món trong DB thật đang chứa URL Unsplash; phân bố host của `avatarUrl`; số quán không có ảnh | Chưa có DB user Atlas chỉ đọc (biến `ATLAS_READONLY_URI` chưa được cấp). Không dùng credential khác |
| Avatar có thật sự mất sau redeploy trên Render không; Render có persistent disk không | Không có quyền xem cấu hình Render; không probe để kiểm tra |
| `PUBLIC_GATEWAY_URL` trên bản deploy | Như trên |
| Hành vi thực tế của `next/image` với host lạ trên bản deploy Web | Không chạy ứng dụng; kết luận dựa trên cấu hình |
| Hiển thị trên thiết bị Mobile thật (cache, ảnh lỗi) | Không chạy ứng dụng |
| CDN ShopeeFood còn cho hotlink lâu dài | Chỉ có kết quả HEAD/GET ngày 2026-12-08 (Docs #6) |
| Model YOLO trên Modal có giống `best.pt` trong repo không | Không được phép probe Modal |
| Admin "Simulate AI Scan" đã từng được dùng trên DB thật chưa | Cần Atlas chỉ đọc (tìm món tên "Sườn nướng tảng xốt BBQ" với ảnh `photo-1544025162-…`) |

---

## 10. Kiến trúc đề xuất (phù hợp với hệ thống hiện tại)

Nguyên tắc: **giữ contract hiện tại** (một chuỗi URL `avatarUrl` cho quán, `image` cho món; rỗng `''` khi không có ảnh). Không thêm `images[]` khi chưa có yêu cầu gallery. Không tự chọn nhà cung cấp lưu trữ.

1. **Dữ liệu trung thực trước.** Không lưu placeholder (BE #53, Admin #6). Bỏ hoặc gắn nhãn rõ các luồng giả (Simulate AI Scan, AI Nutri). Client hiển thị placeholder trung tính ("Chưa có ảnh"), không dùng ảnh stock.
2. **Kiểm tra URL ảnh ở BE (một chỗ dùng chung).** Một hàm validate dùng cho `avatarUrl`, `image`, `reviews.images`: bắt buộc `https`, không có credential, giới hạn độ dài, tuỳ chọn allowlist host đồng bộ với `remotePatterns` của Web. Tái sử dụng logic sẵn có của `normalizeDishImageUrl`.
3. **Metadata nguồn ảnh (cần duyệt vì đổi schema).** Thêm các trường tuỳ chọn, không phá contract, ví dụ:
   - `imageSource`: `owner | admin | import | demo`;
   - `imageSourceUrl`: URL gốc khi import;
   - `imageUpdatedBy`, `imageUpdatedAt`;
   - `imageVerifiedAt`.

   Áp dụng cho cả quán và món. Tài liệu chưa có trường cũ thì coi là "không rõ nguồn".
4. **Công cụ import ảnh (CLI, BE `libs/shared/src/ingestion`).**
   - Đầu vào là manifest (CSV/JSON). Mỗi dòng có: khoá quán (`_id` hoặc `externalSource + externalSourceId`), khoá món tuỳ chọn, URL, nguồn, ghi chú bản quyền.
   - Mặc định dry-run.
   - Với mỗi URL: GET có timeout, kiểm tra `Content-Type`, giới hạn dung lượng, đọc magic bytes (tái sử dụng `hasValidImageMagicBytes`).
   - Loại trùng theo SHA-256 nội dung ảnh, đồng thời chuẩn hoá hậu tố `@resize_…`.
   - Chính sách mặc định: **chỉ ghi khi ảnh hiện tại rỗng**. Muốn ghi đè phải có cờ riêng, và giá trị cũ được lưu vào báo cáo để rollback.
   - Báo cáo JSON từng dòng: `ok`, `skipped_existing`, `invalid_url`, `http_error`, `not_image`, `duplicate`, `not_found`.
   - Có `ingestionBatchId`.
5. **Upload file cho quán và món (sau khi người dùng chọn nơi lưu trữ).**
   - Một interface `ImageStorage` (`put`, `delete`, `publicUrl`) trong Core, với 2 lựa chọn triển khai do người dùng quyết định: object storage bên ngoài, hoặc ổ đĩa bền vững gắn vào Core.
   - Endpoint `POST /restaurants/:id/image` và `POST /restaurants/menu/:menuId/image`, tái sử dụng kiểm tra MIME, magic bytes và dung lượng của avatar.
   - Thứ tự xử lý: upload xong mới cập nhật DB. Nếu cập nhật DB lỗi thì xoá file vừa upload. Thay ảnh thì xoá ảnh cũ sau khi DB cập nhật thành công.
   - Quyền giữ như route sửa món hiện tại (`admin`, `owner` + `assertRestaurantOwnership`).
6. **Client.** Admin: chọn file, preview, báo lỗi, xoá ảnh (gửi `''`). Web và Mobile: placeholder trung tính, `onError` về placeholder; Mobile cân nhắc `expo-image` để có cache.

---

## 11. Roadmap triển khai (mỗi giai đoạn tối đa một repo code)

| Giai đoạn | Repo | Nội dung | Điều kiện bắt đầu |
|---|---|---|---|
| 0 | – | Người dùng review/merge BE #53, Admin #6, Docs #6; cấp DB user Atlas chỉ đọc | – |
| 1 | Admin-FE | Bỏ hoặc gắn nhãn demo "Simulate AI Scan" (không ghi DB, hoặc chỉ điền form để admin tự sửa trước khi lưu). Bỏ tag mặc định `['Hot']` | Sau khi Admin #6 merge (cùng file `menu/page.tsx`) |
| 2 | BE | Validate URL ảnh cho `avatarUrl`, `image`, `reviews.images`; `updateMenuItem` dùng cùng helper với `createMenuItem` | Sau khi BE #53 merge |
| 3 | BE | Gỡ `uploads/avatars/` khỏi repo và image Docker, thêm `.gitignore`; cảnh báo khi thiếu `PUBLIC_GATEWAY_URL` ở production | Người dùng đồng ý (không rewrite history nếu chưa được phép) |
| 4 | Docs → BE | Thiết kế metadata nguồn ảnh, viết vào Docs trước, rồi mới làm PR schema BE (trường tuỳ chọn, không migration bắt buộc) | Người dùng duyệt thiết kế |
| 5 | BE | CLI import ảnh: dry-run, kiểm tra URL, loại trùng theo SHA-256, không ghi đè, báo cáo từng dòng; sửa `food-dataset.pipeline` để không ghi đè ảnh đã có | Sau giai đoạn 2 và 4; có manifest ảnh thật do nhóm cung cấp |
| 6 | – | Chạy dry-run trên dữ liệu thật (Atlas chỉ đọc), người dùng duyệt báo cáo, rồi mới apply | Người dùng cho phép ghi |
| 7 | BE | Upload file quán/món với `ImageStorage` | Người dùng chọn nơi lưu trữ |
| 8a / 8b / 8c | Admin-FE / FE / Mobile | Admin: UI upload + preview. Web và Mobile: placeholder trung tính + `onError`. Mỗi repo một PR | Sau giai đoạn 7 (Admin); 8b và 8c có thể làm sau giai đoạn 0 |
| 9 | Mobile | Gắn nhãn demo cho "AI Nutri" hoặc nối với `search-by-image` thật | Quyết định sản phẩm |

---

## 12. Checklist nghiệm thu

Audit này:

- [x] Đã kiểm tra 6 repo trên `main`, ghi rõ commit
- [x] Phân biệt code trên `main` với code trong PR #53 / #6
- [x] Không suy đoán nhà cung cấp lưu trữ (không tìm thấy SDK nào; Cloudinary chỉ có trong `remotePatterns`)
- [x] Có file/dòng cho mọi kết luận quan trọng
- [x] Liệt kê phần chưa xác minh và lý do
- [x] Không sửa code nghiệp vụ, schema, DB; không upload hay xoá ảnh; không deploy; không in secret

Cho các giai đoạn tiếp theo (mỗi PR):

- [ ] Có test viết trước, chạy fail trên `main`, pass sau khi sửa; có mutation test cho logic chính
- [ ] Không ghi URL placeholder hay stock vào DB (kiểm tra bằng test service và test form)
- [ ] URL ảnh không hợp lệ bị từ chối với 400 và thông báo rõ ràng
- [ ] Import: dry-run mặc định; chạy lại 2 lần cho cùng kết quả; không ghi đè ảnh đã có nếu không có cờ; báo cáo từng dòng; rollback được bằng báo cáo
- [ ] Upload: magic bytes, giới hạn dung lượng; DB lỗi thì không còn file mồ côi; thay ảnh thì ảnh cũ bị xoá; owner không sửa được ảnh quán khác
- [ ] Client: không còn picsum/Unsplash làm fallback dữ liệu; ảnh lỗi hiện placeholder trung tính
- [ ] CI xanh; mỗi PR chỉ một repo; người dùng review và tự merge
