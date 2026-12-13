# Nhật ký phiên 36 (2026-12-12): khôi phục, AI Nutrition N0

- Loại phiên: khôi phục → báo cáo rủi ro → người dùng duyệt → **code N0 trên repo AI** → PR → bàn giao.
- Kết quả: **N0 = PASS WITH CONDITIONS**. Code, test và benchmark đã xong; [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) mở. Điều kiện: người dùng review/merge PR; PR hardening riêng cho các rủi ro trên nghiệp vụ A; benchmark RF-DETR thật làm sau trên Modal app riêng.
- Không merge, không deploy, không đụng production/Atlas/dataset, không thêm dependency, không phát sinh chi phí.

## 1. Khôi phục

- GitHub khớp handoff phiên 35 `02b130b`:
  - `main`: BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`;
  - PR mở: AI #6 (draft), Docs #4–#8; issue BE #60, #9;
  - sao lưu: lần chạy cuối fail 12-12 10:00 UTC.
- Render (GET chỉ đọc):
  - `GET /api/v1/media/avatars/bad-id` → 400, tức đã có #62;
  - 134 quán công khai / 30 "(Demo)".
- Local: mọi clone/worktree sạch. Clone chính ở nhánh cũ, không dùng để code.

## 2. Yêu cầu mới của người dùng (quyết định)

- **Hai nghiệp vụ độc lập:**
  - **A. Image-based Food Recommendation** (đang chạy): giữ nguyên API, model, pipeline, UI.
  - **B. AI Nutrition** (mới): pipeline riêng. Có thể dùng chung model sau này nếu phù hợp.
- **YOLO/RF-DETR:** không thay YOLO ngay. Benchmark độc lập trên cùng tập ảnh; chỉ đề xuất thay model khi có số liệu và đã đánh giá ảnh hưởng tới cả hai nghiệp vụ.
- **Trả lời các câu hỏi đang mở:**

| Câu | Quyết định |
| --- | --- |
| Q118 | Ưu tiên RF-DETR (Apache-2.0); benchmark YOLO trước khi quyết định thay |
| Q119 | Bảng thành phần thực phẩm Việt Nam 2007 + USDA; phải xác minh license và ghi nguồn |
| Q120 | Nhóm tự cân công thức và tự chụp ảnh benchmark |
| Q121 | Bắt đầu N0, chuẩn bị dữ liệu N1 |
| Q122 | Tối đa 5 ảnh/lần, 8 MB/ảnh |
| Q123 | Lưu lịch sử phân tích, yêu cầu đăng nhập |
| Q124 | Ưu tiên ảnh tự chụp và dataset có license rõ |
| Q136 | (a) Giữ số viết tay trong `/predict-food`, chỉ ghi nhận là chưa xác minh; không phải dữ liệu chính thức của AI Nutrition |
| 450 kcal | Không đổi response endpoint cũ trong N0; package mới không dùng giá trị mặc định (thiếu dữ liệu → `null`/`no_data`) |
| 500 → 400, `run_in_threadpool` + lock | (c) PR riêng, không nằm trong N0 |
| RF-DETR | (a) Chỉ viết adapter, không cài package |
| Q137 | S/M/L, gram và số đơn vị |
| Q138 | Cộng các món được chọn, cho bỏ chọn món trùng, không tự gộp |
| Q139 | FE tính xem trước; BE là nguồn tính chính thức khi xác nhận |
| Q140 | Benchmark trên Modal app riêng, không ảnh hưởng production, có giới hạn chi phí |
| Q141 | Mobile làm sau FE |
| Q142 | Tách `/ai-nutri` khỏi luồng tìm quán bằng ảnh |

- **Lưu ý:** handoff phiên 35 chỉ ghi câu hỏi, chưa có câu trả lời. Claude đã báo điều này; người dùng gửi lại câu trả lời ở phiên 36 (bảng trên).

## 3. Phân tích trước khi code (báo cáo rủi ro)

**Một endpoint AI duy nhất phục vụ cả A và B:** `POST /predict-food`, gồm các file sau trong repo AI:
- `app/api/v1/vision.py`
- `app/core/vision_service.py`
- `app/schemas/vision.py`
- `app/core/nutrition_data.py`
- `best.pt`

**Phía Core và client:**
- Core gọi qua `restaurants.service.ts` `searchByImage`. Core đọc `food_name`, `confidence`, `is_confident`, `message`; chuyển `nutrition` nguyên vẹn; bỏ `detections`.
- Lỗi upstream 400/413/415/422 thành 400; các lỗi khác thành 503.
- FE `/ai-nutri` cũng gọi `search-by-image`, nên B đang dựa vào API của A.
- Mobile không gọi endpoint này.

**Đánh giá từng hạng mục N0 của kế hoạch phiên 35:**
- 450 kcal thành `null`: với 5 lớp hiện tại nhánh này không chạy, nên không đổi gì.
- Ẩn số viết tay: đổi UI `/ai-nutri`.
- 500 thành 400: đổi mapping của Core từ 503 sang 400.
- `run_in_threadpool`: ultralytics không thread-safe, cần lock.
- Ngưỡng từng box, bỏ trùng: đổi danh sách `detections`.
- Xoay EXIF: đổi đầu vào model.

**Phương án người dùng duyệt:** không đổi A; xây B ở package riêng; regression test cho A trước.

## 4. Thực hiện

- **Worktree:** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n0`.
- **Nhánh:** `feat/ai-nutrition-n0-foundation`, tạo từ AI `main` `9932854`, push qua URL sạch.
- **Commit:**

