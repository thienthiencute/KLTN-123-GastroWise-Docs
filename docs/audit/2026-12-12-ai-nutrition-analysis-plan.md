# GastroWise: Phân tích dinh dưỡng từ ảnh món ăn, audit và kế hoạch (phiên 35)

- Ngày: 2026-12-12. Phiên **chỉ audit và nghiên cứu**: không sửa code, không tạo branch, không commit/push, không đổi dataset, không đụng production, không dùng API AI trả phí, không cài package, không tải model mới.
- Tài liệu này **bổ sung** cho audit phiên 32 (`docs/audit/2026-12-12-ai-nutrition-engine-audit.md` trên Docs PR #5; bản gốc `/Users/thin/Developer/Gastrowise/AI-NUTRITION-AUDIT-2026-12-12.md`). Không lặp lại phần đã có; chỉ ghi lại kết quả kiểm lại, phần mới đo, phần mới xác minh và kế hoạch chi tiết hơn theo phạm vi đã chốt.
- Quy ước: **[đo]** = Claude tự đo trong phiên này; **[s32]** = đo/đọc ở phiên 32, đã kiểm lại là code không đổi; **[nguồn chính thức]** = đọc từ file LICENSE/README gốc hoặc trang của nhà cung cấp; **[chưa xác minh]** = chỉ có nguồn phụ.

---

## 0. Phạm vi đã chốt (từ người dùng)

1. Một món trong một ảnh.
2. Nhiều món trong cùng một ảnh.
3. Nhiều ảnh trong một lần phân tích.
4. Nhận diện và phân tích riêng từng món.
5. Kết quả dinh dưỡng từng món **và** tổng.
6. Người dùng điều chỉnh khẩu phần, hệ thống tính lại.

Ràng buộc: mã nguồn mở và miễn phí, không API AI trả phí, **không tạo số kcal hoặc khối lượng giả**, tách rõ 3 bước: nhận diện, ước lượng khẩu phần, tra cứu dinh dưỡng.

---

## 1. Hiện trạng repo (kiểm lại 2026-12-12)

| Repo | `main` | Liên quan AI Nutrition | Thay đổi so với phiên 32 |
| --- | --- | --- | --- |
| AI (`thienthiencute/…-AI`) | `9932854` | `vision_service.py`, `nutrition_data.py`, `POST /predict-food`, `best.pt` | Không có commit mới từ 2026-12-05; không có nhánh nutrition/vision. PR #6 (draft, không liên quan). |
| BE (`maanxx/…-BE`) | `2b5757f` (merge PR #62 avatar GridFS lúc 14:31 UTC; trước đó `d8d3811`) | `POST /restaurants/search-by-image` (1 file, 8 MB, timeout AI 20 s) | Phần liên quan AI Nutrition không đổi; #62 chỉ đổi luồng avatar. |
| User FE (`maanxx/…-FE`) | `6459537` | `src/app/(main)/ai-nutri/page.tsx` (351 dòng), `ImageSearchModal.tsx`, `RestaurantList.tsx`, `SearchFilterBar.tsx` đều gọi `restaurantApi.searchByImage` | Không đổi. |
| Mobile (`maanxx/…-Mobile`) | `5019d76` | `src/app/ai-nutri.tsx` vẫn là **mô phỏng** (`SAMPLE_DISHES`, `setTimeout`) | Không đổi. |
| Admin FE | `edd6714` | Không liên quan | — |
| Docs | `74d7ea5` (PR #5 head `8f0503d`) | Audit phiên 32 nằm trên nhánh PR #5 | — |

Local: mọi clone và worktree sạch; clone AI local đứng ở `3f56549` (sau `main` 2 commit, cùng blob `best.pt` `99ff6a0`).

## 2. Công nghệ và dataset đang có

### 2.1 Model
- `best.pt`: YOLO11m **detect** (không seg), 5 lớp `Banh-Mi`, `Bot Chien`, `Bun`, `Goi-Cuon`, `Pho`. Test 100 ảnh: mAP50 0.764, mAP50-95 0.437 [s32].
- `yolo11m.pt` (COCO gốc) cũng nằm trong repo và trong image Modal, nhưng không dùng lúc chạy.
- Model sentiment `5CD-AI/Vietnamese-Sentiment-visobert` chạy **cùng container** với YOLO (cả hai lazy load).

### 2.2 Dataset
- **Ảnh nhận diện**: 1000 ảnh export Roboflow, chỉ bbox, gần như chỉ 1 món/ảnh (2/1000 ảnh nhiều lớp) [s32]. Không có nguồn/license (Q124).
- **"Nutrition Dataset"**: **không tồn tại** dưới dạng dataset. Đã tìm trong cả 6 repo (`main`) và thư mục workspace: thứ duy nhất có số dinh dưỡng là dict viết tay `app/core/nutrition_data.py` (khoảng 18 món, theo khẩu phần mô tả bằng chữ, không gram, không nguồn, mặc định 450 kcal cho món lạ). Collection `food_nutrition_dictionary` trong tài liệu AI không có trong code.
- BE có trường `menu_items.calories`, nhưng chỉ được điền bởi seed demo (`demo-seeder.ts`, `demo-accounts.ts`) và pipeline ingest ShopeeFood (giá trị lấy từ nguồn nếu có). **Không dùng được làm dữ liệu dinh dưỡng.**

### 2.3 Luồng upload ảnh hiện tại
```
User FE ai-nutri (1 ảnh, JPG/PNG/WEBP ≤ 8 MB)
  → BE POST /api/v1/restaurants/search-by-image (FileInterceptor 'file', files:1, công khai)
      → AI POST /predict-food (X-Internal-AI-Key, timeout 20 s)
      ← { food_name, confidence, is_confident, detections[], nutrition }
  ← { data: top 5 quán, detectedFood, confidence, isConfident, nutrition (chỉ món chính), similarDishes, touristGuide }
     (BE bỏ detections → client không thể hiện nhiều món)
```
- **Mới phát hiện:** core-service **không có rate limit** cho endpoint này (không có `ThrottlerModule`/`@Throttle`; chỉ có guard riêng cho auth). Giới hạn `limit_req` chỉ nằm trong `nginx/nginx.conf` của stack Docker local; Render gọi thẳng core nên không có lớp này. Endpoint công khai nhận ảnh và gọi model: cần rate limit trước khi cho nhiều ảnh.

## 3. Kết quả đo mới (phiên 35)

### 3.1 RAM và độ trễ `best.pt` trên CPU [đo]
Máy: Mac Apple Silicon, `.venv` của AI repo (ultralytics 8.4.216, torch 2.8.0, CPU, `imgsz=640`, `conf=0.25`), 20 ảnh tập test. Script ở scratchpad, không ghi gì vào repo.

| Luồng torch | Load + ảnh đầu | p50/ảnh | p95/ảnh | 5 ảnh một lần gọi | RAM đỉnh (RSS) |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.6 s | 105 ms | 114 ms | 582 ms | **1514 MB** |
| 2 | 1.4 s | 101 ms | 102 ms | 524 ms | 1607 MB |
| 4 | 1.4 s | 101 ms | 103 ms | 535 ms | 1609 MB |

Diễn giải:
- **RAM đỉnh khoảng 1.5–1.6 GB chỉ riêng YOLO + torch.** Container Modal đang đặt `memory=2048` và còn có thể nạp thêm model sentiment ViSoBERT trong cùng process: **rủi ro thiếu bộ nhớ (OOM)** khi cả hai được gọi. Chưa đo trên Modal.
- Độ trễ gần như không đổi theo số luồng trên Mac (thư viện tăng tốc của Apple). **Số này không đại diện cho CPU x86 trên Modal**; phải đo lại ở đó.
- 5 ảnh khoảng 0.5–0.6 s suy luận trên Mac, nên timeout BE hiện tại (20 s) đủ, cộng thêm cold start.
- ONNX Runtime **chưa đo** (venv không có `onnx`/`onnxruntime`; phiên này không cài package). Đây là cách tiềm năng để giảm RAM; ghi vào milestone.

### 3.2 Ghi nhận phụ
- `modal_app.py` dùng `add_local_dir(".")` với danh sách bỏ qua ngắn, nên image Modal có cả `datasets/` (1000 ảnh) và `yolo11m.pt` không dùng. Tăng thời gian build và có thể cả cold start.

## 4. Đánh giá công nghệ yêu cầu nghiên cứu

License đánh dấu ✅ là đã đọc **file LICENSE/README chính thức** trong phiên này (GitHub API hoặc trang nhà cung cấp).

| Công nghệ | Vai trò đề xuất trong GastroWise | License | Tái sử dụng? | Ghi chú |
| --- | --- | --- | --- | --- |
| **YOLO11m detect (đang có)** | Bước **nhận diện**: món nào, ở đâu, bao nhiêu đơn vị | ✅ AGPL-3.0 (repo `ultralytics/ultralytics`); Ultralytics coi model fine-tune cũng thuộc AGPL | **Có**, giữ làm lõi nhận diện giai đoạn đầu | Cần thêm ảnh nhiều món và lớp mới; quyết định license ở Q118 |
| **YOLO11m-seg** | Tuỳ chọn về sau: mask để tách món trên mâm, đo diện tích | AGPL-3.0 (như trên) | **Chưa**: không có nhãn polygon món Việt | COCO: mask mAP50-95 41.5, khoảng 281.6 ms CPU ONNX, 22.4M tham số [model card, chưa xác minh trên docs chính] |
| **FoodSeg103** | Chỉ để pretrain phân đoạn **nguyên liệu** nếu làm N7 | ✅ Apache-2.0 (repo `LARC-CMU-SMU/FoodSeg103-Benchmark-v1`); **ảnh lấy từ Recipe1M, điều khoản ảnh chưa kiểm** | **Không** dùng cho nhận diện món Việt | 103 nguyên liệu, món Âu/Á; không có bánh phở, bún, rau thơm |
| **Nutrition5k** | Tham khảo **phương pháp** benchmark khẩu phần (cân từng thành phần, RGB-D) | ✅ CC BY 4.0 (README chính thức: dùng cả thương mại, cần ghi nguồn) | **Không** dùng làm dữ liệu dinh dưỡng món Việt | Món căng tin Mỹ, không có món nước; tải đầy đủ **181.4 GB**; chỉ nên đọc metadata nếu cần |
| **USDA FoodData Central** | Bước **tra cứu**: dinh dưỡng nguyên liệu theo 100 g | ✅ CC0 1.0 / public domain (trang FDC); Foundation Foods bản 10/2026 (CSV sửa 2026-11-19), SR Legacy 2018 (bản cuối) | **Có**, nguồn chính | Tải file về, ghi `fdcId`; không gọi API lúc chạy |
| **OpenCV** | Giải mã/kiểm ảnh, xoay EXIF, resize, CLAHE (đã có); sau này đo diện tích mask, phát hiện đĩa/tô làm vật tham chiếu | Apache-2.0 (từ 4.5) | **Có** (đã trong `requirements.txt`) | — |
| **FastAPI** | Endpoint AI mới, `UploadFile` nhiều file, chạy suy luận trong threadpool | MIT | **Có** (đang dùng) | Phải sửa lỗi chặn event loop (W8 phiên 32) |
| RF-DETR (thay thế) | Thay YOLO nếu cần tránh AGPL | ✅ Apache-2.0 (repo `roboflow/rf-detr`; bản detect XL/2XL dùng license riêng PML [s32]) | Chỉ khi Q118 = (b) | Phải train lại |
| SAM 2.1 (công cụ offline) | Sinh mask từ bbox để gán nhãn nhanh (cho N7) | ✅ Apache-2.0 | Chỉ offline | Không chạy production |
| Depth Anything V2 | Không đề xuất | ✅ code Apache-2.0; trọng số Base/Large/Giant CC-BY-NC-4.0 [s32] | Không | Vô dụng với món nước |

**Kết luận công nghệ:** Giai đoạn đầu chỉ cần **YOLO11m detect + OpenCV + FastAPI + USDA FDC + công thức món tự xây**. Segmentation (YOLO11-seg, FoodSeg103, SAM 2) và Nutrition5k chỉ có ích cho nghiên cứu ước lượng khối lượng về sau, và chỉ khi benchmark chứng minh tốt hơn cách đơn giản.

## 5. Kiến trúc đề xuất

### 5.1 Ba bước tách biệt, mỗi bước có nguồn riêng

| Bước | Ai làm | Đầu ra | Nguồn (enum bắt buộc) | Khi không chắc |
| --- | --- | --- | --- | --- |
| **(1) Nhận diện** | AI (YOLO) | `dishId`, `confidence`, `bbox`, `count` | `recognition.source = model` hoặc `user_selected` | `status = low_confidence` / `unknown`; không gán món |
| **(2) Khẩu phần** | Quy tắc + người dùng | `grams`, `size` (S/M/L), `count` | `portion.basis = user_confirmed \| count_based \| default_portion \| unknown` | `grams = null` |
| **(3) Dinh dưỡng** | Tra cứu + tính toán (không AI) | `nutrients` | `nutrition.basis = recipe_derived \| referenced \| unknown`, kèm `sourceIds[]` | `nutrients = null` (không bao giờ 0 hay giá trị mặc định) |

- Mọi con số kcal/macros = **gram khẩu phần × giá trị trên 100 g của món (tính từ công thức) / 100**. Không có nhánh "mặc định".
- **Không có `ai_estimated` cho khối lượng ở giai đoạn đầu.** "Khẩu phần mặc định" là số do nhóm cân thật (phần chuẩn của món), ghi rõ là mặc định để người dùng chỉnh. Chỉ thêm `ai_estimated` khi có milestone segmentation được benchmark (N7).
- Món chưa có công thức có nguồn: vẫn hiện tên món đã nhận diện, nhưng dinh dưỡng là "Chưa có dữ liệu".

### 5.2 Pipeline cho cả 3 trường hợp

```
Request: files[1..5]
 ├─ Mỗi ảnh (độc lập; lỗi một ảnh không làm hỏng cả lô):
 │   ├─ Kiểm MIME/kích thước, giải mã an toàn (OpenCV/Pillow) → lỗi: image.status = invalid
 │   ├─ Xoay theo EXIF, resize cạnh dài 1280, CLAHE (đã có)
 │   ├─ YOLO11m detect (trong threadpool), conf 0.25
 │   ├─ Lọc box: ngưỡng chấp nhận áp cho TỪNG box (hiện chỉ áp box cao nhất)
 │   ├─ Bỏ trùng khác lớp: box IoU > 0.6 khác lớp → giữ box cao hơn, box kia vào alternatives
 │   │   (đã thấy trường hợp 1 tô bị nhận 2 lần ở thử nghiệm phiên 32)
 │   ├─ Gom instance theo loại món:
 │   │     unitType = piece (gỏi cuốn, bánh mì...) → 1 item, count = số box
 │   │     unitType = bowl/plate (phở, bún, bột chiên) → mỗi box 1 item
 │   └─ Không còn box hợp lệ → image.status = no_food
 ├─ Mỗi item: dishId → recipe → per100g → khẩu phần mặc định → nutrients
 └─ Tổng: Σ nutrients của item có includeInTotal = true và nutrients != null
          (item low_confidence/unknown mặc định không cộng; báo excludedItemCount)
```

- **Một ảnh một món (A):** 1 item.
- **Một ảnh nhiều món (B):** nhiều item cùng `imageIndex`. Độ tin cậy thực tế phụ thuộc dataset có ảnh nhiều món hay không (hiện gần như không có, nên cần milestone mở rộng dataset).
- **Nhiều ảnh (C):** chạy (A/B) cho từng ảnh, tổng hợp lại. **Không tự gộp trùng giữa các ảnh** (không có cách tin cậy để biết 2 ảnh có cùng một tô hay không). UI cho người dùng bỏ chọn item hoặc đánh dấu "trùng với món ở ảnh khác"; tổng chỉ tính các item được chọn.

### 5.3 Mapping thực phẩm và tính kcal/macros

```
model class "Pho" ──(class_map v1, khớp chính xác, không khớp chuỗi con)──▶ dish "pho-bo"
dish "pho-bo" ──▶ recipe { yieldGrams: 650, items: [
                     { ingredient: "banh-pho-tuoi", grams: 200 },
                     { ingredient: "thit-bo-than",  grams: 60 },
                     { ingredient: "nuoc-dung-bo",  grams: 350 }, ... ],
                   sourceType: measured, measuredBy, measuredAt }
ingredient "thit-bo-than" ──▶ per100g { energyKcal, proteinG, carbsG, fatG, ... }
                              source: USDA FDC, fdcId: ..., dataset: Foundation Foods 10/2026
dish per100g = Σ(grams_i × per100g_i / 100) / yieldGrams × 100
item nutrients = dish per100g × portion.grams / 100
```
(Số trong ví dụ chỉ minh hoạ cấu trúc, **không phải số liệu**.)

Quy tắc tính:
- Tính trên số chưa làm tròn; chỉ làm tròn lúc hiển thị (kcal số nguyên, macros 1 chữ số thập phân).
- Một nguyên liệu thiếu một chất → chất đó của món là `null` (không coi là 0), trừ khi nguyên liệu được đánh dấu có lượng không đáng kể.
- Nguyên liệu đặc thù Việt (bánh phở, bún, nước dùng, nước mắm) không có sẵn trong USDA: hoặc ánh xạ tới mục USDA gần nhất (ghi `basis = referenced_approx` và ghi chú), hoặc dùng bảng Việt Nam nếu Q119 cho phép. **Không tự đặt số.**
- File dữ liệu có version (`nutritionDbVersion`) và nằm trong repo AI (JSON/CSV + test), như đề xuất phiên 32 mục 7.

### 5.4 Ước lượng khẩu phần theo từng cấp

| Cấp | Cách làm | Khi nào | Nhãn hiển thị |
| --- | --- | --- | --- |
| 0 | Phần chuẩn đã cân của món (S/M/L = hệ số ví dụ 0.75/1/1.3, **hệ số cũng phải do nhóm cân và ghi nguồn**) | Mặc định | "Khẩu phần chuẩn, hãy chỉnh nếu khác" |
| 1 | Đếm đơn vị (gỏi cuốn, bánh mì): `grams = count × gram/đơn vị đã cân` | Món `unitType = piece` | "Theo số lượng nhận diện: 3 cuốn" (người dùng sửa được số) |
| 2 | Người dùng nhập gram hoặc chọn S/M/L | Bất kỳ lúc nào | "Bạn đã chỉnh" (`user_confirmed`) |
| 3 (nghiên cứu) | Mask + vật tham chiếu (đường kính đĩa/tô) để gợi ý S/M/L | Chỉ sau benchmark N6, nếu giảm sai số rõ | "AI ước lượng" |

Không dùng hồi quy khối lượng end-to-end (kiểu Nutrition5k) cho production: không giữ được thang gram khi đổi dataset, không xử lý được món nước [s32].

## 6. Tài nguyên triển khai miễn phí

| Nền tảng | Tài nguyên miễn phí | Chạy được YOLO11m + torch? | Ghi chú |
| --- | --- | --- | --- |
| **Modal (đang dùng)** | Gói Starter $0, **$30 credit compute/tháng** ✅; CPU khoảng $0.0000131/core-giây, RAM $0.00000222/GiB-giây (giá chuẩn; có mức gấp 3 cho non-preemptible) | Có, nhưng `memory=2048` là sát (đo 1.5–1.6 GB chỉ YOLO, chưa tính ViSoBERT) | Ước tính: 1 core + 2 GiB khoảng $0.0000175/giây; mỗi request đơn lẻ giữ container thêm 60 s, khoảng $0.001; $30 tương ứng khoảng vài chục nghìn request rời rạc/tháng ở giá chuẩn, khoảng 1/3 nếu giá non-preemptible. Đủ cho khoá luận. **Không phải miễn phí vô điều kiện:** vượt credit sẽ tính phí. |
| Render Free | 512 MB RAM, 0.1 CPU, ngủ sau 15 phút, mất file khi restart ✅ | **Không** (torch + model vượt 512 MB) | Chỉ hợp cho BE |
| Hugging Face Spaces CPU Basic | Tài liệu: 2 vCPU, 16 GB RAM, ngủ sau 48 giờ không dùng | Có về tài nguyên | **[chưa xác minh]**: nhiều báo cáo trên diễn đàn giữa 2026 nói tài khoản mới bị lỗi quota cpu-basic hoặc cần PRO. Chỉ là phương án dự phòng sau khi kiểm thử bằng tài khoản thật. |
| Colab / Kaggle | GPU miễn phí theo hạn mức | Dùng để **train**, không để phục vụ | Lần train cũ đã chạy trên Colab [s32]. Hạn mức chưa kiểm lại. |

Không cần GPU cho phục vụ suy luận. Cách giảm tài nguyên (chưa đo): xuất ONNX và chạy bằng ONNX Runtime (MIT); tách sentiment và vision thành 2 function Modal riêng; bỏ `datasets/` và `yolo11m.pt` khỏi image.

## 7. License dataset/model: hệ quả cho dự án

| Thành phần | License | Hệ quả |
| --- | --- | --- |
| Ultralytics + `best.pt` | AGPL-3.0 | Dịch vụ qua mạng dùng model này: theo Ultralytics, phải công bố mã nguồn theo AGPL, hoặc mua Enterprise. AI repo đang public nhưng **không có file LICENSE**. Q118. *Không phải tư vấn pháp lý.* |
| Dataset 1000 ảnh | Không rõ | Q124. Nếu không xác định được nguồn thì nên thay bằng ảnh tự chụp ở milestone mở rộng dataset. |
| USDA FDC | CC0 | Dùng tự do; ghi nguồn theo khuyến nghị. |
| Nutrition5k | CC BY 4.0 | Được dùng, cần ghi nguồn. Chỉ dùng tham khảo phương pháp. |
| FoodSeg103 | Apache-2.0 (ảnh từ Recipe1M chưa kiểm) | Chỉ dùng nghiên cứu cho tới khi kiểm điều khoản Recipe1M. |
| Bảng thành phần thực phẩm Việt Nam 2007 | Chưa rõ quyền số hoá | Q119. |
| Model sentiment ViSoBERT | Không khai báo | Q131 (không liên quan trực tiếp, nhưng chung container). |

## 8. API contract đề xuất

### 8.1 AI Service (giữ `POST /predict-food` cho luồng tìm quán)

`POST /nutrition/analyze`: multipart `files` (1..5), yêu cầu `X-Internal-AI-Key`.

```jsonc
200 {
  "schemaVersion": "1",
  "modelVersion": "yolo11m-detect-5cls@99ff6a0",
  "nutritionDbVersion": "2027.01-v1",
  "images": [
    { "index": 0, "status": "ok",       // ok | invalid | no_food
      "message": null,
      "items": [
        { "itemId": "0-0",
          "status": "accepted",          // accepted | low_confidence | unknown
          "recognition": { "dishId": "pho-bo", "label": "Phở bò", "confidence": 0.82,
                           "source": "model", "bboxes": [[x1,y1,x2,y2]],
                           "alternatives": [{ "dishId": "bun-bo-hue", "confidence": 0.31 }] },
          "portion": { "unitType": "bowl", "count": 1, "size": "M", "grams": 650,
                       "basis": "default_portion",
                       "options": { "S": 480, "M": 650, "L": 850 } },
          "per100g": { "energyKcal": 0, "proteinG": 0, "carbsG": 0, "fatG": 0 },   // giá trị minh hoạ
          "nutrients": { "energyKcal": 0, "proteinG": 0, "carbsG": 0, "fatG": 0 }, // null nếu không có dữ liệu
          "nutrition": { "basis": "recipe_derived", "recipeId": "pho-bo@v1", "sourceIds": ["usda-fdc-foundation-2026-10"] },
          "includeInTotal": true }
      ] },
    { "index": 1, "status": "invalid", "message": "Không đọc được ảnh", "items": [] }
  ],
  "totals": { "nutrients": { "energyKcal": 0, "proteinG": 0, "carbsG": 0, "fatG": 0 },
              "includedItemCount": 1, "excludedItemCount": 0, "missingDataItemCount": 0,
              "basis": "included_items_only", "isEstimate": true },
  "sources": [{ "id": "usda-fdc-foundation-2026-10", "name": "USDA FoodData Central", "license": "CC0-1.0", "url": "https://fdc.nal.usda.gov/" }],
  "disclaimer": "Giá trị ước lượng theo khẩu phần chuẩn, không thay thế tư vấn dinh dưỡng."
}
400  không có file / quá 5 file / tất cả ảnh đều invalid
413  một file > 8 MB (giữ cách của BE hiện nay)
503  model chưa sẵn sàng (không lộ chi tiết lỗi)
```

`POST /nutrition/recalculate`: JSON `{ items: [{ dishId, grams | size | count, includeInTotal }] }` → cùng cấu trúc `items` + `totals`, **không chạy model**. Dùng để lấy kết quả chuẩn khi người dùng chốt; còn khi kéo thanh trượt, client tính ngay bằng `per100g × grams / 100` (phép nhân tuyến tính, có test vector chung cho FE và Mobile).

`GET /nutrition/dishes`: danh mục món có công thức, khẩu phần S/M/L, nguồn (để chọn lại món khi nhận nhầm và để hiện "Cách tính").

### 8.2 BE Core (proxy)
- `POST /api/v1/nutrition/analyze`: `FilesInterceptor('files', 5)`, mỗi file 8 MB, kiểm MIME như hiện có, **rate limit theo IP/người dùng** (hiện chưa có), timeout AI tăng theo số ảnh. Truyền nguyên `images[].items` và `totals`, **không bỏ chi tiết** như `search-by-image`.
- `POST /api/v1/nutrition/recalculate` và `GET /api/v1/nutrition/dishes`: proxy.
- Công khai hay bắt đăng nhập, có lưu lịch sử hay không: Q123.
- `search-by-image` giữ nguyên cho luồng tìm quán.

## 9. Hiển thị trên User FE (`/ai-nutri`)

1. **Vùng tải ảnh**: chọn hoặc kéo thả tối đa 5 ảnh, thumbnail, xoá từng ảnh; kiểm định dạng và dung lượng phía client như hiện có (JPG/PNG/WEBP ≤ 8 MB).
2. **Kết quả theo ảnh**: mỗi ảnh một khối, ảnh có khung bbox (tuỳ chọn), danh sách món nhận diện. Ảnh lỗi hiện thông báo riêng, không chặn ảnh khác.
3. **Thẻ món**:
   - tên món và độ tin cậy dạng chữ ("Khá chắc chắn", "Chưa chắc chắn"), không hiện % như độ chính xác;
   - `low_confidence`: hỏi "Đây có phải … không?", cho chọn từ `alternatives` hoặc danh mục món, hoặc bỏ; mặc định không cộng vào tổng;
   - khẩu phần: nút S/M/L, ô gram, hoặc nút +/- số đơn vị cho món đếm được; nhãn `basis` ("Khẩu phần chuẩn", "Theo số lượng nhận diện", "Bạn đã chỉnh");
   - kcal, protein, carbs, fat; `null` hiện "Chưa có dữ liệu", **không bao giờ hiện 0 hay số mặc định**;
   - checkbox "Tính vào tổng" và "Trùng món ở ảnh khác".
4. **Tổng bữa ăn** (cố định ở cạnh hoặc cuối trang): tổng các món được chọn, ghi "Gồm N món, bỏ qua M món", nhãn "Ước lượng".
5. **"Cách tính"** (mở rộng): công thức món, gram từng nguyên liệu, nguồn (USDA FDC, fdcId), version dữ liệu.
6. Liên kết sang luồng cũ: "Tìm quán có món này" (gọi `search-by-image` hoặc tìm theo tên món).
7. Giữ các test hiện có kiểu "không bịa dinh dưỡng khi null"; thêm test tính lại theo test vector.

Mobile: thay màn hình giả `ai-nutri.tsx` bằng cùng contract (camera/thư viện ảnh), làm sau FE.

## 10. Milestone triển khai (chờ duyệt)

Mỗi milestone là một PR riêng, worktree riêng từ `main` mới nhất, không merge, không deploy.

| # | Nội dung | Repo | Test và tiêu chí xong |
| --- | --- | --- | --- |
| **N0: Trung thực và nền móng** | Bỏ mặc định 450 kcal (trả `null`); ảnh hỏng → 400, không lộ `str(e)`; suy luận trong `run_in_threadpool`; ngưỡng cho từng box; bỏ trùng khác lớp; sửa `FOOD_RECOGNITION.md` theo code; script benchmark tái lập; bỏ `datasets/` và `yolo11m.pt` khỏi image Modal | AI | Unit test: món lạ → `nutrition: null`; ảnh hỏng → 400; benchmark ra lại mAP50 0.764 / mAP50-95 0.437; `pytest`, ruff như CI |
| **N1: Nutrition DB v1 + bộ tính** | File `sources`/`ingredients`/`dishes`/`recipes`/`class_map` có version, **chỉ 5 món của model**; nguyên liệu từ USDA FDC (ghi `fdcId`); công thức và khẩu phần chuẩn do nhóm cân (Q120); calculator thuần Python | AI | Test: Σ gram = `yieldGrams`; tuyến tính theo gram; `null` lan truyền; mọi món có nguồn; không còn import dict cũ (Copilot chuyển sang DB mới) |
| **N2: API AI nhiều ảnh, nhiều món** | `/nutrition/analyze`, `/recalculate`, `/dishes`; gom instance; tổng | AI | Contract test A/B/C, ảnh hỏng trong lô, 0 món, quá 5 file, 8 MB; test vector tổng; **đo trên Modal** p50/p95 cho 1 và 5 ảnh, cold start, RAM đỉnh (quyết định tách function hay dùng ONNX) |
| **N3: BE proxy** | Module `nutrition`, multer nhiều file, rate limit, timeout theo số ảnh, kiểu dữ liệu | BE | Spec controller/service; giữ `search-by-image` không đổi; `test:microservices` (mốc 701 trên nhánh #62 trước merge; đo lại trên `main` lúc đó), `tsc -p tsconfig.build.json`, E2E local với AI thật |
| **N4: User FE** | Trang `/ai-nutri` theo mục 9 | FE | Test parser contract, test tính lại theo test vector, test "null không thành 0"; `tsc`, lint, build; E2E trên trình duyệt với stack local |
| N4b: Mobile | Thay màn hình giả | Mobile | `npm test` (mốc 56), kiểm không còn `SAMPLE_DISHES` |
| **N5: Mở rộng dataset** | Ảnh có license rõ (tự chụp hoặc nguồn được phép), **ảnh nhiều món trên cùng bàn**, tập OOD khoảng 100 ảnh; thêm lớp (mục tiêu khoảng 20); train lại trên Colab/Kaggle | AI | mAP theo lớp không giảm ở 5 lớp cũ; báo cáo riêng ảnh nhiều món; tỷ lệ OOD bị gán nhầm ở ngưỡng chọn |
| **N6: Benchmark thực tế** | Khoảng 20 món × 5–10 phần mua thật, cân từng thành phần, chụp có vật tham chiếu | AI, Docs | MAE/MAPE kcal và gram; tách sai số do dữ liệu và do khẩu phần |
| N7 (tuỳ chọn) | YOLO11m-seg + vật tham chiếu gợi ý S/M/L; SAM 2 hỗ trợ gán nhãn offline | AI | Chỉ merge nếu sai số khẩu phần giảm rõ so với cấp 0–2 trên N6 |

Thứ tự phụ thuộc: N0 → N1 → N2 → N3 → N4 (→ N4b); N5 và N6 chạy song song từ sau N0 nhưng phụ thuộc người thật đi chụp/cân.

## 11. Rủi ro

- 🔴 Không có dữ liệu dinh dưỡng có nguồn: cho tới khi N1 xong, mọi số dinh dưỡng hiện tại (dict viết tay) đều không có cơ sở (Q136).
- 🔴 Nhiều món trong một ảnh **chưa đáng tin** với dataset hiện tại (2/1000 ảnh nhiều lớp). Kiến trúc hỗ trợ, nhưng chất lượng phụ thuộc N5.
- 🟠 OOM trên Modal khi vision và sentiment cùng container (2 GB).
- 🟠 Endpoint ảnh công khai không có rate limit; nhiều ảnh sẽ tăng chi phí compute.
- 🟠 AGPL (Q118), dataset không rõ nguồn (Q124).
- 🟠 Món ngoài danh mục bị gán nhầm vào 5 lớp; cần tập OOD để đo.
- 🟡 Gói miễn phí thay đổi (HF Spaces, hạn mức Colab): không phụ thuộc vào chúng khi chưa kiểm.

## 12. Quyết định cần người dùng xác nhận

Câu hỏi cũ vẫn mở: **Q118** (AGPL hay RF-DETR), **Q119** (bảng Việt Nam 2007), **Q120** (ai cân công thức và chụp benchmark), **Q121** (bắt đầu N0 hay N0+N1), **Q122** (giới hạn ảnh: đề xuất 5 ảnh, 8 MB/ảnh), **Q123** (lưu lịch sử, công khai hay đăng nhập), **Q124** (nguồn dataset 1000 ảnh).

Câu hỏi mới:
- **Q136**: Ở N0, số dinh dưỡng viết tay hiện tại: (a) ẩn ngay ("Chưa có dữ liệu" cho tới N1, đề xuất), hay (b) giữ tạm với nhãn "tham khảo, chưa có nguồn"?
- **Q137**: Điều chỉnh khẩu phần: cho cả S/M/L, gram và số đơn vị (đề xuất), hay chỉ S/M/L?
- **Q138**: Nhiều ảnh: mặc định coi mỗi món ở mỗi ảnh là một phần riêng và cộng hết, có nút bỏ chọn/đánh dấu trùng (đề xuất), hay hỏi "các ảnh là cùng một bữa?" trước khi tính tổng?
- **Q139**: Tính lại khi chỉnh khẩu phần: client tính ngay bằng `per100g` + server `/recalculate` khi chốt (đề xuất), hay chỉ server?
- **Q140**: Triển khai: giữ Modal (credit $30/tháng) và cho phép đo trên một app Modal **thử nghiệm riêng** (không phải app production) ở N2, hay chỉ đo local?
- **Q141**: Mobile làm cùng đợt (N4b) hay để sau FE?
- **Q142**: Trang `/ai-nutri` tách hẳn khỏi luồng tìm quán bằng ảnh (đề xuất, chỉ giữ link "Tìm quán có món này"), hay gộp chung một trang?

## 13. Đã làm và chưa làm trong phiên 35

Đã làm:
- Khôi phục trạng thái GitHub và local (khớp handoff phiên 34); lúc bàn giao, #62 đã được merge (BE `main` `2b5757f`) và Render đã chạy bản có #62.
- Kiểm lại AI/BE/FE/Mobile không đổi so với audit phiên 32; tìm "Nutrition Dataset" trong 6 repo và workspace (không có).
- Phát hiện mới: không có rate limit cho endpoint ảnh trên core; vision và sentiment chung container 2 GB; image Modal chứa cả dataset và `yolo11m.pt`.
- Đo RAM đỉnh và độ trễ CPU của `best.pt` (1/2/4 luồng, 1 và 5 ảnh).
- Xác minh license chính thức: Ultralytics AGPL-3.0, RF-DETR Apache-2.0, SAM 2 Apache-2.0, Depth Anything V2 code Apache-2.0, FoodSeg103 Apache-2.0, Nutrition5k CC BY 4.0 (181.4 GB), USDA FDC CC0.
- Kiểm giới hạn Render Free, Modal Starter, HF Spaces.
- Kiến trúc, contract, UI, milestone N0–N7, câu hỏi Q136–Q142.

Chưa làm:
- Không đo trên Modal; không probe AI production.
- Không thử ONNX Runtime (cần cài package).
- Không tải hay chạy YOLO11-seg, FoodSeg103, Nutrition5k.
- Không đọc điều khoản Recipe1M; không kiểm hạn mức Colab/Kaggle.
- Không lấy số liệu USDA cho nguyên liệu cụ thể (thuộc N1).
- Không commit báo cáo này vào repo Docs (chờ người dùng cho phép).

## 14. Nguồn

- Ultralytics license (repo): https://github.com/ultralytics/ultralytics (LICENSE: AGPL-3.0)
- YOLO11 model card (số liệu seg): https://huggingface.co/Ultralytics/YOLO11 , https://docs.ultralytics.com/models/yolo11/
- RF-DETR: https://github.com/roboflow/rf-detr ; SAM 2: https://github.com/facebookresearch/sam2 ; Depth Anything V2: https://github.com/DepthAnything/Depth-Anything-V2
- FoodSeg103: https://github.com/LARC-CMU-SMU/FoodSeg103-Benchmark-v1 , https://arxiv.org/abs/2105.05409
- Nutrition5k: https://github.com/google-research-datasets/Nutrition5k , https://arxiv.org/abs/2103.03375
- USDA FoodData Central: https://fdc.nal.usda.gov/ , https://fdc.nal.usda.gov/download-datasets/ , https://fdc.nal.usda.gov/faq/
- Render Free: https://render.com/docs/free
- Modal pricing: https://modal.com/pricing
- Hugging Face Spaces: https://huggingface.co/docs/hub/main/spaces-gpus , https://discuss.huggingface.co/t/free-cpu-basic-quota-is-0-on-new-account/180764
- Audit phiên 32 (nguồn khác: VinaFood21, UECFoodPix, bảng thành phần thực phẩm Việt Nam, ASEAN FCD): `docs/audit/2026-12-12-ai-nutrition-engine-audit.md` mục 14.
