# Nhật ký phiên: Real Restaurant Dataset Expansion (2026-12-08)

Tiếp nối `2026-12-08-IMAGE-DATA-INTEGRITY.md` (phiên 14–16). File này ghi phiên 17.

## 1. Phiên 17: khôi phục (chỉ lập kế hoạch)

- Người dùng yêu cầu chỉ khôi phục ngữ cảnh, không sửa code.
- Đọc: memory, `HANDOFF_SESSION.md` (`65293a7`), `CLAUDE.md` của Admin và Mobile (cả hai chỉ trỏ tới `AGENTS.md`).
- **Sự cố bảo mật:**
  - Lệnh audit đầu phiên lặp qua 6 clone và có `git remote -v`.
  - Kết quả là URL `origin` của BE, FE, Admin-FE, Mobile, AI, gồm cả token GitHub nhúng trong đó, bị in ra output local của Claude. Không có gì bị gửi đi đâu. Docs `origin` thì sạch.
  - Claude báo ngay cho người dùng và đề xuất thu hồi token. Từ đó không in remote nữa. Đã ghi quy tắc vào memory và mục 16 của handoff.
- **GitHub mới hơn handoff:**
  - Người dùng `thienthiencute` đã merge **BE #53** (`main` `7895336`) và **Admin #6** (`main` `2ae18ed`) lúc 09:35 UTC, 0 review chính thức.
  - Backend CI và Web Admin CI trên `main` mới đều success.
  - Backup theo lịch và restore drill BE vẫn failure.
- Admin `main` vẫn còn "Simulate AI Scan" (`src/app/menu/page.tsx` dòng 286–316, nút khoảng dòng 818).
- Mọi clone và 15 worktree sạch. Ref tracking `origin/docs/m13-3-session-handoff` cũ ("ahead 6"), nhưng head trên GitHub = local `65293a7`.
- Đề xuất: Admin "Simulate AI Scan". Người dùng không chọn mà giao task dataset.

## 2. Phiên 17: Dataset Expansion – Discovery & Feasibility (chỉ nghiên cứu)

### 2.1 Hiện trạng (đã đo)

**Code:**
- Fetch BE `main` `7895336` và AI `main` `9932854` qua URL sạch (`FETCH_HEAD`), không checkout.
- Đọc báo cáo M10.2.3–M10.2.6, M10.3, M10.7 cùng schema `Restaurant`.

**178 quán Cluster01** (đếm offline bằng Python trên `.temp/normalized/cluster01/` và `.temp/extracted/cluster01/` của clone BE):
- 178 `closed` + `requiresManualReview` + `MISSING_UPSTREAM_STATUS`;
- 178 có toạ độ; 178 có `avatarUrl` (`down-vn.img.susercontent.com`);
- 60 thiếu giá, 1 thiếu giờ;
- `ratingSource`: 104 `imported`, 74 `none`;
- 20 quận theo địa giới cũ;
- `updatedAt` nguồn nằm trong 7 giây ngày 2026-11-23, nên không phải bằng chứng quán còn hoạt động.

**`gastro_core_test`:**
- Đọc bằng `docker exec gastrowise-mongo-test mongosh`. Credential lấy từ biến môi trường của container, không in ra. Chỉ dùng `countDocuments`/`aggregate`.
- 211 quán: 178 Cluster01 quarantine, 30 demo `open`, 3 fixture `shopeefood` `open` (dữ liệu giả lập).
- `menu_items` 126, `reviews` 120. Chưa có `reviewStatus`.
- Không có DB `gastro_core_staging` ở local. Atlas không kiểm tra (chưa có user chỉ đọc).

**Dataset Foody** (`.temp/datasets/foody`): 11 quán, có `PictureModel`, `OpeningTime`, `PriceMin/Max`. Cả 11 `IsActive: false`.

**Code nghiệp vụ:**
- `publicVisibilityFilter` = `status ∈ {open, null}`, `requiresManualReview ≠ true`, `reviewStatus ≠ rejected`.
- `findNearby` dùng `$geoNear`.
- `checkIsOpen(gioMoCua)` dùng giờ server.
- `mapRestaurantToDTO` bịa giá/giờ/số điện thoại/địa chỉ.
- Ranker dùng `tags`/`location`/`giaCa`.
- `/internal/restaurants/candidates` lọc public, bán kính 10 km, tối đa 100.
- Planning ACL điền `open_time '08:00'` / `close_time '22:00'`.
- **AI `app/db/mongo.py` `collection.find({})`: không lọc trạng thái** (phát hiện mới).
- `crawl_shopeefood.py` ở thư mục gốc BE dùng Selenium + UA giả với ShopeeFood: rủi ro điều khoản.

