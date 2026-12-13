# Nhật ký phiên 37 (2026-12-12): khôi phục, AI Nutrition N1

- Loại phiên: khôi phục → người dùng giao N1 → audit nguồn + chuẩn bị dữ liệu + code validator → PR → bàn giao.
- Kết quả: **N1 = PASS WITH CONDITIONS**. Code, dữ liệu, test và CI đã xong; [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) mở.
  - Điều kiện 1: người dùng review/merge PR.
  - Điều kiện 2: trả lời Q145–Q151 trước N2.
  - Điều kiện 3: nhóm cân công thức (gram hiện đều `null`).
- Không merge, không deploy, không đụng production/Atlas, không thêm dependency, không dùng dịch vụ trả phí, không gọi API FDC.

## 1. Khôi phục (khoảng 15:33 UTC)

- **Thay đổi so với handoff `5450f03`:** người dùng `thienthiencute` **merge [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8)** lúc 15:32:59 UTC.
  - Merge commit `deebfea`, diff 0 file so với head `cadbefd`.
  - CI `main` run 48992082528 **success** (2 job).
  - Repo AI chỉ có workflow CI (`ai-ci.yml`), không tự deploy Modal.
- Các `main` khác không đổi: BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`.
- Render (GET chỉ đọc): avatar `bad-id` → 400; 134 quán công khai / 30 "(Demo)".
- Sao lưu: 3 lần gần nhất fail, lần cuối 12-12 10:00 UTC. Issue BE #60 vẫn mở.
- Local: mọi worktree sạch, trừ symlink `node_modules` đã biết ở `wt-fe-card-redesign` và `wt-fe-honest-detail`.
- Claude đề xuất PR hardening A (Q143). **Người dùng không chọn**, mà giao **N1**. Q143 vẫn mở.

## 2. Yêu cầu N1 (người dùng)

- **Audit nguồn:** Bảng thành phần thực phẩm Việt Nam 2007, USDA FDC. Kiểm license, điều kiện dùng, khả năng tải/lưu. Không giả định được dùng thương mại.
- **Mapping:** tên Việt/Anh; USDA id; chuẩn hoá trên 100 g; tách nguyên liệu và món chế biến.
- **Dữ liệu thử nghiệm:** 5 món, công thức và định lượng tham khảo, ghi nguồn/giả định/giới hạn. Không tự tạo số rồi trình bày như dữ liệu chính thức.
- **Schema:** catalog, ingredient mapping, recipe + serving weight, nutrition values + source, confidence.
- **Đánh giá tích hợp** với `app/nutrition/`.
- **Giới hạn:**
  - chưa API, không đổi `/predict-food`;
  - không dịch vụ trả phí;
  - không tải dữ liệu lớn khi chưa xác minh license;
  - không đưa dữ liệu giả vào catalog production.
- **Git:** nhánh riêng từ `main`, commit `[feat]: thien prepare nutrition dataset`, PR, không merge. Không làm N2.

## 3. Audit nguồn (web, chỉ đọc)

| Nguồn | Bằng chứng | Kết luận |
| --- | --- | --- |
| USDA FDC | API Guide, mục *Licensing*: "public domain … CC0 1.0 Universal"; "No permission is needed for their use, but we request that users list FoodData Central as the source". FAQ: dùng cho "commercial nutrient analysis software and applications". DEMO_KEY 30 request/giờ, 50 request/ngày | **CC0, dùng được** |
| Bảng thành phần thực phẩm Việt Nam 2007 | FAO/INFOODS: bản 2017 "Print-only"; mục 2007 trỏ tới cổng tra cứu của Viện Dinh dưỡng; không trang nào nêu bản quyền/license. Trang INFOODS Asia 404 | **Không tìm thấy license, không dùng** |
| Cổng tra cứu của Viện Dinh dưỡng | FAO ghi "Free access", "Searchable website"; chưa đọc điều khoản của site | Không dùng, không scrape |

## 4. Thực hiện

- **Lấy dữ liệu FDC:**
  - `curl` tới `api.nal.usda.gov` **bị sandbox chặn DNS** (timeout). Lệnh nền đã được dừng.
  - Chuyển sang tải bản dump chính thức qua web-fetch:
    - FNDDS JSON 2024-10-31 (3.6 MB);
    - Foundation JSON 2026-10-29 (0.68 MB);
    - SR Legacy **JSON thất bại** (12.3 MB, vượt giới hạn 10 MB của công cụ), nên dùng **SR Legacy CSV** (6.07 MB, zip hợp lệ).
  - Giải nén vào scratchpad của phiên. **Không commit dump.** SHA-256 ghi trong `sources.json`.
- **Worktree** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n1`, nhánh `feat/ai-nutrition-n1-dataset` từ AI `origin/main` `deebfea`.
- **Commit `dc4cae4`** `[feat]: thien prepare nutrition dataset`, 12 file, +2743 dòng:

| File | Nội dung |
| --- | --- |
| `data/nutrition/sources.json` | 6 nguồn: 3 FDC (CC0, verified, usable); `vn_fct_2007`, `nin_nutrition_portal`, `team_weighed_recipes` (unverified, không usable) |
| `data/nutrition/ingredients.json` | 38 nguyên liệu: 13 exact, 16 close, 7 proxy, 2 unmapped (chả lụa, tía tô/kinh giới) |
| `data/nutrition/dishes.json` | 5 món ứng với 5 lớp `data.yaml`; phở và gỏi cuốn có tham chiếu FNDDS (proxy); công thức nhóm `pending_weighing`, mọi gram `null` |
| `data/nutrition/README.md` | Quy tắc dữ liệu |
| `app/nutrition/dataset.py` | Schema pydantic + validator + `dish_readiness()` + `data_quality()`; không gắn catalog/route |
| `app/nutrition/__init__.py` | Thêm dòng docstring |
| `evaluation/nutrition/{__init__,fdc_extract}.py` | Điền/kiểm số từ bản dump FDC (`--fill` / `--check`), offline |
| `tests/test_nutrition_dataset.py`, `evaluation/tests/test_fdc_extract.py` | Test |
| `docs/ai/NUTRITION_N1_DATASET.md` | Báo cáo N1 (audit, mapping, 5 món, schema, tích hợp, dữ liệu thiếu, Q145–Q151) |
| `docs/ai/NUTRITION_DATA_AUDIT.md` | Thêm 1 dòng trỏ sang N1 |

