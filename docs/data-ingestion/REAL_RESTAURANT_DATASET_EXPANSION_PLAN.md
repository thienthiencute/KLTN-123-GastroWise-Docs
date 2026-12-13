# GastroWise: Kế hoạch mở rộng dataset nhà hàng thật (Discovery & Feasibility Audit)

- **Ngày:** 2026-12-08
- **Loại tài liệu:** nghiên cứu khả thi và lập kế hoạch. **Chưa** ingestion, **chưa** import, **chưa** ghi bất kỳ database nào.
- **Phạm vi code đã đọc:** BE `main` `7895336`, AI `main` `9932854`. Các báo cáo ingestion M10.2.3 → M10.2.6, M10.3, M10.7 trong repo BE.
- **Mục tiêu do chủ dự án đặt:** 500–1.000+ nhà hàng thật, ưu tiên TP.HCM, đủ chất lượng cho search, filter, bản đồ, Taste DNA, AI Recommendation, Weather và Itinerary.

### Quy ước độ tin cậy

Mỗi con số trong tài liệu được gắn một nhãn:

| Nhãn | Ý nghĩa |
|---|---|
| **[ĐO]** | Đo trực tiếp trong phiên này (truy vấn, đếm file, đọc code). Có ghi cách đo. |
| **[BÁO CÁO]** | Lấy từ báo cáo cũ trong repo. Chưa đo lại. |
| **[ƯỚC TÍNH]** | Suy luận. Phải đo hoặc thử trước khi dựa vào. |
| **[CHƯA XÁC MINH]** | Không kiểm tra được trong phiên này. Có nêu lý do. |

---

## 1. Hiện trạng dữ liệu

### 1.1 Cluster01: 178 nhà hàng đã chuẩn hoá

Đếm offline từ `.temp/normalized/cluster01/restaurants.normalized.json` trong clone BE. File này không nằm trong Git. **[ĐO]**

| Chỉ số | Giá trị |
|---|---|
| Tổng số bản ghi | 178 (thành phố: `TP. HCM` cho cả 178) |
| `status` | 178 `closed` |
| `requiresManualReview` | 178 `true` |
| `quarantineReason` | 178 `MISSING_UPSTREAM_STATUS`: nguồn không có trường trạng thái nào |
| Toạ độ | 178/178 hợp lệ, đều có GeoJSON `location` |
| `avatarUrl` | 178/178 có ảnh, đều trên `down-vn.img.susercontent.com` (CDN của ShopeeFood). Audit phiên 15: 176 ảnh khác nhau, đều trả HTTP 200; 3 quán dùng chung 1 ảnh |
| Ảnh khác (`images[]`) | 0. Nguồn không có |
| Thiếu giá (`giaCa` rỗng) | 60 |
| Thiếu giờ mở cửa | 1. 177 bản ghi còn lại có dạng `HH:MM - HH:MM` |
| `ratingSource` | 104 `imported` (thang 10 điểm của Foody, quy về thang 5), 74 `none` |
| Tags / ẩm thực | 178/178 có. Nhiều nhất: Món Việt 92, Món Miền Nam 18, Món Nhật 11, Ý 11 |
| Phân bố quận (địa giới **cũ**) | 20 quận/huyện. Bình Thạnh 21, Q1 19, Tân Bình 19, Thủ Đức 15, Phú Nhuận 11, Q7 11, … |
| `updatedAt` của nguồn | Cả 178 trong khoảng 2026-11-23 07:56:25 → 07:56:32 UTC. Đây là thời điểm ghi vào Cluster01, **không phải** bằng chứng quán còn hoạt động |
| `menu_items` trong archive | 0 **[BÁO CÁO]** |

Kết luận:
- 178 quán này là dữ liệu thật về mặt tồn tại tại một thời điểm trong quá khứ.
- **Không có bằng chứng nào cho thấy quán đang hoạt động.** Vì vậy cả 178 đang bị ẩn khỏi mọi luồng public. Đây là hành vi đúng.
- Không được đổi `status` chỉ để quán hiện ra.

### 1.2 Database

| Database | Trạng thái | Cách xác minh |
|---|---|---|
| `gastro_core_test` (Docker local) | **211 quán**: 178 Cluster01 (`closed`, quarantine), 30 demo (`externalSource: gastrowise_demo`, `isDemo: true`, `open`), 3 fixture `shopeefood` (`open`; dữ liệu tổng hợp của M10.7, **không phải dữ liệu thật**). 0 quán thiếu `location`, 0 quán thiếu `avatarUrl`. `menu_items` 126, `reviews` 120. Chưa có quán nào có `reviewStatus` | **[ĐO]** Chỉ đọc qua `mongosh` trong container `gastrowise-mongo-test`. Không ghi gì |
| `gastro_core_staging` | **Không có** trên Mongo local. Trên Atlas: **[CHƯA XÁC MINH]** | Chưa có user Atlas chỉ đọc (blocker từ phiên 15) |
| `gastro_core` / Atlas production | **[CHƯA XÁC MINH]**. Không kết nối | Theo yêu cầu an toàn |