### 2.2 Khảo sát nguồn

**OSM (Overpass `overpass-api.de`, dữ liệu `2026-12-08T09:41:41Z`):**
- Vùng `admin_level=4` "Hồ Chí Minh". Chưa xác minh là biên giới cũ hay mới sau sáp nhập.
- `amenity=restaurant` 3.085, trong đó: `name` 2.658, `cuisine` 1.353, `addr:street` 1.344, `opening_hours` 486, `phone` 474, `website` 218, `check_date`/`survey:date` 178, tag ảnh 10.
- `fast_food` 384, `food_court` 86, `cafe` 2.241.

**Thất bại:**
- Truy vấn thứ hai (kết hợp nhiều trường + bbox nội thành) bị lỗi cú pháp ở lần đầu (dòng thừa `nwr.r_dummy`).
- Sau khi sửa: `overpass-api.de` trả 502 (quá tải; thông báo nói endpoint công khai dành cho thao tác thủ công).
- Mirror `overpass.private.coffee` lỗi DB. Thử lại lần cuối sau 40 giây vẫn lỗi.
- Đã dừng, không thử tiếp. Số liệu kết hợp: chưa đo.

**Không có công cụ:** `duckdb`, `osmium`, `ogr2ogr` không có trên máy; không cài. Số liệu Overture/FSQ cho TP.HCM: chưa đo.

**Tra cứu web:**
- Overture Places: CDLA-Permissive-2.0, hoặc Apache-2.0 cho phần từ Foursquare; `operating_status` mới có từ 2025-09, ban đầu mọi giá trị đều là `open`.
- FSQ OS Places: Apache-2.0, gated trên Hugging Face, có `date_refreshed`/`date_closed`.
- Google Places: chỉ `place_id` được lưu.
- TP.HCM mới có 168 đơn vị cấp xã (2 cấp chính quyền).

### 2.3 Sản phẩm

- Worktree `wt-docs-dataset-plan` từ Docs `main` `74d7ea5`, nhánh `feat/restaurant-dataset-expansion-plan`.
- File `docs/data-ingestion/REAL_RESTAURANT_DATASET_EXPANSION_PLAN.md` (12 mục, khoảng 400 dòng).
- Kiểm tra: `git diff --check` sạch; script kiểm số cột bảng Markdown khớp.
- Commit `eb601fc` `[docs]: thien plan real restaurant dataset expansion` (convention do người dùng chỉ định cho task). Push qua URL sạch. [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8), mở, không merge.

**Kết luận chính:**
- 500 quán có tên + toạ độ + ẩm thực + bằng chứng tồn tại: khả thi, nếu có công xác minh (ước tính 15–25 giờ công cho 500 quán T3).
- 1.000+ quán chưa xác minh: khả thi.
- 1.000 quán có đủ giờ/giá/ảnh thật: không khả thi chỉ bằng nguồn mở.

**Blocker trước khi import:** mapper bịa giá trị; AI nạp quán quarantine; ODbL; công cụ; quyền ghi `gastro_core_test`.

### 2.4 Không làm

Không ingestion, không import, không ghi DB nào. Không đổi 178 quán. Không cài công cụ. Không đụng container. Không sửa repo code.

## 3. Phiên 17: bàn giao

- So từng nhánh có worktree với GitHub bằng `gh api .../branches/...`: 17 nhánh, tất cả HEAD local = GitHub. Không có gì chưa push. 6 clone và 16 worktree sạch.
- `main`: BE `7895336`, FE `d61ae37`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: Docs #4, #5, #6, #7, #8; AI #6 draft. 0 review chính thức.
- Handoff cập nhật trên Docs #5 (mục đầu, bảng trạng thái, 3, 4, 5.14, 6–18; câu hỏi 42–51). Ghi lại commit `[feat]: thien update handoff for session 17 dataset expansion`.

**Phân loại:**

| Hạng mục | Phân loại |
|---|---|
| Khôi phục phiên 17 | PASS |
| Kế hoạch dataset (Docs #8) | PASS WITH CONDITIONS (ước tính chưa đo; chưa review) |
| Task tổng "Dataset Expansion" | PARTIAL (mới xong giai đoạn Discovery) |
| Atlas chỉ đọc | BLOCKED |