| Commit | Nội dung |
| --- | --- |
| `35e0021` | Regression test `/predict-food` (13 test với model giả + golden 10 ảnh `best.pt` thật), fixture `tests/contracts/fixtures/predict_food_golden.json` |
| `cf5e9df` | Package `app/nutrition/` (`sources`, `schemas`, `detections`, `image_io`, `catalog`) + `tests/test_nutrition_foundation.py` |
| `e6b0793` | Benchmark offline `evaluation/vision/` (`detection_metrics`, `detectors`, `benchmark_detectors`) + `evaluation/tests/test_detector_benchmark.py` |
| `55512ab` | `image_io` không dùng `PIL.Image.open` (tránh bản vá của ultralytics); test đặt `YOLO_AUTOINSTALL=False` |
| `cadbefd` | `docs/ai/NUTRITION_DATA_AUDIT.md`, `docs/ai/AI_NUTRITION_N0.md`, ghi chú trong `docs/ai/FOOD_RECOGNITION.md`, docstring `app/core/nutrition_data.py` |

**Không đổi:**
- `vision_service.py`, `vision.py`, `schemas/vision.py`, `main.py`, `api.py`;
- `best.pt`, `data.yaml`, `datasets/`, requirements, `modal_app.py`.

`nutrition_data.py` chỉ thêm docstring; khi so AST, code giống hệt `main`.

## 5. Kiểm thử

Môi trường local: `.venv` của clone AI, Python 3.9.6, torch 2.8.0, ultralytics 8.4.216, Pillow 11.3.0. CI dùng Python 3.12, torch 2.15.0, ultralytics 8.4.225, Pillow 13.0.0.

| Bộ test | `main` | Nhánh |
| --- | --- | --- |
| `unittest discover -s tests` | 28 OK | **67 OK** |
| `unittest discover -s evaluation/tests` | 10 OK | **29 OK** |
| `test_internal_auth`, `test_m7_recommender_quality`, `test_routing_contract` | 24 OK | 24 OK |
| `py_compile` mọi file `.py` | OK | OK |

- **Kiểm thử ngược (mutation) cho A**, chạy trên bản tạm rồi đã khôi phục file: đổi ngưỡng 0.45→0.5, 450→0, `conf` 0.25→0.3, bỏ CLAHE, 500→400. Cả 5 đều làm test fail.
- **Kiểm thử ngược cho cách ly import:**
  - package import dict cũ → fail;
  - `vision.py` import package → fail.
- **Thứ tự chạy bất lợi** (golden load ultralytics trước, sau đó mới chạy test package): OK.
- **Ruff:** không chạy local vì không cài thêm; để CI chạy.

## 6. Benchmark YOLO (test split 100 ảnh, Mac CPU)

| Tiền xử lý | mAP50 (COCO) | mAP50-95 | mAP50 (kiểu ultralytics) | Top-1 A (đúng/sai/từ chối) | p50/p95 | RAM đỉnh |
| --- | ---: | ---: | ---: | --- | --- | ---: |
| none | 0.714 | 0.413 | 0.713 | 0.70 (70/12/18) | 101/106 ms | 671 MB |
| CLAHE (như A) | 0.653 | 0.383 | 0.654 | 0.66 (66/11/23) | 104/113 ms | 694 MB |