Báo cáo M10.2.6 chỉ là bước *chuẩn bị* chuyển dữ liệu lên Atlas: dry-run chạy ở chế độ `local_only_validation`, `atlasWritesExecuted: false`. **Không có bằng chứng nào cho thấy 178 quán đã có trên Atlas.**

### 1.3 Dataset Foody/ShopeeFood đã thu thập **[BÁO CÁO M10.2.3]** và đã kiểm lại file local **[ĐO]**

| Dataset | Số quán | Ghi chú |
|---|---|---|
| `foody_public_20261203T024643` | 11 | Lấy từ trang public `foody.vn`. Cả 11 có `IsActive: false`, `RestaurantStatus: 2`, nên đều bị quarantine. Có các trường `PictureModel`, `OpeningTime`, `PriceMin/Max`, `Cuisines`, `Latitude/Longtitude` |
| `init_data_foody.json` | 1 | Bản capture có sẵn trong repo |
| ShopeeFood live | 0 | **BLOCKED**: trang danh sách bị chặn bằng Google reCAPTCHA. Đã dừng, không vượt |
| Fixture `sample_shopeefood_*.json` | 3 | Dữ liệu tổng hợp để test. **Không tính là dữ liệu thật** |

Repo BE có thêm script `crawl_shopeefood.py` ở thư mục gốc. Script dùng Selenium với User-Agent giả lập trình duyệt để lấy slug từ ShopeeFood. Kế hoạch này **không** dùng script đó (xem mục 12).

---

## 2. Nguồn dữ liệu khả thi

| # | Nguồn | Hợp pháp, ổn định? | Kết luận |
|---|---|---|---|
| A | **OpenStreetMap** (Geofabrik extract hoặc Overpass) | Giấy phép ODbL 1.0, cho dùng thương mại, bắt buộc ghi nguồn và chia sẻ lại (share-alike) | **Nguồn chính** |
| B | **Overture Maps Places** | Mỗi bản ghi có giấy phép riêng: CDLA-Permissive-2.0, hoặc Apache-2.0 cho phần lấy từ Foursquare. Không chứa dữ liệu OSM | **Nguồn phụ để kiểm chéo** sự tồn tại và trạng thái |
| C | **Foursquare OS Places** | Apache-2.0. Tải từ Hugging Face (gated: phải đăng nhập và đồng ý chia sẻ thông tin liên hệ). Cập nhật hằng tháng | **Nguồn phụ để kiểm chéo**: có `date_refreshed` và `date_closed` |
| D | Website hoặc fanpage chính thức của quán | Từng trang có điều khoản riêng. Chỉ nên dùng để **xác minh thủ công** (giờ mở cửa, còn hoạt động không) và ghi lại URL bằng chứng | Bổ sung bằng tay, quy mô nhỏ |
| E | Đội dự án tự khảo sát hoặc gọi điện | Không vướng giấy phép. Tốn công | Dùng để xác minh mẫu và lấy ảnh tự chụp |
| F | Cluster01 (178 quán có sẵn) | Nguồn gốc là Foody/ShopeeFood. Quyền sử dụng **[CHƯA XÁC MINH]** | Giữ nguyên. Chỉ dùng để khớp với nguồn A/B/C rồi xác minh lại |
| G | Foody public (`foody.vn`) | Chưa rà điều khoản sử dụng. Trạng thái `IsActive/RestaurantStatus` không rõ nghĩa | **Không dùng để thu thập hàng loạt** cho tới khi chủ dự án rà điều khoản |
| H | ShopeeFood | Bị chặn bằng reCAPTCHA | **Loại** |
| I | Google Places API | Điều khoản chỉ cho lưu lâu dài `place_id`; nội dung khác không được cache hay lưu, khi hiển thị phải ghi nguồn | **Không dùng để tạo dataset.** Chỉ có thể dùng ở runtime nếu có ngân sách (ngoài phạm vi tài liệu này) |
| J | Wikidata / Wikimedia Commons | Wikidata CC0. Ảnh Commons có giấy phép riêng từng ảnh | Rất ít quán bình dân có mục ở đây. Chỉ bổ sung ảnh khi tìm được |

---

## 3. Ước tính quy mô từng nguồn

### 3.1 OpenStreetMap: số liệu đo thật **[ĐO]**

