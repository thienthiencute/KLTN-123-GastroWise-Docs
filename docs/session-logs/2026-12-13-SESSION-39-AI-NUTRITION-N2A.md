# Nhật ký phiên 39 (2026-12-13): khôi phục, AI Nutrition N2a engine, audit dữ liệu, bàn giao

- **Loại phiên:**
  1. khôi phục (chỉ lập kế hoạch);
  2. người dùng duyệt N2a kèm yêu cầu audit dữ liệu;
  3. code, test, PR;
  4. bàn giao.
- **Kết quả:** N2a code xong, [AI PR #10](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/10) chờ review.
- **Điểm vào cho phiên sau:** [`docs/development/handoffs/HANDOFF_SESSION_39.md`](../development/handoffs/HANDOFF_SESSION_39.md).
- **Không làm:**
  - merge, deploy;
  - đụng production/Atlas;
  - thêm dependency;
  - sửa BE/FE/Admin/Mobile;
  - sửa `data/nutrition/`;
  - đổi `/predict-food`.

## 1. Khôi phục

GitHub khớp handoff `f85907e`:
- `main`: AI `3848d77` (CI success), BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`.
- PR mở: AI #6 (draft cũ), Docs #4–#8.
- Issue BE #60 mở. Sao lưu: lần cuối fail 12-12 10:00 UTC.
- Render (chỉ GET): avatar `bad-id` → 400; 134 quán, trong đó 30 "(Demo)".
- Worktree sạch, trừ 2 symlink `node_modules` đã biết.

## 2. Yêu cầu của người dùng (N2a)

- Engine thuần trong repo AI: tra nguyên liệu, tính từ công thức đã xác minh, 4 chỉ số, chuẩn hoá 100 g/khẩu phần, nhãn `recipe_derived`/`reference_proxy`/`no_data`, giữ nguồn/mapping/ghi chú.
- **Không:**
  - coi CC0 là đại diện chính xác;
  - trả FNDDS dưới nhãn `available`;
  - để proxy thành `recipe_derived`;
  - tự điền gram hoặc số;
  - tính khi còn `PROXY`/`UNMAPPED`.
- **Audit:** 4 `CLOSE` thiếu note và 7 `PROXY`. Chỉ đề xuất, không tự sửa dataset.
- Nhánh `feat/ai-nutrition-n2a-engine`, commit `[feat]: thien implement nutrition engine`, PR, không merge, không deploy. Cập nhật Docs PR #5 + handoff.

## 3. Thực hiện

**Worktree** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2a`, tạo từ `origin/main` `3848d77`.

**Dump FDC:**
- `curl` tới `fdc.nal.usda.gov` chạy được (khác phiên 37, khi phải dùng web-fetch).
- Tải SR Legacy CSV, FNDDS JSON, Foundation JSON vào scratchpad. SHA-256 cả 3 khớp `sources.json`.
- `fdc_extract --check` → `OK`.
- Dump không commit; scratchpad sẽ bị xoá.

**Code:** commit `82ee8ea`.
- `engine.py`;
- `test_nutrition_engine.py` (32 test);
- sửa nhỏ `test_nutrition_dataset.py` (cho phép `engine.py` import dataset);
- docstring `__init__.py`;
- `docs/ai/NUTRITION_N2A_ENGINE.md`.

**Test local:**
- `tests` 134 OK, `evaluation/tests` 36 OK, 3 file gốc 24 OK.
- Golden `/predict-food` chạy với `best.pt` thật.
- `git diff` các đường dẫn được bảo vệ = 0.

**Mutation:** 4 đột biến (bỏ cổng readiness, `None`→0, luôn gắn số tham chiếu, lộ số nguồn không license) đều làm test fail.

**PR:** push qua URL sạch, mở AI PR #10. CI: **xanh**, PR `CLEAN`. 2 job × 2 lần chạy (push run 49001757020, pull_request run 49001784276) đều pass: `Syntax, Lint, Unit & Backend Contract Tests (Python 3.12)` (ruff fatal "All checks passed", `tests` Ran 134) và `FastAPI Startup & Live Contract Smoke Test`. Ruff advisory (không chặn) có cảnh báo style trên `engine.py` (UP006/UP035/UP045 do dùng `typing.List`/`Optional` để tương thích Python 3.9, như cả repo; vài C408). 0 review, chưa merge.

## 4. Audit dữ liệu (tóm tắt)

Chi tiết: repo AI `docs/ai/NUTRITION_N2A_ENGINE.md` mục 4 và `HANDOFF_SESSION_39.md` mục 5.

**4 nguyên liệu CLOSE:**
- `chili_red_raw`, `lettuce_raw`, `soy_sauce`: giữ mapping, có đề xuất note.
- `shrimp_cooked`: 171971 (119 kcal, có thể có phụ gia) hay 175180 (99 kcal). Cần người dùng quyết.

**7 nguyên liệu PROXY:**
- `cooking_oil`, `tapioca_starch`: đề xuất CLOSE + note.
  - Dầu ăn thông dụng đều 884 kcal / 100 g fat.
  - FNDDS "Rice paper" dùng chính 169717 làm bột năng.
- `vinegar`: tuỳ người dùng.
- `beef_broth`, `baguette_vn`, `liver_pate`, `mayonnaise`: giữ PROXY, không có bản ghi tốt hơn rõ rệt.

**Hệ quả:** nếu duyệt các đề xuất, `bot_chien` chỉ còn chờ nhóm cân.

## 5. Quyết định chờ người dùng

- review/merge PR #10;
- Q152 (152b), Q154 (154b);
- Q146, Q149;
- **mới:** Q155 (cách N2b nối kết quả vào API/catalog), Q156 (Q151 có bắt buộc trước `recipe_derived` không);
- còn mở: Q143–Q145, Q147, Q148, Q150, Q151, Q153.