- `ultralytics val` chạy trên **bản sao** test split trong scratchpad (không đụng `labels.cache` đang được track) cho 0.7641 / 0.4369, khớp phiên 32. RAM đỉnh khoảng 4.1 GB (batch 16).
- **Chênh 0.764 / 0.714 có nguyên nhân rõ:** `DetectionValidator.postprocess` gọi NMS với `multi_label=True`, còn chế độ predict (chế độ `/predict-food` dùng) thì không. Ảnh PIL hay đường dẫn, `max_det` và các tham số NMS khác đều cho cùng kết quả.
- **RAM:** predict từng ảnh có RSS đỉnh khoảng 0.67–0.70 GB, khác con số 1.5–1.6 GB của phiên 35. Phiên 35 dùng script khác (1/2/4 luồng, có lượt 5 ảnh). Nguyên nhân chênh chưa xác định; cần đo trên Modal app riêng (Q140).
- Test split có 1/100 ảnh nhiều lớp.
- Kết quả JSON nằm ở scratchpad (không commit): `bench-yolo-test-none.json`, `bench-yolo-test-clahe.json`.

## 7. Phát hiện mới

1. 🟠 **ultralytics có thể tự `pip install pi-heif` khi đang xử lý request.**
   - Cơ chế: `ultralytics/utils/patches.py` vá `PIL.Image.open`; gặp `UnidentifiedImageError` thì gọi `check_requirements("pi-heif")`. Hàm này cài package nếu `YOLO_AUTOINSTALL` bật (mặc định) và máy có mạng.
   - Áp dụng cho `/predict-food` sau khi model đã load.
   - Phát hiện khi test package chạy sau golden test (`ModuleNotFoundError: pi_heif`). Đã kiểm `.venv` local: **không có gì được cài**.
   - Đã xử lý ở B: loader không qua `Image.open`; test đặt `YOLO_AUTOINSTALL=False`.
   - A: chưa sửa. Đề xuất PR hardening đặt `YOLO_AUTOINSTALL=False` trên Modal.
2. 🟡 **CLAHE làm giảm độ chính xác của A** (mục 6). Không sửa; nếu đổi thì làm PR riêng, có golden mới và được duyệt.
3. 🟡 **Tên hiển thị không dấu:** lớp `Bun` trả `food_name` "Bun", `Bot Chien` trả "Bot Chien" (`EN_VI_MAPPING` thiếu key). Đã pin trong test, không sửa.
4. 🟡 **Dict viết tay còn được `nlu_service` (copilot/chat) dùng.** Bảng trong `FOOD_RECOGNITION.md` mâu thuẫn với dict. Khớp chuỗi con gán sai món (ví dụ "Bún Bò" nhận số của "bún", "Phở Gà" nhận số của phở bò).

## 8. CI

AI PR #8 CI **xanh** (run 48991273221, Python 3.12, torch 2.15.0, ultralytics 8.4.225: `tests` 67 OK gồm golden thật, `evaluation/tests` 29 OK, 24 OK, ruff fatal OK, startup smoke OK; PR `CLEAN`). Không có review, chưa merge.

## 9. Không làm lại

- Audit phiên 32/35.
- Regression test và golden của A (chỉ regenerate khi model đổi có chủ đích).
- Benchmark YOLO local.
- Đối chiếu `ultralytics val`.
- Phân tích endpoint/consumer của A.

## 10. Việc còn lại

- Người dùng review/merge AI PR #8.
- PR hardening A, chờ người dùng duyệt khi bắt đầu:
  - ảnh hỏng trả 400 và không lộ `str(e)`;
  - `run_in_threadpool` + lock;
  - `YOLO_AUTOINSTALL=False` trong `modal_app.py`;
  - tuỳ chọn: xem lại CLAHE.
- Chuẩn bị dữ liệu N1 (Q119/Q120): xác minh license Bảng thành phần thực phẩm Việt Nam 2007; lấy `fdcId` USDA cho nguyên liệu; nhóm cân công thức 5 món.
- RF-DETR: fine-tune trên 5 lớp và benchmark trên Modal app riêng có giới hạn chi phí (Q140); lần chạy đầu cần kiểm ánh xạ `class_id` của adapter.
- Không tự làm N1–N7 khi chưa được duyệt.