- **Cách đo:** Overpass API (`overpass-api.de`), một truy vấn `out count`, dữ liệu OSM tại `2026-12-08T09:41:41Z`.
- **Vùng đo:** `area["boundary"="administrative"]["admin_level"="4"]["name"~"Hồ Chí Minh"]`.
- **Lưu ý:** từ 2025, TP.HCM gộp thêm Bình Dương và Bà Rịa – Vũng Tàu. **Chưa xác minh** biên giới trong OSM là TP.HCM cũ hay mới, nên số dưới đây có thể gồm cả hai tỉnh đã sáp nhập.

| Tag | Số đối tượng |
|---|---:|
| `amenity=restaurant` | **3.085** |
| …có `name` | 2.658 |
| …có `cuisine` | 1.353 |
| …có `addr:street` | 1.344 |
| …có `opening_hours` | 486 |
| …có `phone` | 474 |
| …có `website` | 218 |
| …có `check_date` hoặc `survey:date` | 178 |
| …có `image`, `wikimedia_commons` hoặc `mapillary` | **10** |
| `amenity=fast_food` | 384 |
| `amenity=food_court` | 86 |
| `amenity=cafe` (ngoài phạm vi chính) | 2.241 |

**Chưa đo được [CHƯA XÁC MINH]:**
- số bản ghi có cùng lúc `cuisine` + `addr:street` + `opening_hours`;
- số bản ghi nằm trong nội thành cũ.

Truy vấn thứ hai bị Overpass trả 502 vì máy chủ quá tải. Mirror `overpass.private.coffee` thì lỗi DB. Thông báo của Overpass cũng ghi rõ endpoint công khai dành cho thao tác thủ công; **dùng tự động thì phải tự chạy Overpass hoặc tải extract**. Vì vậy pipeline thật phải dùng file `.osm.pbf` của Geofabrik (mục 11).

### 3.2 Các nguồn khác

| Nguồn | Ước tính cho TP.HCM | Nhãn |
|---|---|---|
| Overture Places (restaurant/food) | Hàng nghìn. Chưa có số liệu theo thành phố. Trường `operating_status` mới thêm từ bản 2025-09, lúc đầu mọi bản ghi đều là `open`, nên **chưa dùng được làm bằng chứng** | **[ƯỚC TÍNH]**. Muốn đo cần DuckDB/BigQuery, phiên này chưa cài |
| Foursquare OS Places | Hàng nghìn. Có thể lọc `date_closed IS NULL` và `date_refreshed` trong vòng 365 ngày | **[ƯỚC TÍNH]** |
| Website/fanpage chính thức | Tuỳ công sức. Khoảng 20–40 quán/giờ cho một người xác minh trên máy | **[ƯỚC TÍNH]** |
| Khảo sát thực địa | Khoảng 10–20 quán/buổi/người | **[ƯỚC TÍNH]** |
| Cluster01 | 178 (cố định) | **[ĐO]** |
| Foody public | Đã lấy 11 quán trong M10.2.3. Chưa biết giới hạn | **[BÁO CÁO]** |

---

## 4. Kế hoạch đạt 500–1.000+ nhà hàng

### 4.1 Định nghĩa “nhà hàng dùng được”

Chia theo tầng. Chỉ đếm tầng **T2 trở lên** vào mục tiêu 500–1.000.

| Tầng | Điều kiện | Được public? |
|---|---|---|
| T0 – Ứng viên | Có tên, toạ độ hợp lệ, nguồn có giấy phép | Không (`closed`, quarantine) |
| T1 – Có cấu trúc | T0, cộng thêm ẩm thực/tags và địa chỉ | Không |
| T2 – Tồn tại được kiểm chéo | T1, cộng thêm ≥ 2 nguồn độc lập trỏ cùng một quán, có ít nhất một nguồn ghi nhận cập nhật trong 12 tháng gần nhất (OSM `check_date`, FSQ `date_refreshed`) | Chỉ khi chủ dự án duyệt quy tắc này (mục 6) |
| T3 – Xác minh thủ công | T2, cộng thêm một người xác minh có ghi ngày, người làm, URL hoặc ghi chú bằng chứng | Có, sau khi Admin duyệt (`reviewStatus: approved`) |

### 4.2 Lộ trình

| Giai đoạn | Việc | Kết quả kỳ vọng |
|---|---|---|
| **P0 – Điều kiện tiên quyết** | Sửa các chỗ đang bịa dữ liệu khi trường bị thiếu (mục 10.2). Thống nhất quy tắc xác minh và các trường provenance (mục 5, 6) | Có thể import dữ liệu thiếu trường mà không hiển thị giá trị giả |
| **P1 – Pilot OSM, 1 khu vực** | Extract OSM, chuẩn hoá offline, dry-run trên `gastro_core_test`. Chọn khoảng 3 phường trung tâm | Đo tỉ lệ T0/T1 thực tế và thời gian xác minh cho mỗi quán |
| **P2 – Kiểm chéo** | Khớp OSM với Overture và FSQ OS Places. Khớp với 178 quán Cluster01 | Đếm được số T2 |
| **P3 – Xác minh thủ công** | Lấy mẫu ưu tiên: khu nhiều quán, nhiều loại ẩm thực khác nhau | Số quán T3 |
| **P4 – Staging** | Backup, dry-run chỉ đọc trên Atlas, rồi import vào `gastro_core_staging` có cổng chặn | Chỉ chạy khi chủ dự án duyệt |

