# Nhật ký phiên: Image Data Integrity (2026-12-06 → 2026-12-08)

Tiếp nối `2026-12-06-MOBILE-CONNECTIVITY.md` (phiên 9–13). File này ghi phiên 14, 15 và 16.

## 1. Phiên 14 (2026-12-06, ~09:02 UTC): khôi phục, chỉ lập kế hoạch
- Người dùng yêu cầu chỉ khôi phục ngữ cảnh, không sửa code.
- GitHub mới hơn handoff: **người dùng đã merge Mobile #6 (`5019d76`) và BE #52 (`11ff293`) lúc 09:00 UTC**, 0 review chính thức. CI BE `main` success; Mobile Quality success, E2E của `main` lúc đó còn đang chạy.
- Mọi clone và worktree sạch. Ref tracking `origin/docs/m13-3-session-handoff` cũ (các lần push trước đi qua URL sạch), nhưng HEAD local = head PR #5 (`913c5ac`).
- Đề xuất: cập nhật handoff, kiểm tra Planning trên Render, BE `jwt.strategy` 503 (câu hỏi 23). Người dùng chưa trả lời; không thực hiện.

## 2. Phiên 15 (2026-12-08): khôi phục
- GitHub gần như không đổi so với phiên 14. E2E Mobile `main` `5019d76` đã **success**. Backup MongoDB theo lịch và restore drill hằng tuần của BE vẫn **failure** (lần gần nhất 2026-12-08 06:21 UTC).
- Clone Mobile chính đang ở `main` local `91e55ee` (người dùng tự chuyển; Claude không chuyển nhánh clone chính).
- Người dùng giao task "Audit & fix restaurant image data loss" (178 quán Cluster01).

## 3. Phiên 15: audit ảnh, giai đoạn 1 (chỉ đọc)
- Docker không chạy. Script `scripts/ingestion/extract-cluster01-restaurants.sh` của repo cần Docker, nên tự viết parser Node đọc thẳng file mongodump archive (gzip, magic `0x8199e26d`), dùng gói `bson` trong `node_modules` của BE. Không cần Mongo server. Script nằm trong scratchpad của phiên, không commit.
- Archive `KLTN-123-GastroWise-BE/temp/source/Cluster01.archive.gz` (bản sao: `~/Downloads/GastroWise-Backup/`), SHA khớp M10.2.4. Số bản ghi khớp inventory cũ: restaurants 178, reviews 761, menu_items 0 (namespace có trong header nhưng không có tài liệu).
- Kết quả:
  - 178/178 quán chỉ có `avatarUrl` (1 ảnh); không có `images[]`, `PictureModel`, `MobileImageUrl`, `FullSizeImageUrl`;
  - `restaurants.normalized.json`: 178/178 `avatarUrl` trùng nguồn; báo cáo apply: 178 insert vào `gastro_core_test`, 0 reject;
  - 176 asset duy nhất; HEAD/GET tuần tự (nghỉ 150 ms): thumbnail và bản gốc đều 200 `image/*` (174 jpeg, 2 png);
  - 3 quán dùng chung 1 ảnh: `293458`, `32082`, `222302`;
  - raw Foody 12 quán: mỗi quán 1 ảnh ở 2–4 kích cỡ; 0 trùng ID với Cluster01; 2 trùng tên, có cùng ảnh;
  - `cluster01_gastrowise_restaurants` là nhãn provenance, không phải collection.
- Phát hiện thiết kế: `ingestion.pipeline.ts` không ghi `images`; `extractImages()` loại trùng theo URL, không theo ảnh; Core tạo ảnh picsum trong response và lưu ảnh Unsplash khi owner tạo món.
- Kết luận báo cáo cho người dùng: **không có ảnh bị mất**. Không tạo branch.

## 4. Phiên 15: task B + C (người dùng chọn)
Phạm vi: B = bỏ ảnh placeholder; C = lưu báo cáo audit; Atlas chỉ đọc bằng DB user riêng. Không làm `images[]`, không backfill.

### 4.1 Atlas
Không có thông tin kết nối read-only (không có biến môi trường nào chứa `atlas`/`mongo` trong shell). **Dừng phần Atlas** như yêu cầu; không đọc `.env` để tìm credential khác.

### 4.2 Rà placeholder
`git grep` `picsum|unsplash|placeholder|…` trên BE `main` `11ff293` (bỏ spec và md):
- `restaurants.service.ts:524` (createMenuItem, ghi Unsplash vào DB);
- `restaurants.service.ts:1312/1317` (mapper, picsum);
- `reviews.service.ts:330–370` (`generateFallbackReviews`: 5 review giả kèm avatar);
- `demo-seeder.ts:651` (demo, `isDemo`);
- fixtures ingestion;
- cây `src/` cũ (cùng 3 chỗ).

Planning chỉ chuyền `featured_image`, không bịa. AI `main` `9932854` không có URL ảnh giả.

