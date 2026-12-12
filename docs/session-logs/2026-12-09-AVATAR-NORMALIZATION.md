# Nhật ký phiên: Restaurant Avatar Normalization (2026-12-09)

Phiên 18. Gồm: khôi phục ngữ cảnh (chỉ đọc), task chuẩn hoá ảnh đại diện nhà hàng (khảo sát, quyết định, công cụ), và bàn giao.

## 1. Khôi phục (chỉ đọc)

- GitHub giống hệt cuối phiên 17 (handoff `bcebc87`): không merge, không review, không comment mới.
  - `main`: BE `7895336`, FE `d61ae37`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
  - PR mở: Docs #4–#8 (0 review); AI #6 draft, CI đỏ.
- 6 clone, 16 worktree sạch; HEAD local = HEAD PR trên GitHub.
- `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI) **vẫn chứa credential nhúng** (kiểm bằng regex đếm, không in giá trị). Chưa biết token đã thu hồi chưa (câu hỏi 51).
- Xác nhận trên `main` các lỗi còn tồn tại: Admin "Simulate AI Scan" (`src/app/menu/page.tsx:286-318`, nút dòng 818); mapper BE bịa trường (`restaurants.service.ts:1316-1339`); `generateFallbackReviews` (`reviews.service.ts:291, 315`); AI `app/db/mongo.py:311` `find({})`.
- Đề xuất lúc đó: Admin bỏ "Simulate AI Scan" (Q37). Người dùng không chọn; giao task mới bên dưới.

## 2. Task: chuẩn hoá ảnh đại diện nhà hàng

**Yêu cầu của người dùng (tóm tắt):** mỗi nhà hàng có ảnh đại diện phù hợp với món đặc trưng hoặc loại hình ẩm thực. Ví dụ "Súp Hàu Cô Chi" phải là ảnh súp hàu. Chỉ cập nhật document đã xác minh được ảnh; chỉ sửa `avatarUrl`, giữ URL cũ trong `rawPreserved.avatarUrl`. Có backup, manifest, dry-run, rollback. Không ghi Atlas trước khi dry-run được duyệt. Không sửa Docs repo trong task này (bàn giao vẫn cập nhật Docs theo quy trình handoff). Commit `[feat]: thien ...`, không merge.

### 2.1 Khảo sát (chỉ đọc, offline)

- **Cấu hình Atlas** (từ `.env` của BE và AI; chỉ in tên biến, nhãn host và tên DB): cluster `cluster01`, database `gastrowise`, collection `restaurants`. URI có credential nhúng, nhiều khả năng có quyền ghi. **Chưa kết nối Atlas.**
- **Dữ liệu dùng để khảo sát:** `KLTN-123-GastroWise-BE/.temp/extracted/cluster01/restaurants.raw.json` (178 quán, trích từ `temp/source/Cluster01.archive.gz`). Bản này **không có** `rawPreserved`; bản chuẩn hoá (`.temp/normalized/...`) có `rawPreserved.avatarUrl` và cả 178 ở `status: closed`. Chưa biết Atlas thật chứa bản nào.
- **HTTP:** 178/178 URL trả 200 (`down-vn.img.susercontent.com`). Không có ảnh hỏng hay rỗng.
- **Xem trực tiếp cả 178 ảnh** (tải thumbnail vào scratchpad, ghép lưới bằng `sharp` từ `node_modules` của Admin, xem từng lưới):

| Nhóm | Số quán | Index (thứ tự trong raw.json) |
|---|---|---|
| Ảnh món thật, khớp tên quán | 146 | còn lại |
| **Logo mặc định ShopeeFood/NowFood** | **17** | 8, 37, 39, 50, 52, 57, 58, 64, 65, 71, 72, 112, 124, 132, 136, 139, 142 |
| **Ảnh lệch tên** | **2** | 1 (Súp Hàu Cô Chi: ảnh hủ tíu bò viên), 61 (Thiên Trù: logo một quán cà phê khác) |
| Nghi lệch / ảnh stock chung | 2 | 38 (Nai - Trà Sữa), 53 (Quán Chay 334, ảnh chữ "VEGAN") |
| Ảnh không gian/mặt tiền thật | 7 | 68, 95, 103, 109, 114, 134, 176 |
| Chỉ có logo thương hiệu thật | 4 | 127, 165, 166, 167 |

- **Sửa nhận định phiên 15:** phiên 15 nói chỉ 3 quán dùng chung một ảnh. Thực tế có 17 quán mang logo mặc định, mỗi quán một URL riêng, nên đếm trùng URL không phát hiện được.
- **`tags` không dùng được** để chọn ảnh: là tab danh mục lúc crawl (khoảng 25 quán mỗi tab), gán sai nhiều ("Quán Ốc 85" bị gắn `MÓN LẨU`, "Ăn Vặt Mai" bị gắn `ĐỒ CHAY`). Chọn ảnh theo `tenQuan`.
- **Lưu trữ:** `AGENTS.md` của Admin quy định Cloudinary; Web `next.config.mjs` đã cho phép `res.cloudinary.com`. Không repo nào có SDK hay biến môi trường Cloudinary.
- **API:** `mapRestaurantToDTO` trả `avatarUrl` qua `firstRealImageUrl` (chuỗi bất kỳ không rỗng), nên URL Cloudinary đi qua không cần sửa Core.

**21 quán cần xử lý** (16 có thể tìm ảnh, 5 phải kiểm tra thủ công):

| idx | `_id` | Tên quán | Nhóm | Món mục tiêu |
|---|---|---|---|---|
| 1 | `6a7d8da3c8148b897824b113` | Súp Hàu Cô Chi | lệch | súp hàu |
| 8 | `6a7d8da3c8148b897824b11a` | Như - Lạp Xưởng Miền Tây | logo | lạp xưởng |
| 37 | `6a7d8da3c8148b897824b137` | Ry's Coffee - Cà Phê, Điểm Tâm | logo | cà phê |
| 38 | `6a7d8da3c8148b897824b138` | Nai - Trà Sữa | nghi lệch | trà sữa |
| 39 | `6a7d8da3c8148b897824b139` | Cafe 280A - Cà Phê | logo | cà phê phin |
| 50 | `6a7d8da3c8148b897824b144` | Cháo Trắng Cháo Đậu 17 | logo | cháo trắng |
| 52 | `6a7d8da3c8148b897824b146` | Lẩu Chay Thanh Đạm | logo | lẩu chay |
| 53 | `6a7d8da3c8148b897824b147` | Quán Chay 334 - Hủ Tíu & Cơm Chay | nghi lệch | hủ tíu/cơm chay |
| 57 | `6a7d8da3c8148b897824b14b` | HATU NUTS - Ngũ Cốc Dinh Dưỡng | logo | ngũ cốc, hạt |
| 58 | `6a7d8da3c8148b897824b14c` | Vitamins - Juice & Food | logo | nước ép |
| 61 | `6a7d8da3c8148b897824b14f` | Thiên Trù - Đồ Ăn Vặt Chay | lệch | **thủ công** (tên không nêu món) |
| 64 | `6a7d8da3c8148b897824b152` | Hebekery - Ngũ Cốc Granola | logo | granola |
| 65 | `6a7d8da3c8148b897824b153` | MEO Food & Drinks | logo | **thủ công** (menu hỗn hợp) |
| 71 | `6a7d8da3c8148b897824b159` | KaKa Veggie Delite - Smoothies | logo | smoothie |
| 72 | `6a7d8da3c8148b897824b15a` | Ăn Vặt Mai | logo | **thủ công** |
| 112 | `6a7d8da3c8148b897824b182` | Quán Ốc 85 | logo | ốc |
| 124 | `6a7d8da3c8148b897824b18e` | Lilliput Family Restaurant | logo | **thủ công** |
| 132 | `6a7d8da3c8148b897824b196` | 7'PM - Pasta Moment | logo | pasta |
| 136 | `6a7d8da3c8148b897824b19a` | Bắp Foods - Chuyên Pizza | logo | pizza |
| 139 | `6a7d8da3c8148b897824b19d` | KOKO - Ăn Vặt | logo | **thủ công** |
| 142 | `6a7d8da3c8148b897824b1a0` | Dafernando & Mr Ya Bon - Phô Mai, Thịt | logo | phô mai & thịt nguội |

`_id` lấy từ bản dump Cluster01; cần đối chiếu lại với Atlas bằng `survey`.

### 2.2 Quyết định của người dùng (2026-12-09)

| Câu hỏi | Quyết định |
|---|---|
| Phạm vi | Chỉ 21 quán (17 logo + 4 lệch/nghi lệch); giữ ảnh thật của các quán khác |
| Lưu trữ | Cloudinary gói Free; người dùng đặt `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` làm biến môi trường; không phát sinh phí |
| Nguồn ảnh | Chỉ Pexels, Unsplash, CC0 (không dùng Wikimedia CC BY/BY-SA vì app không có chỗ ghi công) |
| Atlas | Hai URI qua biến môi trường: `ATLAS_READONLY_URI` (survey, dry-run, verify) và `ATLAS_WRITE_URI` (user chỉ `readWrite` trên `gastrowise.restaurants`; chỉ dùng cho apply/rollback sau khi người dùng duyệt manifest). Không đọc `.env` để lấy credential |

### 2.3 Công cụ (BE)

- Worktree `wt-be-avatar-normalization` (từ BE `main` `7895336`, fetch qua URL sạch; `node_modules` symlink sang clone BE chính).
- Nhánh `feat/restaurant-avatar-normalization`, commit **`75760b9`** `[feat]: thien add guarded restaurant avatar normalization tooling`. **Chỉ ở local: chưa push, chưa có PR.**
- File mới (4), không sửa file nào khác:
  - `scripts/avatar-normalization/avatar-normalization.core.ts`: hàm thuần (validate manifest, plan update có điều kiện, backup/rollback record, scope guard, chữ ký Cloudinary, redact URI).
  - `scripts/avatar-normalization/avatar-normalization.core.spec.ts`: 19 test.
  - `scripts/avatar-normalization/cli.ts`: lệnh `survey`, `dry-run`, `upload`, `apply`, `verify`, `rollback`.
  - `scripts/avatar-normalization/README.md`: cách dùng, biến môi trường, rollback.
- Ràng buộc an toàn có trong code:
  - chỉ ghi `avatarUrl` và `rawPreserved.avatarUrl` (`assertScope` từ chối mọi trường/operator khác);
  - filter `_id` **và** `avatarUrl` hiện tại; `tenQuan` phải khớp manifest; không ghi đè `rawPreserved.avatarUrl` nếu đang giữ URL khác;
  - `apply` cần `--confirm=<hash manifest>` do dry-run in ra; backup toàn bộ document (EJSON) và bản ghi rollback trước khi ghi;
  - `rollback` cần `--confirm=<hash file backup>`; khôi phục đúng hai trường (hoặc `$unset` nếu công cụ đã tạo ra chúng);
  - URI chỉ đọc bị từ chối nếu user có quyền ghi; host phải bắt đầu bằng `ATLAS_EXPECTED_HOST_PREFIX`; DB phải là `gastrowise`; không đọc `.env`; URI luôn bị che khi in;
  - manifest: chỉ `https`, không base64, license thuộc Pexels/Unsplash/CC0/PDM, một ảnh (và một ảnh nguồn) chỉ cho một quán;
  - upload Cloudinary bằng REST có chữ ký, không thêm dependency; `public_id` `gastrowise/restaurants/avatars/<_id>`, `overwrite=false`.
- Output ghi vào `.temp/avatar-normalization/` (gitignored).

### 2.4 Hiện vật local (không commit, gitignored)

Trong worktree `wt-be-avatar-normalization/.temp/avatar-normalization-input/`:
- `classification.tsv`: phân loại 178 quán (idx, `_id`, nhóm, tên, tags, cuisines, URL).
- `manifest.draft.json`: 21 entry, tất cả `action: manual_review`, `notes` ghi `TARGET DISH: ...` hoặc `MANUAL: ...`.
- `e2e/run-e2e.sh`, `e2e/seed.json`, `e2e/manifest.json`: E2E cô lập (chạy: `.temp/avatar-normalization-input/e2e/run-e2e.sh $PWD` từ gốc worktree).

### 2.5 Kiểm thử

| Lệnh | Kết quả |
|---|---|
| `npx jest scripts/avatar-normalization` | 19/19 pass (chạy lại lúc bàn giao) |
| `npx tsc --noEmit ... --types node,jest scripts/avatar-normalization/*.ts` | sạch |
| `npx eslint scripts/avatar-normalization/` | sạch (thư mục `scripts/` không nằm trong lint CI) |
| E2E cô lập: container `gw-avatar-e2e-mongo` (`mongo:7.0`, cổng 27118), 6 document từ bản dump với 4 dạng `rawPreserved` | dry-run: 3 `will_update`, 1 `conflict_raw_preserved`, 1 `skip_not_replace`; apply chỉ đổi `avatarUrl` và `rawPreserved.avatarUrl` trên 3/6 document; apply lại: không ghi; sai `--confirm`: từ chối; verify 3/3; rollback 3/3, **6/6 document giống hệt ban đầu**; rollback lại: không đổi. Container đã xoá |
| Nhánh lỗi CLI | thiếu biến → báo tên biến; sai cluster → từ chối; DB trong URI khác `gastrowise` → từ chối; không kết nối được → lỗi, URI bị che |

**Chưa kiểm thử:** chạy trên Atlas thật; upload Cloudinary thật (chỉ kiểm chữ ký bằng ví dụ trong tài liệu Cloudinary); quyền thực tế của user Atlas; hiển thị ảnh mới trên Web/Admin/Mobile.

### 2.6 Tìm ảnh

- Thử Openverse API (CC0/PDM, không cần key): gần như không có ảnh món Việt. "vietnamese sausage", "snails seafood vietnam": 0 kết quả; "oyster soup": chỉ món Tây. Chưa chọn ảnh nào.
- Cần API key miễn phí: `PEXELS_API_KEY` (đề xuất; trả về tác giả và link trang ảnh) hoặc `UNSPLASH_ACCESS_KEY`.

### 2.7 Sự cố

- Một lệnh lọc cấu hình in ra `MONGODB_ROOT_PASSWORD` của `.env.docker.local` (mật khẩu mẫu của Docker local, không phải Atlas; không ghi giá trị ở đây), chỉ trong output local.
- Hai lần lệnh test của Claude bị zsh không tách từ (`$R`, `$CMD`), nên chạy sai; đã sửa bằng hàm shell. Không ảnh hưởng dữ liệu.

### 2.8 Phân loại

| Hạng mục | Phân loại |
|---|---|
| Khôi phục phiên 18 | PASS |
| Khảo sát ảnh offline (178 quán) | PASS (xem trực tiếp, HTTP 200 cả 178). Điều kiện: chưa đối chiếu Atlas thật |
| Công cụ (`75760b9`) | PASS WITH CONDITIONS: test và E2E cô lập đạt; chưa chạy trên Atlas/Cloudinary thật; chưa push, chưa review |
| Task tổng "Chuẩn hoá ảnh" | **BLOCKED**: thiếu biến môi trường Atlas, Cloudinary, key tìm ảnh; chưa xác nhận Render có dùng `cluster01/gastrowise` không |

## 3. Bàn giao

- Kiểm tra lại 6 repo và 17 worktree: tất cả sạch; HEAD local = GitHub, trừ `feat/restaurant-avatar-normalization` (BE) **chưa có trên GitHub**.
- Handoff cập nhật trên Docs #5 (nhánh `docs/m13-3-session-handoff`), kèm file này.