- **Mọi số** được điền bằng `fdc_extract --fill` (118 trường), không gõ tay.

**Số liệu tham chiếu FNDDS (trên 100 g):**

| Món | Bản ghi FNDDS | kcal | Protein | Carb | Fat | Khẩu phần |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Phở | "Soup, pho, with meat" (2707124) | 77 | 5.81 | 5.6 | 3.33 | 1 cup = 245 g |
| Gỏi cuốn | "Roll with meat and/or shrimp, vegetables and rice paper, not fried" (2708704) | 112 | 5.65 | 17.2 | 2.65 | 1 cuốn = 71 g |

Bánh mì, bún, bột chiên: không có trong FNDDS.

## 5. Lỗi và sự cố trong phiên

1. **Bug thật, bắt được bằng test trước khi push:** `fdc_extract.sync()` gán thẳng object dict của bản ghi nguồn vào dataset, nên `--check` không phát hiện được số bị sửa. Đã sửa bằng `copy.deepcopy`. Test `test_check_reports_a_tampered_value` bảo vệ.
2. **Commit khi test đang đỏ (đã sửa trước khi push):**
   - Lệnh test và lệnh commit được nối bằng `;`, nên commit vẫn tạo ra dù 1 test fail. Nguyên nhân: test isolation tìm chuỗi `data/nutrition` trong mọi file `app/`, kể cả docstring `app/nutrition/__init__.py`.
   - Đã sửa test (chỉ kiểm code runtime ngoài package, thêm test AST "catalog chưa import dataset"), chạy lại toàn bộ xanh, rồi `commit --amend` **trước khi push**. Commit trên GitHub (`dc4cae4`) là bản đã sửa.
3. **PyYAML** không khai báo trực tiếp trong requirements, nên test đọc `names` của `data.yaml` bằng `ast.literal_eval`.
4. **Scratchpad bị dọn khi phiên khởi động lại lúc bàn giao.** Mất bản dump FDC tạm và script phụ; script cập nhật handoff phải tạo lại. Không ảnh hưởng repo hay PR. Phiên sau muốn chạy `fdc_extract --check` thì phải tải lại dump (URL + SHA-256 trong `sources.json`).

## 6. Kiểm thử

**Local** (`.venv` của clone AI, Python 3.9.6), env:
```
MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k YOLO_AUTOINSTALL=False
```

| Lệnh | `main` | Nhánh |
| --- | --- | --- |
| `python -m unittest discover -s tests -p 'test_*.py'` | 67 OK | **93 OK** (gồm golden `/predict-food` với `best.pt` thật) |
| `python -m unittest discover -s evaluation/tests -p 'test_*.py'` | 29 OK | **36 OK** |
| `python -m unittest test_internal_auth.py test_m7_recommender_quality.py test_routing_contract.py` | 24 OK | 24 OK |
| `python -m evaluation.nutrition.fdc_extract --check --sr-legacy-dir … --fndds-json …` | — | `OK: dataset matches the FDC dumps` |
| `py_compile` file mới | — | OK |

**Kiểm thêm:**
- `git diff origin/main` trên `app/core`, `app/api`, `app/schemas`, `main.py`, `api.py`, `modal_app.py`, requirements, `best.pt`, `data.yaml`, `datasets`: **rỗng**.
- **CI** PR #9 run 48994020066 **success**:
  - "Syntax, Lint, Unit & Backend Contract Tests (Python 3.12)";
  - "FastAPI Startup & Live Contract Smoke Test".
  - PR `CLEAN`, 0 review.
- **Ruff advisory** (không chặn merge): 447 lỗi so với 395 trên `main`. Phần tăng chủ yếu là UP006/UP045 (`List`/`Optional`), giữ cùng kiểu với package N0 để tương thích Python 3.9. Ruff fatal (E9/F63/F7/F82) đạt.

**Chưa kiểm:**
- Không có E2E (N1 không có API).
- Chưa đối chiếu số với Bảng thành phần thực phẩm Việt Nam (chưa được phép dùng).

## 7. Câu hỏi mới

Q145–Q151 (mục 18 của handoff và mục 9 của `docs/ai/NUTRITION_N1_DATASET.md`).

## 8. Không làm lại

- Audit license FDC và Bảng thành phần thực phẩm Việt Nam (mục 3).
- Mapping 38 nguyên liệu, chọn 5 món.
- Tra cứu `fdcId`: dùng `fdc_extract --check` để kiểm, không tra tay lại.

## 9. Việc còn lại

- Người dùng review/merge AI PR #9.
- Trả lời Q145–Q151; Q143 (hardening A) và Q144 (dọn worktree) vẫn mở.
- Nhóm cân công thức 5 món theo Q148/Q149, sau đó cập nhật `team_recipe` (`status = weighed`, gram, `serving_grams`, `measured_by`, `measured_on`).
- **N2** (chỉ khi được duyệt):
  - bộ tính từ công thức → `NutritionLookupResult`;
  - quy đổi S/M/L và theo số đơn vị;
  - hệ số hao hụt;
  - API `/nutrition/*` trên Modal app riêng (Q140).