### 4.3 Rà client (fetch `main` qua URL sạch)
FE `d61ae37`, Admin `ae89789`, Mobile `5019d76`.
- Mọi chỗ hiển thị ảnh quán đều dùng `x || fallback`; ảnh món ở Web và Mobile được ẩn khi rỗng. **(Phiên 16 sửa lại: sai với Web. `restaurant/[id]/page.tsx:77` điền ảnh Unsplash trước khi truyền xuống `RestaurantMenu`; chỉ Mobile ẩn thật. Xem mục 6.2.)**
- Lần fetch đầu tiên sai vì zsh không tách `$p` (`set -- $p`), nên `FETCH_HEAD` có thể cũ; đã fetch lại đúng trước khi kết luận.
- Phát hiện thêm: **Admin `src/app/menu/page.tsx:379` gửi URL Unsplash khi lưu món không có ảnh** (ghi vào DB); "Simulate AI Scan" lưu một món cố định; tag mặc định `['Hot']`.
- `next/image` của Web chỉ nhận host trong `remotePatterns` (unsplash, cloudinary, `*.img.susercontent.com`, picsum).

### 4.4 BE PR #53
- Worktree `wt-be-image-integrity` từ BE `main` `11ff293` (fetch qua URL sạch); `node_modules` symlink, lockfile giống nhau.
- Viết spec trước: `restaurants.image-integrity.spec.ts` (15 test). Lần chạy đầu 15/15 fail vì constructor bắt buộc `INTERNAL_AI_KEY` (lỗi setup); thêm key test giống các spec khác, chạy lại trên code `main`: **11 fail / 4 pass**.
- Sửa: helper `firstRealImageUrl(...)`, mapper trả `''`, `createMenuItem` lưu `''`. Spec **15/15**.
- Mutation: picsum cho `coverImage` → 7 fail; ảnh mặc định món (host khác) → 3 fail; bỏ xử lý khoảng trắng → 4 fail. Đã khôi phục file và kiểm `diff`.
- `test:microservices` **529/529** (55 suite); tsc sạch; `build:shared` + `build:all` OK; prettier: spec sạch, service 9 hunk có sẵn trên `main`, không thêm; eslint service 490 → 483 (có sẵn), spec 40 (mức `no-unsafe-*` như spec hiện có; CI lint advisory).
- Commit `5240d02`, push qua URL sạch, [PR #53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53); CI success, `CLEAN`.

### 4.5 Admin PR #6
- Worktree `wt-admin-image-integrity` từ Admin `main` `ae89789`; `node_modules` symlink.
- Test trước: `menu-item-image.test.ts` (7 test). Chạy trước khi có helper: TS2307 (chưa có module).
- Helper `normalizeMenuItemImage`, `page.tsx` +2/−1, thêm helper vào `tsconfig.test.json`.
- `npm test` **42/42**; mutation (trả lại URL stock) → 5 fail; `tsc --noEmit` sạch; eslint 1 warning giống `main`; `npm run build` OK.
- Lần chạy test đầu tiên không đọc được kết quả vì grep sai định dạng output của `node --test`; đã đọc lại bằng `tail`.
- Commit `796c3e1`, [PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6); CI success, `CLEAN`.

### 4.6 Docs PR #6
- Lệnh đầu tiên lấy thông tin Docs bị auto mode chặn ("Unsanctioned Communication"): lệnh có in remote URL của `origin` (đã che) và fetch qua `origin`. Làm lại bằng fetch qua URL sạch, không in remote.
- Worktree `wt-docs-image-integrity` từ Docs `main` `74d7ea5`; thêm `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md`.
- Commit `b3e5ad2`, [Docs PR #6](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/6). Repo Docs không có CI.

## 5. Phiên 15: bàn giao (audit 09:18 UTC 2026-12-08)
- `main`: BE `11ff293`, FE `d61ae37`, Admin `ae89789`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở:
  - BE #53 `5240d02` (`CLEAN`, CI xanh, 0 review);
  - Admin #6 `796c3e1` (`CLEAN`, CI xanh, 0 review);
  - Docs #6 `b3e5ad2` (`CLEAN`);
  - Docs #5 (nhánh handoff, `CLEAN`);
  - Docs #4 `8258316`;
  - AI #6 `bdc21f8` (draft, `UNSTABLE`).
- Local: 6 clone chính và 14 worktree (mới: `wt-be-image-integrity`, `wt-admin-image-integrity`, `wt-docs-image-integrity`) đều sạch. HEAD local trùng head PR. Không có thay đổi chưa commit hay chưa push.
- Credential plaintext vẫn nằm trong `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI); kiểm tra bằng regex, không in giá trị. **Cần thu hồi token.**
- Không merge, không ghi Atlas, không Docker up, không Render/Modal/EAS.
- Dang dở:
  - review/merge BE #53, Admin #6, Docs #6;
  - Atlas chỉ đọc (chờ thông tin kết nối);
  - review giả, Simulate AI Scan, fallback hiển thị ở client, dữ liệu giả khác trong DTO (cần quyết định sản phẩm);
  - các việc cũ: câu hỏi 23, 24, 20, 14, 26–28; AI #6; Phase D; backup MongoDB fail.

## 6. Phiên 16 (2026-12-08, ~09:20–09:35 UTC)

### 6.1 Khôi phục (chỉ lập kế hoạch)
- GitHub giống bàn giao phiên 15: không merge, không review mới. `main`: BE `11ff293`, FE `d61ae37`, Admin `ae89789`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- Các clone và worktree sạch. Ref tracking `origin/docs/m13-3-session-handoff` vẫn cũ (push qua URL sạch), nhưng HEAD local = head PR #5 (`833a328`).
- Biến `ATLAS_READONLY_URI` chưa được đặt (chỉ kiểm tra có hay không, không in giá trị).
- Phát hiện khi đọc code: `reviews.service.ts:291` trả 5 review giả cho cả slug quán **không tồn tại**.
- Đề xuất BE PR bỏ review giả (câu hỏi 30). Người dùng chưa trả lời mà giao task khác.

### 6.2 Audit kiến trúc upload và import ảnh (chỉ đọc)
- Lần đầu gọi `gh pr list` cho BE/FE/Admin/Mobile bằng owner `thienthiencute` thì lỗi "Could not resolve". Owner đúng là `maanxx`, lấy bằng `gh repo view --json nameWithOwner` (không in remote URL).
- Fetch `main` 6 repo qua `https://github.com/<owner>/<repo>.git` vào ref local tạm `refs/audit/main`, đọc bằng `git show`/`git grep`, không checkout; đã xoá ref tạm cuối phiên.
- Gặp lỗi zsh: `$R:apps/...` bị hiểu là modifier `:a`; sửa bằng `"${R}:path"`.
- Kết quả chính (chi tiết và số dòng trong báo cáo):
  - chưa có upload ảnh quán hay món; upload file duy nhất là avatar, lưu đĩa local, không volume, URL dựa vào `PUBLIC_GATEWAY_URL` (mặc định `localhost`);
  - không có SDK lưu trữ ngoài; Web `remotePatterns` có `res.cloudinary.com` nhưng không có code Cloudinary;
  - 9 avatar người dùng được commit trong `uploads/avatars/` của BE;
  - Admin "Simulate AI Scan" ghi món cố định vào thực đơn thật (Critical);
  - Web điền Unsplash cho ảnh món rỗng ở `restaurant/[id]/page.tsx:77`, nên kết luận phiên 15 "Web ẩn ảnh món khi rỗng" là **sai**;
  - Mobile: không có chọn ảnh hay upload; "AI Nutri" là mô phỏng;
  - AI không đọc ảnh từ DB; search-by-image nối quán theo tên món;
  - ingestion có dry-run và upsert idempotent nhưng không kiểm tra URL ảnh, loại trùng theo chuỗi URL, và ghi đè ảnh món khi chạy lại.
- Tạo worktree `wt-docs-upload-audit` từ Docs `main`, nhánh `audit/image-upload-import-architecture`, file `docs/audit/IMAGE_UPLOAD_IMPORT_ARCHITECTURE_AUDIT.md`. Quét secret: không có.
- Commit `2bc13de` `[docs]: thien audit image upload import architecture` (convention theo yêu cầu task); push qua URL sạch; [Docs PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/7), `MERGEABLE`, không có CI.
- Không chạy test (chỉ tài liệu). Không sửa repo code, không ghi DB, không deploy.

## 7. Phiên 16: bàn giao (audit 09:35 UTC 2026-12-08)
- `main` không đổi (xem 6.1).
- PR mở:
  - BE #53 `5240d02`;
  - Admin #6 `796c3e1`;
  - Docs #4 `8258316`, #5 (nhánh này), #6 `b3e5ad2`, #7 `2bc13de`;
  - AI #6 `bdc21f8` (draft).
  Tất cả `MERGEABLE`, 0 review.
- Local: 6 clone chính và 15 worktree sạch; HEAD trùng head PR; không có gì chưa push.
- Credential plaintext vẫn nằm trong `origin` của BE, FE, Admin-FE, Mobile, AI (kiểm tra bằng regex, không in). Docs sạch. **Cần thu hồi token.**
- Backup MongoDB theo lịch và restore drill vẫn fail (lần gần nhất 06:21 UTC).
- Dang dở:
  - review/merge các PR trên;
  - chọn task code tiếp (câu hỏi 37);
  - Atlas chỉ đọc (29);
  - quyết định lưu trữ ảnh, metadata, avatar trong Git (38–40);
  - AI Nutri (41);
  - các việc cũ.
