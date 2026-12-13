# Audit dữ liệu ảnh nhà hàng (Cluster01 → GastroWise)

- Ngày audit: 2026-12-08.
- Phạm vi: ảnh của 178 nhà hàng chuyển từ Cluster01 sang GastroWise; ảnh món ăn; các chỗ hệ thống tự sinh ảnh giả.
- Cách làm: chỉ đọc. Không ghi dữ liệu, không migration hay backfill, không kết nối Atlas (xem mục 6).

| Thành phần | Giá trị |
|---|---|
| Nguồn gốc | `temp/source/Cluster01.archive.gz` (mongodump archive, gzip), SHA-256 `bcbb69d6f5652001be1d7a1d1a06eb7d701a58de1fae377a9742cd679ce1e43d`, khớp báo cáo M10.2.4 |
| Collection nguồn | `gastrowise.restaurants` (178), `gastrowise.reviews` (761), `gastrowise.menu_items` (0) |
| Kết quả chuẩn hoá | `.temp/normalized/cluster01/restaurants.normalized.json` (178 bản ghi, batch `cluster01_gastrowise_restaurants_20261203`) |
| Raw Foody | `.temp/datasets/foody/foody_restaurants.json` (11), `.temp/datasets/combined/combined_restaurants.json` (12), `init_data_foody.json` (1) |
| Code đối chiếu | BE `main` `11ff293`; Web FE `main` `d61ae37`; Admin FE `main` `ae89789`; Mobile `main` `5019d76` |

## 1. Kết luận