### 4.3 Dự báo **[ƯỚC TÍNH]**

- **T0/T1:** khoảng 1.300–2.600 từ OSM (các bản ghi có `name`; có `cuisine` thì khoảng 1.350), cộng thêm Overture/FSQ. **Đạt 1.000+ T1 là khả thi.**
- **T2:** chưa có dữ liệu để ước tính chắc. Nếu trùng giữa các nguồn được 30–50% thì vào khoảng 400–1.000. **Phải đo ở P1–P2.**
- **T3:** phụ thuộc công sức. Với 2 người × 10 giờ ≈ 400–800 quán.
- **Có giờ mở cửa:** OSM chỉ có 486 bản ghi. Phần còn lại phải xác minh bằng tay hoặc để trống.
- **Có giá:** OSM gần như không có trường giá theo chuẩn. **Đa số sẽ trống.**
- **Có ảnh thật được phép dùng:** **rất thấp** (OSM chỉ 10 bản ghi). Xem mục 7.

**Kết luận:**
- **500 quán T2/T3 có tên, toạ độ, ẩm thực và bằng chứng tồn tại: khả thi** nếu có công xác minh.
- **1.000 quán có đủ giờ mở cửa, giá và ảnh thật: không khả thi** chỉ bằng nguồn mở trong thời gian ngắn. Các nghiệp vụ phải chịu được trường thiếu (mục 10).

---

## 5. Schema mapping

Schema đích: `apps/core-service/src/restaurants/schemas/restaurant.schema.ts`. Kế hoạch **không đổi schema** ở giai đoạn này. Các trường mới đề xuất nằm ở mục 5.2 và cần duyệt.

### 5.1 OSM → `Restaurant`

| Trường đích | Lấy từ OSM | Quy tắc |
|---|---|---|
| `externalSource` | hằng `osm` | |
| `externalSourceId` | `node/<id>`, `way/<id>` | Định danh ổn định, khớp với khoá `(externalSource, externalSourceId)` đang có |
| `tenQuan` | `name` (ưu tiên `name:vi`) | Chuẩn hoá NFC. Thiếu tên → loại |
| `diaChi` | `addr:housenumber` + `addr:street` + `addr:subdistrict` hoặc phường + `addr:city` | **Không tự suy ra quận** (xem 5.3). Thiếu địa chỉ → chuỗi rỗng, gắn cảnh báo |
| `lat`, `lon`, `location` | Node: toạ độ. Way: tâm hình | GeoJSON `[lon, lat]`. Ngoài vùng TP.HCM → loại |
| `cityId` | hằng `hcmc` | Theo đúng giá trị Cluster01 đang dùng |
| `tags` | `cuisine` (phân cách `;`), `diet:vegetarian`, `amenity` | Map sang nhãn tiếng Việt bằng bảng tra (mục 9) |
| `gioMoCua` | `opening_hours` | Chuyển sang dạng `HH:MM - HH:MM` mà `checkIsOpen` hiểu (nhiều khoảng cách nhau bằng `,`). Cú pháp không chuyển được → để trống, **không đoán** |
| `giaCa` | Không có trường chuẩn | Để trống |
| `contactPhone` | `phone`, `contact:phone` | Chuẩn hoá về dạng số Việt Nam |
| `urlGoc` | `website`, `contact:website` | Nếu không có, dùng URL OSM của đối tượng làm bằng chứng nguồn |
| `avatarUrl` | Chỉ lấy `image`/`wikimedia_commons` khi giấy phép cho phép | Mặc định để trống (mục 7) |
| `diemTrungBinh`, `rating*` | Không có | `ratingSource: 'none'`, rating 0. **Không bịa** |
| `reviewsCount` | | 0 |
| `status` | | `closed` (fail-closed) cho tới khi đạt T2/T3 và được duyệt |
| `requiresManualReview` / `quarantineReason` | | `true` / `UNVERIFIED_OPERATING_STATUS` |
| `ingestionBatchId` | | Ví dụ `osm-hcmc-pilot-YYYYMMDD` |
| `normalizedNameAddressKey` | | Dùng cho dedup (mục 8) |

Overture và FSQ map theo cùng nguyên tắc. Hai nguồn này dùng để **kiểm chéo**, không ghi đè giá trị đã lấy từ nguồn chính.

