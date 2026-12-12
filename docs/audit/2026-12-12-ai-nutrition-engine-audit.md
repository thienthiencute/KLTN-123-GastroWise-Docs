# GastroWise: AI Nutrition Engine, audit và nghiên cứu

- Ngày: 2026-12-12 (phiên 32, phần 2). Phiên chỉ đọc: không sửa code, không tạo branch/worktree, không commit/push, không đụng database, không cài package, không tải model.
- Phạm vi: AI Service (`thienthiencute/KLTN-123-GastroWise-AI`, `main` `9932854`). BE (`maanxx/KLTN-123-GastroWise-BE`, `main` `d8d3811`), User FE (head `e30cbae` của PR #18, đã merge vào `main` `6459537`) và Mobile (`main` `5019d76`) chỉ đọc để xác định contract.
- Quy ước: **[đo]** là số Claude tự đo trong phiên này; **[ghi trong file]** là số đọc từ checkpoint/code; **[tài liệu]** là số từ nguồn ngoài, chưa kiểm chứng trên dữ liệu GastroWise.

---

## 1. Current Implementation Audit

### 1.1 Food Recognition (`app/core/vision_service.py`, 157 dòng)

| Hạng mục | Thực tế trong code/checkpoint |
| --- | --- |
| Model | `best.pt` (40.5 MB), `ultralytics.nn.tasks.DetectionModel`, `task: detect`, kiến trúc `yolo11m.yaml`, fine-tune từ `yolo11m.pt` (COCO). **Chỉ detection, không segmentation.** |
| Huấn luyện [ghi trong file] | 2025-12-04, ultralytics 8.3.234, 50 epoch, imgsz 640, batch 16, `lr0` 0.01, mosaic 1.0, randaugment, tên lần chạy `lan_train_15` (Colab/Drive). |
| Metric lúc train, tập valid 200 ảnh [ghi trong file] | P 0.620, R 0.722, mAP50 0.691, mAP50-95 0.429. |
| Metric tập test 100 ảnh [đo] | P 0.739, R 0.683, **mAP50 0.764, mAP50-95 0.437**. Theo lớp (mAP50-95): Bột chiên 0.643, Bánh mì 0.503, Gỏi cuốn 0.404, Bún 0.323, Phở 0.311. |
| Lớp | 5: `Banh-Mi`, `Bot Chien`, `Bun`, `Goi-Cuon`, `Pho` (`data.yaml`). |
| Dataset trong repo | 1000 ảnh (train 700, valid 200, test 100), nhãn chỉ có bbox (5 token/dòng, không polygon). Tên file dạng export Roboflow (`*.rf.*`). Không trùng ảnh gốc giữa các tập [đo theo tên gốc; chưa kiểm near-duplicate]. **Không có file ghi nguồn hay giấy phép dataset.** |
| Nhiều món trong một ảnh | Model trả nhiều box. Nhưng dataset gần như không có cảnh nhiều món: chỉ **2/1000 ảnh có hơn 1 lớp**; phần lớn là ảnh 1 món (train: 529/700 ảnh có 1 box). Box nhiều chỉ do nhiều đơn vị cùng loại (vd. nhiều cuốn gỏi cuốn). |
| Thử ghép 4 món (1 ảnh ghép 2×2: Phở, Bún, Bột chiên, Bánh mì) [đo, chỉ 1 mẫu, mang tính minh hoạ] | Trả về Phở 0.76, Bánh mì 0.45, Bún 0.42, Phở 0.29; **Bột chiên bị bỏ sót hoặc nhầm thành Phở**. Với ngưỡng 0.45 của service, chỉ Phở đạt "tin cậy". |
| Ngưỡng | `conf=0.25` khi suy luận; ngưỡng chấp nhận `CONFIDENCE_THRESHOLD = 0.45` chỉ áp lên **box có confidence cao nhất**; NMS IoU mặc định 0.7. |
| Fallback | Không có box hoặc max conf < 0.45: `food_name=null`, `is_confident=false`, vẫn trả `detections` (cả box dưới ngưỡng, mỗi box có dinh dưỡng). Model không load được: 503. Mọi lỗi khác (kể cả ảnh hỏng): **500 với `detail=str(e)`**. |
| Tiền xử lý | CLAHE trên kênh L (OpenCV), nếu thiếu `cv2` thì bỏ qua. Không giới hạn kích thước, không kiểm MIME ở tầng AI (BE đã kiểm). |
| Tên món | `EN_VI_MAPPING` trong `app/config.py` → `.title()` → tra bảng dinh dưỡng. Đủ cho cả 5 lớp hiện có. |
| Hiệu năng [đo] | 107 ms/ảnh trên CPU **Apple Silicon** (không phải máy Modal), 30 ảnh test. Chưa đo trên Modal. |
| Tải model | Lazy load lần gọi đầu (cold start). `model(...)` là lời gọi đồng bộ nằm trong `async def`, nên **chặn event loop** của toàn service trong lúc suy luận. |
| Món Việt | Chỉ 5 món. Các món hay gặp khác (cơm tấm, bún bò Huế, bánh xèo, hủ tiếu…) đều ngoài danh mục: model sẽ hoặc bỏ qua, hoặc **gán nhầm vào 1 trong 5 lớp** (vd. bún bò Huế rất có thể thành "Bun" hoặc "Pho"). Chưa có tập ảnh ngoài danh mục (OOD) để đo tỷ lệ nhầm này. |
| Giấy phép | Checkpoint tự ghi `license: AGPL-3.0`. Xem mục 4.1. |

### 1.2 Nutrition (`app/core/nutrition_data.py`, 36 dòng)

- `VIETNAMESE_FOOD_NUTRITION` là **dict Python viết tay**, 26 khoá nhưng chỉ khoảng 18 món (có khoá trùng có dấu/không dấu). Không có "Nutrition Dataset" nào khác trong repo; `docs/ai/FOOD_RECOGNITION.md` mô tả collection `food_nutrition_dictionary`, nhưng collection này **không tồn tại trong code**.
- Schema: `calories` (int), `protein_g`, `carbs_g`, `fat_g`, `serving_desc` (chuỗi). Không có gram, vi chất, chất xơ, natri, đường.
- Đơn vị: **theo một khẩu phần mô tả bằng chữ** ("1 tô phở bò tái chín"), không theo 100 g, không có khối lượng khẩu phần.
- Nguồn: **không ghi nguồn, không có giấy phép, không có công thức hay định lượng nguyên liệu**. Số liệu không khớp ngay cả với tài liệu của chính repo (code: phở 460 kcal; `FOOD_RECOGNITION.md`: 480 kcal/550 g).
- Ánh xạ: khớp chính xác → khớp chuỗi con (`key in lower or lower in key`) → **mặc định 450 kcal / 18 g / 55 g / 12 g cho món không có trong bảng**. Với 5 lớp hiện tại thì nhánh mặc định không chạy tới, nhưng sẽ chạy ngay khi thêm lớp mới, tức là **dinh dưỡng bịa** (trái nguyên tắc M13.1). Khớp chuỗi con có thể chọn nhầm món (vd. tên ngắn khớp vào tên dài).
- Tính toán: không có tính toán. Chỉ tra bảng rồi trả nguyên.
- Nhiều món và tổng hợp: mỗi box có `nutrition` riêng, nhưng **không có tổng bữa ăn**. Nếu cộng các box thì sẽ tính trùng: "Gỏi cuốn" ghi khẩu phần "3 cuốn", trong khi dataset gán **một box cho mỗi cuốn**.
- Bảng này còn được Copilot dùng (`nlu_service.py`: intent `ask_nutrition`, `.get()` không có mặc định).

### 1.3 API và tích hợp

| Tầng | Thực tế |
| --- | --- |
| AI | `POST /predict-food` (multipart `file`, 1 ảnh), yêu cầu `X-Internal-AI-Key`. Response `VisionPredictResponse { food_name, original_name, confidence, is_confident, detections[{food_name, vietnamese_name, confidence, bbox, nutrition}], nutrition, message }`. |
| BE Core | `POST /restaurants/search-by-image` công khai, `FileInterceptor('file')` **1 file**, 8 MB, JPEG/PNG/WEBP, timeout AI 20 s. Lỗi AI được đổi qua `toAiClientException` (400/503). Response: `{ data: top 5 quán khớp tên món, detectedFood, confidence, isConfident, nutrition (chỉ món chính), englishName, similarDishes, touristGuide, total }`. **`detections` bị bỏ**, nên client không thể hiển thị nhiều món. Chưa thấy giới hạn tần suất riêng cho endpoint này (chưa kiểm throttler toàn cục). |
| User FE | `src/app/(main)/ai-nutri/page.tsx` và `ImageSearchModal.tsx` gọi `restaurantApi.searchByImage(file)`, 1 ảnh. Hiện kcal/protein/carbs/fat và câu "Số liệu tham khảo, có thể khác tùy khẩu phần thực tế". Có test `ai-integration.test.ts`: không bịa dinh dưỡng khi `nutrition` null. |
| Mobile | `src/app/ai-nutri.tsx` là **mô phỏng hoàn toàn**: `SAMPLE_DISHES` viết cứng (ảnh Unsplash, 420/680/280 kcal) và `setTimeout`, **không gọi API**. Trùng Q99 cũ. `ai-assistant.tsx` hiển thị `nutrition_card` của Copilot. |
| Tài liệu và code lệch | `docs/ai/FOOD_RECOGNITION.md` ghi ngưỡng 0.65, NMS 0.45, endpoint `/v1/vision/predict`, mixup, độ trễ CPU 210 ms; code dùng 0.45, 0.7, `/predict-food`, không mixup. |

### 1.4 Test, CI, dependency, deploy

- Test vision: chỉ `tests/contracts/test_error_contract.py` (model `None` → 503). **Không có test nhận diện, test dinh dưỡng, hay test metric model**; CI không chạy `best.pt`.
- CI `ai-ci.yml`: Python 3.12, cài torch CPU, py_compile, ruff (chặn lỗi fatal), unit/contract test.
- Dependency (`requirements.txt` đã ghim): `ultralytics==8.4.225`, `torch==2.15.0`, `torchvision==0.29.2`, `opencv-python-headless==5.1.0.95`, `transformers==5.25.0`. Checkpoint được train bằng 8.3.234; `.venv` local dùng 8.4.216 vẫn load và chạy được [đo].
- Deploy: Modal (`modal_app.py`), `memory=2048`, không khai báo GPU hay CPU (dùng mặc định của Modal), `scaledown_window=60`. `best.pt` và `yolo11m.pt` (không dùng lúc chạy) đều nằm trong image. Image Docker local khoảng 11.5 GB (gồm CUDA wheels). Theo audit phiên 30, AI production đang `degraded`; **phiên này không probe Modal**, nên chưa biết `/predict-food` trên production có chạy không.

---

## 2. Những gì thực sự hoạt động

1. Nhận diện **1 trong 5 món** trên ảnh rõ, 1 món: mAP50 0.764 trên tập test [đo].
2. Trả nhiều box, kể cả nhiều đơn vị cùng loại.
3. Từ chối khi max confidence < 0.45 (UI có thông báo trung thực).
4. Tra dinh dưỡng mỗi món theo một khẩu phần cố định.
5. Luồng User FE → BE → AI chạy được với 1 ảnh (đã kiểm ở các phiên trước trên stack local); BE kiểm định dạng và kích thước ảnh.

Chưa có: segmentation, khối lượng (gram), dữ liệu theo 100 g, công thức món, vi chất, tổng bữa ăn, nhiều ảnh, nguồn dữ liệu, độ tin cậy của khẩu phần, Mobile gọi API thật.

## 3. Điểm yếu và nguyên nhân

| # | Điểm yếu | Nguyên nhân gốc |
| --- | --- | --- |
| W1 | Chỉ 5 món, hay gán nhầm món ngoài danh mục | Dataset 1000 ảnh, 5 lớp, không có lớp "khác/không phải món" và không có tập OOD |
| W2 | Nhiều món trong ảnh chưa đáng tin | Dataset gần như chỉ có ảnh 1 món (2/1000 ảnh nhiều lớp); ngưỡng chỉ xét box cao nhất |
| W3 | Dinh dưỡng không có nguồn, không gram | Bảng viết tay theo khẩu phần, không có công thức |
| W4 | Giá trị mặc định 450 kcal | Thiết kế fallback "luôn có số" |
| W5 | Cộng các box sẽ tính trùng | Đơn vị nhãn (mỗi cuốn) khác đơn vị khẩu phần (3 cuốn) |
| W6 | BE bỏ `detections`; FE/Mobile chỉ có 1 món | Contract thiết kế cho "tìm quán theo món", không cho dinh dưỡng |
| W7 | Mobile AI Nutri là màn hình giả | Chưa bao giờ nối API |
| W8 | Lỗi ảnh hỏng thành 500 và lộ `str(e)`; suy luận chặn event loop | Bắt `Exception` chung; gọi model đồng bộ trong `async def` |
| W9 | Không có test hay benchmark trong CI | Model nằm ngoài pipeline test |
| W10 | Nguồn gốc dataset và giấy phép không rõ; YOLO theo AGPL-3.0 | Không ghi chép lúc train; repo public nhưng không có file LICENSE |
| W11 | Tài liệu lệch code | Tài liệu viết theo mục tiêu, không theo thực tế |

---

## 4. Công nghệ miễn phí phù hợp

### 4.1 Nhận diện và phân đoạn

| Công nghệ | Chức năng | Giải quyết được gì cho GastroWise | License | Phần cứng | Cần train lại | Chi phí vận hành | Hạn chế với món Việt |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **YOLO11m detect (đang dùng)** | Detection | Nhận món, đếm đơn vị, nhiều món nếu dataset có cảnh nhiều món | **AGPL-3.0**: Ultralytics nói rằng cả model đã fine-tune cũng thuộc AGPL; dùng qua SaaS/API mà không mở toàn bộ mã nguồn thì phải mua Enterprise License | CPU khoảng 0.1 s/ảnh [đo, máy Mac]; RAM khoảng 1 GB | Có: thêm lớp, thêm ảnh nhiều món | Chỉ CPU, không tốn thêm | Phải tự gom ảnh có nhãn |
| **YOLO11m-seg** | Instance segmentation (mask) | Diện tích mask cho bước ước lượng khẩu phần; tách các món riêng trên mâm cơm | AGPL-3.0 (như trên) | CPU chậm hơn detect khoảng 1.2–1.5× (ước tính, chưa đo) | Có: cần nhãn polygon | Như trên | Không có dataset mask món Việt công khai có license rõ |
| **RF-DETR / RF-DETR-Seg** (Roboflow) | Detection và segmentation | Thay YOLO nếu cần tránh AGPL | **Apache-2.0** cho bản Seg Nano→2XL và detect Nano→Large; **detect XL/2XL theo PML 1.0** (không phải Apache) | Có GPU thì tốt hơn; CPU dùng được với bản nhỏ | Có | Như trên | Như trên |
| **SAM 2.1** (Meta) | Phân đoạn theo prompt (box/điểm) | **Dùng offline**: lấy bbox YOLO có sẵn làm prompt để sinh mask, rút ngắn công gán nhãn polygon | Apache-2.0 (code và checkpoint) | GPU; CPU khoảng vài giây/ảnh [tài liệu bên thứ ba] | Không | Không chạy production | Không biết tên món, chỉ tách vùng |
| **OpenCV** | Tiền xử lý, đo diện tích, phát hiện hình tròn đĩa/tô | CLAHE (đã có), đo pixel mask, ước lượng đường kính tô/đĩa làm vật tham chiếu | Apache-2.0 | CPU | Không | Không đáng kể | Tô/đĩa có kích thước không chuẩn |
| **FoodSeg103** | Dataset segmentation 103 **nguyên liệu**, 7118 ảnh (ảnh lấy từ Recipe1M) | Huấn luyện trước (pretrain) phân đoạn nguyên liệu | Các bản mirror ghi Apache-2.0; **ảnh có nguồn Recipe1M, quyền dùng ảnh chưa xác minh** | GPU để train | Có | Train một lần | Món Âu; không có bánh phở, bún, rau thơm Việt |
| **UECFoodPix Complete** | 10 000 ảnh, mask 103 lớp món Nhật | Tham khảo | **Chỉ dùng cho nghiên cứu phi thương mại** | — | — | — | Món Nhật |
| **VinaFood21** (UIT) | Phân loại 21 món Việt, 13 950 ảnh | Mở rộng lớp món Việt | **Chưa tìm thấy license**; phải hỏi nhóm tác giả | — | Chỉ phân loại, cần gán box | — | Ảnh 1 món |

### 4.2 Dinh dưỡng và khẩu phần

| Công nghệ/dataset | Chức năng | Ứng dụng | License | Phần cứng | Train | Hạn chế món Việt |
| --- | --- | --- | --- | --- | --- | --- |
| **Nutrition5k** (Google, CVPR 2021) | Khoảng 5000 đĩa thật, ảnh RGB-D, khối lượng từng thành phần, dinh dưỡng | Benchmark phương pháp ước lượng khối lượng; pretrain hồi quy | Các mirror ghi CC BY 4.0; **chưa đọc được file LICENSE gốc** | GPU để train | Có | Món căng tin Mỹ; không có món nước. Có nghiên cứu năm 2026 cho thấy model ước lượng khối lượng từ một ảnh **không giữ được thang gram khi chuyển sang dataset khác** |
| **Ước lượng khối lượng từ 1 ảnh** (vd. Shao và cộng sự 2023) | Ước lượng khối lượng từ ảnh | Tham khảo kiến trúc | Tuỳ bài báo | GPU | Có | Báo cáo MAPE năng lượng 11.47% **trên Nutrition5k, chụp từ trên xuống**. Không áp dụng trực tiếp cho tô phở (nước dùng, độ sâu) |
| **Depth Anything V2 Small** | Ước lượng độ sâu từ 1 ảnh | Thêm thông tin thể tích cho món khô | **Small: Apache-2.0; Base/Large/Giant: CC-BY-NC-4.0 (cấm thương mại)** | CPU được (ViT-S) | Không, nếu dùng zero-shot | Độ sâu tương đối, cần vật tham chiếu; món nước gần như vô dụng |
| **Công thức + định lượng nguyên liệu** | Dinh dưỡng món = Σ(gram nguyên liệu × giá trị/100 g) | **Lõi được đề xuất**: tính được, giải thích được, gắn được nguồn | Tự xây | Không cần | Không | Cần nhóm tự cân và ghi công thức chuẩn |

### 4.3 Cơ sở dữ liệu dinh dưỡng

| Nguồn | Nội dung | License | Đánh giá |
| --- | --- | --- | --- |
| **USDA FoodData Central** (Foundation, SR Legacy) | Hàng nghìn thực phẩm, theo 100 g, nhiều vi chất | **CC0 / public domain**, đề nghị ghi nguồn; API miễn phí (1000 request/giờ), có file tải về | Dùng được cho nguyên liệu chung (thịt bò, gạo, trứng, rau). Nên **tải file về, ghi `fdcId`**, không phụ thuộc API lúc chạy |
| **Bảng thành phần thực phẩm Việt Nam** (Viện Dinh dưỡng, 2007) | Theo 100 g phần ăn được, có món và nguyên liệu Việt (bánh phở, bún, nước mắm…) | **Chưa tìm thấy điều khoản sử dụng hay license số hoá**; là tài liệu xuất bản có bản quyền | Đúng nhất cho món Việt. Chỉ nhập dữ liệu khi người dùng hoặc giảng viên xác nhận được quyền dùng (Q119). Có thể trích dẫn trong khoá luận |
| **ASEAN Food Composition / Thai FCD** (INMU, Mahidol) | Bảng ASEAN có Việt Nam (từ 1996) | Thai FCD: miễn phí cho mục đích phi thương mại kèm ghi nguồn; dùng khác cần xin phép bằng văn bản. Bảng ASEAN chưa rõ | Dùng làm tham chiếu chéo |
| **Open Food Facts** | Sản phẩm đóng gói | ODbL (theo hiểu biết chung, chưa kiểm lại trong phiên này) | Ít liên quan đến món ăn ở quán |

Lưu ý: "tải được miễn phí" không có nghĩa là "được dùng thương mại". Trong danh sách trên, nguồn duy nhất có thể dùng mà không cần hỏi thêm là USDA FDC.

## 5. So sánh phương án

| Phương án | Mô tả | Ưu | Nhược | Kết luận |
| --- | --- | --- | --- | --- |
| **P1: Recipe-first (đề xuất)** | Giữ YOLO11m detect; mỗi lớp ánh xạ tới một món có công thức chuẩn (gram nguyên liệu); khẩu phần mặc định theo món (S/M/L), người dùng chỉnh; dinh dưỡng tính bằng công thức từ bảng 100 g có nguồn | Không thêm model, giải thích được, kiểm thử được, chạy CPU | Khối lượng mặc định không phản ánh đúng phần ăn thực tế | Làm trước (M0–M3) |
| P2: P1 + segmentation để ước lượng khối lượng | Thêm YOLO11m-seg (cùng framework), diện tích mask kèm vật tham chiếu (đường kính tô/đĩa) để chọn S/M/L | Tách được món trên mâm cơm, khẩu phần có cơ sở hơn | Cần gán polygon (dùng SAM 2 hỗ trợ), cần benchmark để chứng minh tốt hơn P1 | Chỉ làm khi benchmark P1 cho thấy sai số khẩu phần là nguồn lỗi lớn nhất |
| P3: Ước lượng khối lượng end-to-end (RGB-D/depth) | Hồi quy gram/kcal trực tiếp, kiểu Nutrition5k | Kết quả nghiên cứu tốt trên dataset của chính họ | Không chuyển được thang gram sang dataset khác; món nước; cần GPU và dữ liệu cân | Không đề xuất cho production; có thể là phần nghiên cứu phụ trong khoá luận |
| P4: Đổi sang RF-DETR (Apache) | Bỏ phụ thuộc AGPL | License dễ thương mại hoá | Phải train lại, viết lại pipeline | Chỉ làm nếu chọn hướng thương mại (Q118) |

**Tách hai nhánh:**
- *Food Segmentation* tách các **thực phẩm đặt riêng biệt** (mâm cơm: cơm, canh, thịt kho, rau). Có ích khi có nhiều món riêng, và dùng được pixel.
- *Dish Composition Analysis* với **món hỗn hợp** (phở, bún bò, cơm tấm): nguyên liệu chìm trong nước hoặc chồng lên nhau, phân đoạn pixel không thấy được bánh phở dưới nước dùng. Vì vậy dùng **công thức chuẩn + tuỳ chọn người dùng** (thêm trứng, ít bánh, thêm thịt). Có thể bổ sung detection topping nhìn thấy được (trứng, chả, sườn) ở giai đoạn sau.

## 6. Kiến trúc Nutrition Engine đề xuất

```
Ảnh (1..N)
 └─ [Tính toán] Kiểm tra định dạng/kích thước, giải mã an toàn, lỗi từng ảnh không làm hỏng cả lô
 └─ [Tính toán] Tiền xử lý: EXIF xoay ảnh, resize, CLAHE (đã có)
 └─ [AI] Nhận diện món: YOLO11m detect → box, lớp, confidence
 └─ [Quy tắc] Gom instance: nhiều box cùng lớp kiểu đếm (gỏi cuốn, nem) → 1 món, số lượng = số box;
                            lớp kiểu tô/đĩa → mỗi box là 1 phần; box chồng nhau (IoU cao) → bỏ trùng
 └─ [AI, tuỳ chọn M5] Segmentation: mask → diện tích → gợi ý S/M/L
 └─ [Tra cứu] Ánh xạ lớp → dish_id (bảng ánh xạ có version; không khớp chuỗi con)
 └─ [Tra cứu] Công thức món: danh sách nguyên liệu và gram cho 1 phần chuẩn
 └─ [Ước lượng/người dùng] Khẩu phần: mặc định theo món (nguồn: ai_estimated / default_portion),
                                      người dùng xác nhận gram hoặc S/M/L (user_confirmed)
 └─ [Tra cứu] Dinh dưỡng nguyên liệu theo 100 g (USDA FDC / bảng Việt Nam nếu được phép)
 └─ [Tính toán] Dinh dưỡng món = Σ gram_i × giá trị_i / 100, nhân hệ số khẩu phần
 └─ [Tính toán] Kết quả từng món kèm nguồn, độ tin cậy, các trường "chưa xác định"
 └─ [Tính toán] Tổng bữa ăn: cộng các món được chấp nhận; món dưới ngưỡng hoặc chưa xác nhận
                             để riêng, không cộng ngầm
```

- AI chỉ dùng ở bước nhận diện (và segmentation nếu có). Mọi con số dinh dưỡng đều là **tra cứu + tính toán theo công thức**, kiểm thử được bằng unit test.
- Trường hợp A (1 ảnh 1 món), B (1 ảnh nhiều món), C (nhiều ảnh) dùng **chung một pipeline**: C chỉ chạy pipeline cho từng ảnh rồi tổng hợp. Mặc định **không** tự gộp trùng giữa các ảnh (2 ảnh cùng một tô phở sẽ bị tính 2 lần); client hỏi người dùng "Các ảnh là một bữa hay nhiều phần ăn?", hoặc cho bỏ chọn từng món trước khi tính tổng.
- Không bao giờ trả số mặc định cho món không có dữ liệu: trả `nutrition: null`, `status: "unknown"`.
- Chạy suy luận trong threadpool (`run_in_threadpool`) và bắt lỗi giải mã ảnh thành 400.

## 7. Schema dữ liệu đề xuất

Giai đoạn đầu lưu **dạng file có version trong repo AI** (JSON/CSV kèm test), không phải MongoDB: không chạm DB production, review được qua PR, CI kiểm được.

```text
nutrition_sources        { id, name, publisher, version, license, url, retrievedAt, notes }
ingredients              { id, nameVi, nameEn, per100g: { energyKcal, proteinG, carbsG, fatG, fiberG?, sodiumMg?, sugarG?, ...micros },
                           sourceId, sourceRef (vd. fdcId), edibleFraction?, dataQuality: referenced|derived }
dishes                   { id, nameVi, aliases[], modelClasses[], unitType: bowl|plate|piece|cup,
                           defaultPortion: { unit, grams, sizes: { S, M, L } }, recipeId }
dish_recipes             { id, dishId, yieldGrams, items: [{ ingredientId, grams, optional, note }],
                           sourceType: measured|published_recipe|estimated, sourceId?, author, measuredAt? }
food_portion (per item)  { grams, basis: user_confirmed|ai_estimated|default_portion|unknown, size?: S|M|L, count? }
nutrition_result (item)  { dishId|null, label, detection: { imageIndex, confidence, bbox|mask? },
                           portion, nutrients: { energyKcal, proteinG, ... } | null,
                           provenance: { nutrientSource: referenced|recipe_derived|unknown, sourceIds[], recipeId? },
                           confidence: { recognition: 0..1, portion: high|medium|low, data: high|medium|low },
                           status: accepted|low_confidence|unknown }
analysis_confidence      Không gộp thành một số "độ chính xác". Giữ 3 trục riêng (nhận diện / khẩu phần / dữ liệu)
```

Phân biệt bắt buộc (enum, không suy diễn trên client):
- dinh dưỡng có tham chiếu → `referenced`;
- tính từ công thức → `recipe_derived`;
- khối lượng người dùng xác nhận → `user_confirmed`;
- khối lượng AI ước lượng → `ai_estimated`;
- khối lượng mặc định → `default_portion`;
- chưa xác định → `unknown` (giá trị `null`, không phải 0).

## 8. API contract cần thay đổi

**AI** (giữ nguyên `POST /predict-food` để tương thích; thêm mới):

```
POST /nutrition/analyze      multipart: files[] (1..5), portions? (JSON: [{imageIndex, itemIndex, grams|size}]), locale?
200 {
  schemaVersion: "1",
  images: [{ index, status: ok|invalid|no_food, message?, items: [NutritionResult...] }],
  meal: { totals: { energyKcal, proteinG, carbsG, fatG, ... }, includedItemCount, excludedItemCount,
          totalsBasis: "accepted_items_only", isEstimate: true },
  sources: [NutritionSource...], modelVersion, nutritionDbVersion, disclaimer
}
400 không có ảnh / quá 5 ảnh; ảnh hỏng → ảnh đó status=invalid (không làm hỏng cả lô)
503 model chưa sẵn sàng
POST /nutrition/recalculate  JSON: items + portions đã sửa → tính lại (không chạy model)
GET  /nutrition/dishes       danh mục món, công thức, nguồn (để client hiện "Cách tính")
```

**BE Core**: thêm `POST /nutrition/analyze` (công khai hoặc yêu cầu đăng nhập, Q123), `FilesInterceptor('files', 5)`, mỗi ảnh 8 MB, có rate limit, timeout theo số ảnh. Proxy nguyên `items` + `meal`, **không bỏ chi tiết**. Giữ `search-by-image` cho luồng tìm quán; có thể thêm `detections` vào đó (thay đổi không phá vỡ).

## 9. Tác động đến BE, User FE, Mobile

- **BE**: module/endpoint mới, kiểu dữ liệu mới, multer nhiều file, rate limit, test contract. Không cần collection mới nếu chưa lưu lịch sử (Q123).
- **User FE**: trang `ai-nutri` tải nhiều ảnh, danh sách món theo ảnh, chỉnh khẩu phần (gram hoặc S/M/L), tổng bữa ăn, nhãn nguồn và độ tin cậy, "Cách tính". Giữ nguyên tắc hiện có: `null` thì không bịa.
- **Mobile**: thay màn hình giả `ai-nutri.tsx` bằng camera/gallery + API thật (đồng thời xử lý Q99). Gỡ `SAMPLE_DISHES`.
- **Copilot**: chuyển sang dùng cùng nutrition DB mới (bỏ dict cũ).

## 10. Phần cứng và chi phí vận hành

- P1 chạy hoàn toàn trên CPU: YOLO11m khoảng 0.1 s/ảnh trên Mac [đo]. Trên Modal với cấu hình CPU mặc định thì **chưa đo**; cần đo p50/p95 và cold start trước khi chốt.
- Chi phí Modal [tài liệu, giá có thể đổi]: CPU khoảng $0.0000131/core-giây, RAM khoảng $0.00000222/GiB-giây; gói Starter có **$30 credit/tháng**. Với 1 core + 2 GiB, mỗi giây khoảng $0.0000175. Chi phí thật phụ thuộc chủ yếu vào thời gian container sống thêm 60 s sau request (`scaledown_window`) và cold start, nên ở quy mô khoá luận gần như nằm trong credit miễn phí. Không cần GPU cho production ở P1/P2.
- Train lại: Colab/Kaggle GPU miễn phí (như lần train cũ trên Colab) là đủ cho YOLO11m 20 lớp vài nghìn ảnh.
- P3 (depth, end-to-end) cần GPU khi train, và có thể cần cả khi chạy: tốn hơn và phức tạp hơn.

## 11. Kế hoạch theo milestone (chưa bắt đầu, chờ xác nhận)

| Milestone | Nội dung | Repo | Tiêu chí xong |
| --- | --- | --- | --- |
| **N0: Trung thực + nền móng** | Bỏ mặc định 450 kcal (trả `null`); lỗi ảnh hỏng → 400; suy luận trong threadpool; sửa `FOOD_RECOGNITION.md` theo đúng thực tế; ghi nguồn và license dataset/model; script benchmark tái lập (tập test hiện có) | AI | Unit test fallback và ảnh hỏng; benchmark in ra mAP giống báo cáo này |
| **N1: Nutrition DB v1** | File `ingredients`/`dishes`/`dish_recipes`/`sources` cho 5 món hiện có + khoảng 15 món phổ biến; dữ liệu nguyên liệu từ USDA FDC (CC0); công thức do nhóm cân; bộ tính toán thuần Python có test | AI | 100% món của model có công thức; test: tổng gram, đơn vị, null propagation, nguồn |
| **N2: API v2 + tổng hợp** | `/nutrition/analyze` 1..5 ảnh, gom instance, tổng bữa ăn, `/recalculate`; BE proxy; FE UI; Mobile thay màn hình giả | AI, BE, FE, Mobile | Contract test 3 trường hợp A/B/C; ảnh hỏng trong lô; E2E local |
| **N3: Mở rộng nhận diện** | Gom dataset có license rõ (ảnh tự chụp, nguồn được phép), thêm **ảnh nhiều món trên cùng bàn** và ảnh OOD; khoảng 20 lớp; train lại YOLO11m detect | AI | mAP50-95 ≥ mốc hiện tại trên lớp cũ; báo cáo theo lớp; tỷ lệ OOD bị gán nhầm |
| **N4: Benchmark dinh dưỡng thực tế** | Bộ đánh giá món Việt có cân (mục 12) | AI, Docs | Báo cáo MAE/MAPE, không tuyên bố độ chính xác ngoài số đo |
| N5 (tuỳ chọn) | YOLO11m-seg + vật tham chiếu → gợi ý S/M/L; SAM 2 hỗ trợ gán nhãn offline | AI | Chỉ merge nếu sai số khối lượng giảm rõ so với N4 |

## 12. Test strategy và tiêu chí nghiệm thu

- **Nhận diện**: top-1 accuracy theo ảnh; P/R/mAP50/mAP50-95 theo lớp; confusion matrix; tỷ lệ ảnh OOD bị nhận nhầm ở ngưỡng 0.45 (cần tập OOD khoảng 100 ảnh món ngoài danh mục và ảnh không phải món ăn).
- **Segmentation (nếu N5)**: mask mAP, mIoU.
- **Khối lượng**: MAE (g) và MAPE theo món; tỷ lệ món nằm trong ±20%.
- **Dinh dưỡng**: MAE kcal/protein/carbs/fat, tách hai nguồn lỗi: (1) cùng gram thật + công thức → sai số do dữ liệu; (2) gram ước lượng → sai số do khẩu phần.
- **Nhiều ảnh**: 1, 3, 5 ảnh; có ảnh hỏng trong lô; tổng = Σ từng món (test thuộc tính).
- **Hiệu năng**: p50/p95 trên Modal cho 1 và 5 ảnh, cold start, RAM đỉnh.
- **Bộ dữ liệu thực tế đề xuất**: khoảng 20 món × 5–10 lần mua ở quán khác nhau. Cân tổng (cân bếp ±1 g), tách và cân từng thành phần khi được (bánh, thịt, nước dùng), chụp 2–3 góc có vật tham chiếu. Nutrition tham chiếu = gram cân thật × bảng 100 g. Ghi phiếu đo (CSV) có người đo và ngày.
- **Nguyên tắc**: không ghi con số độ chính xác nào lên UI hay khoá luận nếu không có benchmark tương ứng. UI luôn ghi "ước lượng".

---

## 13. Câu hỏi cần người dùng quyết định

- **Q118 (license YOLO)**: AI repo đang public nhưng không có file LICENSE. Ultralytics nói rằng model đã fine-tune cũng thuộc AGPL-3.0; muốn dùng qua API mà không mở toàn bộ mã nguồn thì cần Enterprise License. Chọn (a) giữ YOLO, công bố mã nguồn theo AGPL-3.0 (hỏi giảng viên/nhóm, nhất là khi Mobile đang ghi MIT), hay (b) lên kế hoạch chuyển sang RF-DETR (Apache-2.0)? *Đây không phải tư vấn pháp lý.*
- **Q119**: Có được phép dùng số liệu Bảng thành phần thực phẩm Việt Nam 2007 trong sản phẩm không (cần hỏi Viện Dinh dưỡng hoặc giảng viên), hay chỉ dùng USDA FDC (CC0) cộng công thức tự cân?
- **Q120**: Ai cân và ghi công thức chuẩn, ai chụp bộ benchmark có cân?
- **Q121**: Bắt đầu từ N0 (đề xuất), hay N0 + N1 cùng lúc?
- **Q122**: Giới hạn số ảnh mỗi lần (đề xuất 5) và kích thước (8 MB như hiện tại)?
- **Q123**: Có lưu lịch sử phân tích dinh dưỡng theo người dùng không (liên quan quyền riêng tư và schema DB)? Endpoint công khai hay yêu cầu đăng nhập?
- **Q124**: Nguồn gốc dataset 1000 ảnh hiện tại (Roboflow workspace nào, license gì)?

## 14. Nguồn tham khảo

- Ultralytics license: https://ultralytics.com/license, https://www.ultralytics.com/blog/is-yolo-free-for-commercial-use, https://community.ultralytics.com/t/yolov11-agpl-license-for-on-premises-use/1529
- RF-DETR: https://roboflow.com/blog/rf-detr-segmentation, https://pypi.org/project/rfdetr-onnx/, https://roboflow.com/model/rf-detr-segmentation
- SAM 2: https://github.com/facebookresearch/sam2
- FoodSeg103: https://arxiv.org/abs/2105.05409, https://huggingface.co/datasets/EduardoPacheco/FoodSeg103
- UECFoodPix Complete: https://mm.cs.uec.ac.jp/uecfoodpix/
- VinaFood21: https://arxiv.org/abs/2108.02929v1
- Nutrition5k: https://arxiv.org/abs/2103.03375, https://cs.paperswithcode.com/dataset/nutrition5k, https://arxiv.org/pdf/2610.29025 (gram scale không chuyển được giữa dataset)
- Ước lượng khẩu phần: https://arxiv.org/abs/2308.01810v1, https://arxiv.org/pdf/2310.11702, https://arxiv.org/html/2602.05078v1
- Depth Anything V2: https://github.com/DepthAnything/Depth-Anything-V2
- USDA FDC: https://fdc.nal.usda.gov/api-guide, https://fdc.nal.usda.gov/download-datasets, https://catalog.data.gov/dataset/usda-national-nutrient-database-for-standard-reference-legacy-release
- Bảng thành phần thực phẩm Việt Nam: https://trungtamthuoc.com/bai-viet/thanh-phan-cua-thuc-pham-1-co-so-de-xay-dung-che-do-an-p1, https://baoquocte.vn/ra-mat-ung-dung-dinh-duong-viet-378041.html
- ASEAN/Thai FCD: https://inmu.mahidol.ac.th/aseanfoods/composition_data.html, https://inmu.mahidol.ac.th/thaifcd/content/term-and-condition
- Modal pricing: https://modal.com/pricing

Các license ghi "chưa xác minh" ở trên cần kiểm tra lại trên file LICENSE gốc trước khi dùng.