| # | Câu hỏi | Kết quả | Mức bằng chứng |
|---|---|---|---|
| 1 | Có ảnh nào bị mất khi chuyển 178 nhà hàng không | **Không.** 178/178 nhà hàng có đúng một ảnh ở nguồn (`avatarUrl`), và cả 178 ảnh được giữ nguyên sau khi chuẩn hoá | Đọc trực tiếp archive; so khớp theo `externalSourceId` |
| 2 | Nguồn cũ có `images[]`, `PictureModel`, `MobileImageUrl`, `FullSizeImageUrl` không | **Không.** Trường ảnh duy nhất trong `gastrowise.restaurants` là `avatarUrl` | Quét đệ quy mọi key của 178 bản ghi |
| 3 | URL ảnh còn truy cập được không | **Có.** 176 ảnh duy nhất đều trả HTTP 200 `image/*`, cả bản thumbnail lẫn bản gốc | HEAD/GET tuần tự tới CDN công khai, 2026-12-08 |
| 4 | Có ảnh món ăn gốc để đối chiếu không | **Không.** `gastrowise.menu_items` trong archive có 0 bản ghi | Đọc trực tiếp archive |
| 5 | Có nơi nào tự sinh ảnh giả không | **Có**, 4 chỗ ở BE và client (mục 5). Hai chỗ ghi ảnh stock vào DB đã được sửa (BE #53, Admin #6) | Đọc code |

Vấn đề không nằm ở chỗ mất ảnh. Một số nơi tự điền ảnh giả, khiến việc thiếu ảnh không lộ ra.

## 2. Số liệu ảnh nhà hàng

| Số ảnh ở nguồn cũ | Số nhà hàng |
|---|---|
| 0 | 0 |
| 1 | **178** |
| 2 trở lên | 0 |

- **Bị thiếu ảnh sau khi chuyển:** 0. Kết quả chuẩn hoá có `avatarUrl` trùng với nguồn ở cả 178 bản ghi; không bản ghi nào rỗng, không bản ghi nào có trường `images`.
- **Có thể khôi phục:** 0, vì không có ảnh nào bị mất.
- **URL không hợp lệ:** 0. Cả 178 URL đều là HTTPS trên host `down-vn.img.susercontent.com` (CDN ShopeeFood).
- **Thumbnail:** cả 178 URL là bản thu nhỏ `@resize_ss576x330`. Bỏ hậu tố `@resize_…` thì được bản gốc của **cùng ảnh**, cũng trả HTTP 200. Đó là cùng một ảnh ở độ phân giải cao hơn, không phải ảnh mới.
- `cluster01_gastrowise_restaurants` không phải tên collection. Đây là nhãn provenance (`rawPreserved.sourceMetadata.legacyArchiveSource`) và tiền tố batch.

### 2.1 Ba nhà hàng dùng chung một ảnh (cần kiểm tra thủ công)

Ba quán khác tên và khác địa chỉ có cùng `avatarUrl` (`…/vn-11134513-7r98o-lybqi9qoo5nl1d@resize_ss576x330`):

| `restaurantId` (Foody) | Tên | Địa chỉ |
|---|---|---|
| `293458` | Như - Lạp Xưởng Miền Tây | 92b/20/35 Tôn Thất Thuyết, P. 16 |
| `32082` | Cafe 280A - Cà Phê - Nguyễn Trọng Tuyển | 280A Nguyễn Trọng Tuyển, P. 10 |
| `222302` | Quán Ốc 85 - Quốc Lộ 13 Cũ | 85 Quốc Lộ 13 Cũ, P. Hiệp Bình Phước |

**Giả thuyết (chưa kiểm chứng):** đây là ảnh mặc định của nguồn ShopeeFood, không phải ảnh thật của từng quán. Cần người xem ảnh để quyết định. Audit này không sửa và không xoá ảnh của ba quán.

### 2.2 Dataset Foody thô

| Dataset | Số quán | Số ảnh thật mỗi quán | Trùng với Cluster01 |
|---|---|---|---|
| `foody_restaurants.json` | 11 | 1 (mỗi quán có `PictureModel.ImageUrl` và `FullSizeImageUrl` của cùng một ảnh) | 0 theo ID |
| `combined_restaurants.json` | 12 | 1 (một quán có 3 URL: 576x330, 640x400 và bản gốc, đều cùng một ảnh) | 0 theo ID; 2 theo tên, cả hai có **cùng ảnh** với Cluster01 |
| ShopeeFood | 0 | bị reCAPTCHA chặn (báo cáo M10.2.3) | |

Raw dataset không giúp khôi phục thêm ảnh.

### 2.3 Review

761 review trong archive. Chỉ 1 review native có trường `images`, và trường này rỗng. Không có ảnh review nào để khôi phục.

## 3. Đánh giá thiết kế (không sửa trong đợt này)

- **Cluster01 normalizer chỉ map `avatarUrl`.** Điều này đúng với dữ liệu nguồn: nguồn không có trường ảnh nào khác.
- **`ingestion.pipeline.ts` không ghi `images` vào DB**, cả lúc insert lẫn update. Schema `Restaurant` cũng không có trường `images`. Raw normalizer có tính `images` nhưng giá trị này bị bỏ khi ghi.
- **`extractImages()` loại trùng theo chuỗi URL, không theo ảnh.** Thumbnail và bản gốc của cùng một ảnh bị tính thành 2 ảnh. Nếu sau này lưu `images[]` thì phải loại trùng theo ID ảnh (bỏ hậu tố `@resize_…`) trước, nếu không mỗi quán sẽ có "nhiều ảnh" giả.
- Theo quyết định ngày 2026-12-08: **không thêm `images[]` và không backfill** cho tới khi có yêu cầu sản phẩm rõ ràng về gallery ảnh.

## 4. Dữ liệu món ăn: demo và thật

| Nguồn | Món | Ảnh | Ghi chú |
|---|---|---|---|
| Cluster01 (`gastrowise.menu_items`) | 0 | | Không có món thật để đối chiếu |
| Seed demo M10.3 (`libs/shared/src/seeding/demo-seeder.ts`) | 120 theo báo cáo M10.3 (4 món × 30 quán demo) | `image` = ảnh Unsplash của quán demo | Mọi bản ghi có `isDemo: true`, `externalSource` demo. Tách khỏi dữ liệu thật bằng cờ này |
| Fixture M10.7 (`scripts/ingestion/fixtures/*.json`) | dữ liệu mẫu | URL Unsplash | Chỉ dùng cho test |
| Owner/admin tạo món (trước BE #53, Admin #6) | không rõ | Có thể là URL Unsplash ghi vào DB khi bỏ trống ảnh | Xem mục 5 |

Số liệu ở bảng trên lấy từ code và báo cáo M10.3, **chưa đối chiếu với DB đang chạy** (mục 6). Quan hệ `restaurantId` của món trong DB thật cũng chưa được kiểm tra.

## 5. Chỗ tự sinh ảnh giả

| # | Vị trí | Hành vi | Trạng thái |
|---|---|---|---|
| 1 | BE `restaurants.service.ts` `mapRestaurantToDTO` | Quán không có ảnh: `avatarUrl`, `coverImage` = `picsum.photos/seed/<id>` (ảnh ngẫu nhiên, chỉ trong response) | **Đã sửa** ([BE #53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53)): trả `''` |
| 2 | BE `restaurants.service.ts` `createMenuItem` | Không có ảnh: **ghi** URL Unsplash vào `menu_items.image` | **Đã sửa** (BE #53): ghi `''` |
| 3 | Admin FE `src/app/menu/page.tsx` | Form lưu món gửi URL Unsplash khi ô ảnh trống, nên ảnh stock được **ghi** vào DB | **Đã sửa** ([Admin #6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6)): gửi `''` |
| 4 | BE `reviews.service.ts` `generateFallbackReviews` | Quán chưa có review: trả 5 **review giả** (tên, nội dung, điểm, avatar Unsplash) | Chưa sửa: ngoài phạm vi ảnh, cần quyết định sản phẩm |
| 5 | Admin FE "Simulate AI Scan" | Tạo một món cố định (tên, giá, ảnh Unsplash) rồi **lưu** vào thực đơn thật | Chưa sửa: cần quyết định sản phẩm |
| 6 | Fallback hiển thị ở client: Web (`RestaurantCard`, trang chi tiết), Admin (dashboard, danh sách quán), Mobile (`explore`, `index`, `favorites`, chi tiết quán, trợ lý AI) | Ảnh picsum/Unsplash khi không có ảnh. Chỉ hiển thị, không ghi DB, nhưng trông như ảnh thật của quán | Chưa sửa: nên đổi sang placeholder trung tính (PR riêng cho từng client) |
| 7 | BE cây `src/` cũ (monolith, không nằm trong CI) | Cùng fallback như #1, #2, #4 | Không sửa |

Ngoài ảnh, `mapRestaurantToDTO` còn tự điền số điện thoại `0901 234 567`, giá `30.000đ - 150.000đ`, giờ mở cửa `08:00 - 22:00` và địa chỉ `TP. Hồ Chí Minh` khi thiếu dữ liệu. Các giá trị này nằm ngoài phạm vi đợt này.

### 5.1 API contract sau BE #53

| Trường | Trước | Sau |
|---|---|---|
| Restaurant `avatarUrl`, `coverImage`, khi có ảnh | URL thật | URL thật |
| Restaurant `avatarUrl`, `coverImage`, khi không có ảnh | URL picsum | `''` |
| `menu_items.image` khi tạo món không có ảnh | URL Unsplash | `''` (giống pipeline ingestion món và `mapDishToDTO`) |

Kiểu dữ liệu vẫn là `string`.

### 5.2 Tương thích client (đọc code trên `main`)

| Client | Ảnh quán | Ảnh món | `''` / `null` / `undefined` | URL hỏng (khác rỗng) |
|---|---|---|---|---|
| Web FE | `avatarUrl \|\| cover_image \|\| picsum` (`next/image`) | `item.image \|\| item.imageUrl`; ẩn khi rỗng | fallback, không vỡ | `next/image` chỉ nhận host trong `remotePatterns` (unsplash, cloudinary, `*.img.susercontent.com`, picsum). Host khác sẽ báo lỗi. Đây là rủi ro có sẵn, không do thay đổi này |
| Admin FE | `<img src={avatarUrl \|\| picsum}>` | `<img src={item.image \|\| unsplash}>` | fallback, không vỡ | `<img>` hiện biểu tượng ảnh vỡ |
| Mobile | `uri: coverImage \|\| image \|\| unsplash` | render `<Image>` chỉ khi `item.image` có giá trị | fallback, không vỡ | `<Image>` hiện khung trống |

Planning (`featured_image`), AI và Favorites đọc trực tiếp từ DB, không đi qua DTO đã sửa.

## 6. Atlas (chỉ đọc): chưa kiểm tra

Người dùng cho phép kiểm tra Atlas bằng một DB user riêng chỉ có quyền `read`. **Phiên audit không có thông tin kết nối read-only nào**, nên phần này dừng lại; không dùng credential khác. Còn phải kiểm tra trên DB đang chạy:
1. Số bản ghi `restaurants` và `menu_items`, tách theo `isDemo` và `externalSource`.
2. Các trường ảnh đang có (`avatarUrl`, `coverImage`, `image`) và số bản ghi rỗng.
3. Số món có `image` là URL Unsplash do owner/admin tạo (trước BE #53 và Admin #6).
4. `menu_items.restaurantId` có trỏ tới nhà hàng tồn tại không.

Tất cả là truy vấn `countDocuments`/`aggregate` chỉ đọc, không có thao tác ghi.

## 7. Rủi ro còn lại và đề xuất

1. **Review giả** (mục 5 #4): rủi ro lớn nhất về tính trung thực của dữ liệu demo. Đề xuất trả danh sách rỗng và để client hiện "Chưa có đánh giá".
2. **Simulate AI Scan** lưu món cố định vào thực đơn thật: bỏ hoặc gắn nhãn demo.
3. **Dữ liệu cũ**: món tạo trước #53/#6 có thể mang URL Unsplash. Cần thống kê bằng Atlas chỉ đọc. Nếu dọn dữ liệu thì phải làm task riêng, có dry-run và được duyệt.
4. **Fallback hiển thị ở client** trông như ảnh thật: đổi sang placeholder trung tính có nhãn "Chưa có ảnh".
5. **Ba quán dùng chung ảnh** (mục 2.1): kiểm tra thủ công.
6. **Gallery ảnh**: nếu có yêu cầu sản phẩm, làm theo mục 3 (loại trùng theo ID ảnh trước khi lưu `images[]`).

## 8. Cách lặp lại audit

1. Giải nén archive bằng `zlib.gunzipSync` rồi đọc tuần tự theo định dạng mongodump archive (magic `0x8199e26d`, prelude, metadata, các block BSON theo namespace, kết thúc bằng `0xFFFFFFFF`). Giải mã bằng gói `bson` có sẵn trong `node_modules` của BE. Không cần Docker hay Mongo server.
2. Quét đệ quy key của `gastrowise.restaurants` và `gastrowise.reviews`; tìm key chứa `image|img|photo|picture|avatar|thumb|cover|banner|logo|media|gallery` và giá trị trông như URL ảnh.
3. So `avatarUrl` của nguồn với `restaurants.normalized.json` theo `externalSourceId`.
4. Kiểm tra URL: HEAD (rồi GET `Range: bytes=0-0` nếu cần) tuần tự, nghỉ 150 ms giữa các request, timeout 10 s, cho cả thumbnail và bản gốc.