### 5.2 Trường provenance còn thiếu (cần duyệt; liên quan câu hỏi 40 của handoff)

Schema hiện **không có** chỗ lưu:
- thời điểm thu thập (`sourceFetchedAt`);
- giấy phép và ghi nguồn (`sourceLicense`, `sourceAttribution`);
- mức xác minh và bằng chứng (`verificationLevel` T0–T3, `verifiedAt`, `verifiedBy`, `verificationEvidenceUrl`).

Đề xuất thêm các trường này, đều **tuỳ chọn**, sau khi chủ dự án duyệt. Nếu chưa duyệt thì chỉ lưu trong manifest của batch, ở thư mục local ngoài Git.

### 5.3 Địa giới hành chính

- Cluster01 dùng **địa giới cũ** (quận/huyện, ví dụ “Quận Bình Thạnh”).
- Từ 2025, chính quyền địa phương chỉ còn 2 cấp: tỉnh/thành và phường/xã. TP.HCM mới có 168 đơn vị cấp xã.
- Nguồn mới có thể dùng địa giới mới, hoặc trộn cả cũ lẫn mới.
- Đề xuất:
  - giữ địa chỉ **đúng như nguồn ghi**;
  - không tự đổi giữa hai hệ địa giới;
  - nếu cần lọc theo khu vực thì dùng toạ độ và `2dsphere`, không dùng tên quận.

---

## 6. Quy trình xác minh trạng thái hoạt động

Nguyên tắc: **mặc định đóng**. Hệ thống hiện chỉ public quán khi `status ∈ {open, null}`, `requiresManualReview ≠ true` và `reviewStatus ≠ rejected` (hàm `publicVisibilityFilter` trong `restaurant-visibility.ts`).

| Bằng chứng | Mức |
|---|---|
| Chỉ có trong một nguồn | T1. Tiếp tục quarantine với `UNVERIFIED_OPERATING_STATUS` |
| FSQ `date_closed` khác null, hoặc OSM có tag `disused:`/`was:`, hoặc Overture `operating_status` = closed | Loại hoặc quarantine với `UPSTREAM_REPORTED_CLOSED` |
| ≥ 2 nguồn độc lập, có một nguồn cập nhật trong 12 tháng | T2 |
| Người xác minh: website hoặc fanpage chính chủ có hoạt động gần đây, gọi điện, hoặc đến tận nơi | T3. Ghi ngày, người làm, bằng chứng |
| Admin duyệt trên cổng quản trị (luồng M13.3 `reviewStatus: approved`) | Chỉ lúc này mới được đặt `status: open`, `requiresManualReview: false` |

- Không có bước tự động nào được đặt `open`.
- Kiểm tra lại định kỳ: quán T3 mà quá 6 tháng chưa xác minh lại thì đưa về hàng chờ duyệt.

---

## 7. Chiến lược ảnh

Thực tế:
- Nguồn mở gần như không có ảnh quán. OSM chỉ có 10 bản ghi có tag ảnh.
- Ảnh trên Foody/ShopeeFood thuộc bản quyền của nền tảng hoặc của quán.
- Google Places không cho lưu ảnh.

Đề xuất:

1. **Cho phép không có ảnh.** BE #53 (đã merge, `7895336`) trả `''` thay vì ảnh `picsum`. Client cần hiện một placeholder trung tính “Chưa có ảnh” (câu hỏi 32 của handoff).
2. **Thứ tự ưu tiên nguồn ảnh:**
   - (a) ảnh do đội dự án tự chụp;
   - (b) ảnh chủ quán tải lên, khi đã có tính năng upload (Docs #7, câu hỏi 39);
   - (c) ảnh Wikimedia Commons có giấy phép rõ ràng, ghi nguồn đầy đủ;
   - (d) ảnh trên website chính chủ, **chỉ khi** có văn bản cho phép.
3. **Không** hotlink hay copy ảnh từ Foody/ShopeeFood cho các quán mới. 178 avatar Cluster01 hiện có thuộc quyết định riêng, cần chủ dự án xác nhận quyền dùng.
4. Mỗi ảnh lưu kèm nguồn, giấy phép và người tải lên. Trường metadata cần duyệt (câu hỏi 40).

---

## 8. Deduplication

| Cấp | Khoá |
|---|---|
| Trong cùng nguồn | `(externalSource, externalSourceId)`. Đã có partial index và ledger |
| Giữa các nguồn | Tên đã chuẩn hoá (bỏ dấu, bỏ tiền tố như “Quán”, “Nhà hàng”) có độ giống ≥ 0,85 **và** khoảng cách ≤ 75 m. Hoặc trùng số điện thoại hay domain website |
| Với Cluster01 | Cùng quy tắc trên. Khi khớp: **không ghi đè** bản ghi Cluster01. Chỉ ghi liên kết bằng chứng (sau khi duyệt) |
| Chuỗi nhiều chi nhánh | Cùng tên, khác địa điểm (> 75 m) thì là nhiều quán khác nhau |
| Trường hợp mơ hồ | Đưa vào hàng chờ review thủ công. Không tự gộp |

`normalizedNameAddressKey` và thao tác `ingestion.duplicate-review` có sẵn trong pipeline có thể dùng lại.

---

## 9. Data quality rules

| Mã | Quy tắc | Xử lý |
|---|---|---|
| Q1 | Tên rỗng | Loại |
| Q2 | Toạ độ không hợp lệ, bằng `[0,0]` hoặc nằm ngoài TP.HCM | Loại |
| Q3 | Giấy phép nguồn không rõ | Loại khỏi batch |
| Q4 | Thiếu địa chỉ | Cảnh báo (vẫn giữ toạ độ) |
| Q5 | Thiếu ẩm thực/tags | Cảnh báo. Không tự suy từ tên quán nếu chưa duyệt bảng quy tắc |
| Q6 | Giờ mở cửa không chuyển được | Để trống, cảnh báo |
| Q7 | Không có giá, rating hoặc ảnh | Để trống. **Không bịa** |
| Q8 | Không có bằng chứng tồn tại | `closed` + quarantine |
| Q9 | Nghi trùng | Hàng chờ review |
| Q10 | Danh mục không phải quán ăn (cafe, bar, siêu thị, …) | Loại hoặc tách batch theo quyết định của chủ dự án |

Bảng tra `cuisine` của OSM → tags tiếng Việt cần được duyệt. Ví dụ: `vietnamese` → Món Việt, `noodle` → Mì/Phở/Bún, `vegetarian` → Món chay, `japanese` → Món Nhật, `korean` → Món Hàn, `pizza`/`burger` → Pizza/Burger, `coffee_shop` → Cà phê. Tags phải chứa đúng từ khoá mà AI Weather đang dò (lẩu, chay, …) thì luồng Weather mới dùng được dữ liệu này.

---

## 10. Mapping với từng nghiệp vụ GastroWise

### 10.1 Trường bắt buộc theo từng nghiệp vụ (đọc code `main`) **[ĐO]**

| Nghiệp vụ | Code | Trường bắt buộc | Trường nên có | Hành vi khi thiếu |
|---|---|---|---|---|
| Discovery / search / filter | `restaurants.service.ts` (text index `tenQuan`+`tags`; lọc `status`, `minRating`, `openNow`, `city`) | `tenQuan`, `tags`, `status`, `cityId` | `diemTrungBinh`, `gioMoCua` | `openNow` dùng `checkIsOpen(gioMoCua)`; giờ rỗng thì trả `false` |
| Bản đồ / quán gần đây | `findNearby` (`$geoNear` trên `location`, fallback Haversine) | `location` | | Không có `location` thì không hiện trên bản đồ |
| Recommendation (Core) | `food-recommendation.ranker.ts` | `tags`, `location` | `giaCa` (chỉ dùng khi > 0), `diemTrungBinh` | Không có toạ độ thì không tính là “gần bạn” |
| AI Recommendation / Taste DNA | AI `app/db/mongo.py` (`find({})`), `recommender.py` (vector hương vị từ `tags` + tên) | `tenQuan`, `tags`, `lat/lon` | `giaCa`, rating | Thiếu `tags` thì bị đếm vào `missing_tags_count` |
| Weather | `getWeatherRecommendation` → AI `weather-recommend`. Vector thời tiết dò từ khoá trong `tags` | `tags` (đúng từ khoá) | `location` | Tags tiếng Anh hoặc không chuẩn thì Weather gợi ý kém |
| Itinerary (Planning) | `internal-restaurants.controller.ts` `/candidates` (lọc `publicVisibilityFilter`, bán kính 10 km, tối đa 100) → AI route optimizer | `location`, public | `gioMoCua` (→ `open_time`), `giaCa` (→ `price_level`) | Planning ACL tự điền `open_time: '08:00'`, `close_time: '22:00'` khi thiếu |
| Admin quản lý | Hàng chờ `requiresManualReview: true` hoặc `pending`. Duyệt bằng `reviewStatus` | `requiresManualReview`, `quarantineReason` | provenance | Luồng duyệt có sẵn (M13.3) |
| Chi tiết quán và ảnh | `mapRestaurantToDTO` | `tenQuan`, `diaChi` | `avatarUrl`, `gioMoCua`, `giaCa`, `contactPhone` | Xem 10.2 |

### 10.2 Blocker trong code trước khi import dữ liệu thưa trường

1. **`mapRestaurantToDTO` bịa giá trị khi trường bị thiếu** (`restaurants.service.ts` khoảng dòng 1320–1340):
   - `giaCa` → `'30.000đ - 150.000đ'`
   - `gioMoCua` → `'08:00 - 22:00'`
   - `contactPhone` → `'0901 234 567'`
   - `diaChi` → `'TP. Hồ Chí Minh'`
   - `cuisineTypes` → `['Nhà hàng']`

   Dataset OSM thiếu giá và giờ ở **đa số** bản ghi. Nếu import mà không sửa, người dùng sẽ thấy giá, giờ và số điện thoại giả. Cần làm trước (câu hỏi 35 của handoff).
2. **AI nạp mọi quán, không lọc trạng thái:** `app/db/mongo.py` gọi `collection.find({})`. Quán đang quarantine (`closed`) vẫn vào DataFrame gợi ý của AI. **[CHƯA XÁC MINH]** Core có lọc lại kết quả AI trước khi trả cho client hay không. Import 1.000 quán quarantine sẽ làm rủi ro này lớn hơn. Cần kiểm tra và sửa (áp `publicVisibilityFilter` ở AI hoặc ở Core) trước P4.
3. **`checkIsOpen` dùng giờ của server** (`new Date().getHours()`). Nếu container chạy giờ UTC, kết quả `openNow` lệch 7 giờ. Múi giờ của container **[CHƯA XÁC MINH]**.
4. **Planning điền `open_time: '08:00'` và `close_time: '22:00'` khi thiếu** (`apps/planning-service/src/acl/ai-api.client.ts`): cần được ghi rõ là giả định của bộ tối ưu, không hiển thị như dữ liệu thật.

---

## 11. Kế hoạch local ingestion, backup và staging import

Tất cả bước dưới đây **chưa thực hiện**. Mỗi bước cần chủ dự án cho phép.

1. **Thu thập offline**
   - Tải `vietnam-latest.osm.pbf` từ Geofabrik.
   - Lọc `amenity=restaurant|fast_food|food_court` trong vùng TP.HCM bằng `osmium` (cần cài; chờ duyệt).
   - Lưu vào `.temp/datasets/osm/` của repo BE (đã nằm trong `.gitignore`), kèm `manifest.json`: SHA-256, thời điểm, URL nguồn, giấy phép.
   - Không commit dữ liệu thô.
2. **Normalizer mới** `libs/shared/src/ingestion/osm-restaurant.normalizer.ts` theo mục 5.1, có unit test. Làm thành PR BE riêng.
3. **Dry-run** bằng `runRestaurantIngestionPipeline()` trên `gastro_core_test`. Pipeline đã có sẵn guard: chỉ local, chỉ DB `gastro_core_test`, `--apply` cần `GASTROWISE_ALLOW_LOCAL_INGESTION=true`. Báo cáo: số quán VALID/WARNING/REJECTED, số nghi trùng, số trùng với Cluster01.
4. **Apply local** (chỉ khi được phép): tất cả bản ghi ở `closed` + quarantine. Kiểm tra lại: 178 quán Cluster01 không đổi (đếm và so digest trước/sau).
5. **Xác minh T2/T3** trên Admin local, có ghi bằng chứng.
6. **Staging:**
   - tạo user Atlas chỉ đọc, dry-run so sánh khác biệt (`prepare-atlas-transfer.ts`, chế độ `--apply` đang bị chặn);
   - `mongodump` backup ra ngoài repo, ghi SHA-256, thử restore vào container `--network none`;
   - import vào `gastro_core_staging`, đi qua đủ 5 cổng của `assertFutureApplyGate` (cờ `--apply`, xác nhận host và DB, backup đã kiểm, dry-run sạch, mã phê duyệt của chủ dự án).
   - **Không** đụng `gastro_core` / `gastro_planning`.
7. **Rollback:** dùng `ingestionBatchId` và ledger `ingestion_batches` có sẵn.

---

## 12. Rủi ro, chi phí và các điểm cần chủ dự án phê duyệt

### 12.1 Rủi ro

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| ODbL share-alike: CSDL quán trộn dữ liệu OSM có thể bị coi là “Derivative Database”, phải công bố lại theo ODbL nếu dùng công khai | Cao (pháp lý) | Chủ dự án hoặc giảng viên hướng dẫn quyết định. Có thể tách dữ liệu OSM thành lớp riêng. Luôn ghi “© OpenStreetMap contributors” |
| Hiển thị dữ liệu giả cho quán thiếu trường (10.2.1) | Cao | Sửa mapper trước P1 |
| AI gợi ý quán đang quarantine (10.2.2) | Cao | Kiểm tra và sửa trước P4 |
| Dữ liệu OSM cũ (quán đã đóng nhưng chưa ai sửa trên OSM) | Trung bình | Bắt buộc T2/T3 trước khi public |
| Overture `operating_status` chưa đáng tin | Trung bình | Chỉ dùng như một tín hiệu |
| Lệch địa giới cũ/mới | Trung bình | Giữ địa chỉ gốc, lọc theo toạ độ |
| Ảnh: thiếu nhiều, vướng bản quyền | Cao với trải nghiệm | Mục 7 |
| `crawl_shopeefood.py` trong repo BE giả lập trình duyệt (Selenium, UA giả) với trang có reCAPTCHA | Trung bình (điều khoản) | Không dùng. Cân nhắc gỡ hoặc ghi rõ cảnh báo trong một PR BE riêng |
| Overpass công khai từ chối truy cập tự động | Thấp | Dùng extract Geofabrik |
| Quyền dùng 178 avatar CDN ShopeeFood | Trung bình | Chủ dự án xác nhận |

### 12.2 Chi phí **[ƯỚC TÍNH]**

- **Tiền dữ liệu:** 0 cho OSM, Overture và FSQ OS (tải miễn phí).
- **Công cụ:** `osmium`, `duckdb` (mã nguồn mở).
- **Công người:**
  - pipeline và normalizer: khoảng 2–3 ngày làm việc;
  - xác minh T3: khoảng 20–40 quán/giờ/người trên máy, ít hơn nhiều nếu đến tận nơi;
  - 500 quán T3 ≈ 15–25 giờ công.
- **Google Places:** không dùng để tạo dataset nên không tính chi phí.

### 12.3 Cần chủ dự án phê duyệt

1. Có chấp nhận ODbL (ghi nguồn và share-alike) cho dữ liệu OSM không? Có cần hỏi giảng viên không?
2. Ngưỡng để quán được public: chỉ T3, hay cho phép T2 kèm Admin duyệt?
3. Phạm vi danh mục: chỉ `restaurant`, hay gồm cả `fast_food`, `food_court`, `cafe`?
4. Phạm vi địa lý: TP.HCM cũ (nội thành) trước, hay TP.HCM mới sau sáp nhập?
5. Duyệt các trường provenance và xác minh (5.2), hay chỉ lưu trong manifest?
6. Thứ tự PR code trước khi import: (a) sửa mapper bịa giá trị, (b) lọc visibility ở AI, (c) normalizer OSM.
7. Cho phép cài `osmium`/`duckdb` và tải extract Geofabrik và Overture/FSQ về máy local. FSQ cần tài khoản Hugging Face để đồng ý điều khoản (gated).
8. Cho phép ghi vào `gastro_core_test` local ở P1, và ai sẽ xác minh T3.
9. Quyền dùng 178 avatar CDN ShopeeFood của Cluster01, và việc cần làm với `crawl_shopeefood.py`.
10. Cấp user Atlas chỉ đọc để xác minh `gastro_core_staging` (blocker từ phiên 15).

---

## Phụ lục A. Cách tái lập số liệu đo

- **Cluster01:** đọc `.temp/normalized/cluster01/restaurants.normalized.json` và `.temp/extracted/cluster01/restaurants.raw.json` của clone BE bằng Python. Đếm theo các trường `status`, `quarantineReason`, `giaCa`, `gioMoCua`, `avatarUrl`, `quan`, `cuisines`.
- **`gastro_core_test`:** dùng `mongosh` trong container `gastrowise-mongo-test`. Chỉ chạy `countDocuments` và `aggregate $group`. Credential lấy từ biến môi trường bên trong container, không in ra.
- **OSM:** gửi truy vấn Overpass `out count` như mục 3.1 tới `https://overpass-api.de/api/interpreter`.

## Phụ lục B. Tham khảo

- OpenStreetMap: giấy phép ODbL 1.0 — https://www.openstreetmap.org/copyright
- Overture Places Guide (giấy phép, `confidence`, `operating_status`) — https://docs.overturemaps.org/guides/places
- Ghi chú phát hành Overture 2025-09 (đa giấy phép, `operating_status`) — https://docs.overturemaps.org/blog/2025/09/24/release-notes/
- Foursquare OS Places — https://docs.foursquare.com/data-products/docs/access-fsq-os-places
- Chính sách Google Places API (chỉ `place_id` được lưu) — https://developers.google.com/maps/documentation/places/web-service/policies
- TP.HCM mới có 168 đơn vị cấp xã — https://daibieunhandan.vn/chi-tiet-168-don-vi-hanh-chinh-cap-xa-cua-tp-ho-chi-minh-sau-hop-nhat-10371821.html
- Báo cáo nội bộ (repo BE): `docs/data-ingestion/M10_2_3_*`, `M10_2_4_*`, `M10_2_5_*`, `M10_2_6_*`, `M10_3_*`, `docs/ingestion/M10_7_*`
