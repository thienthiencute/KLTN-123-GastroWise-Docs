# Nhật ký phiên 40 (2026-12-13): khôi phục, AI Nutrition N2b API, bàn giao

- **Loại phiên:**
  1. khôi phục (chỉ lập kế hoạch);
  2. người dùng giao N2b (API trên Modal app riêng);
  3. code, test, PR;
  4. bàn giao.
- **Kết quả:** N2b code xong, [AI PR #11](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/11) chờ review. Modal **chưa deploy**.
- **Điểm vào cho phiên sau:** [`docs/development/handoffs/HANDOFF_SESSION_40.md`](../development/handoffs/HANDOFF_SESSION_40.md).
- **Không làm:**
  - merge, deploy (Modal/Render/Vercel/EAS);
  - đụng production/Atlas;
  - thêm dependency;
  - sửa BE/FE/Admin/Mobile;
  - sửa `data/nutrition/`, engine, dataset, catalog;
  - đổi `/predict-food`, `main.py`, `modal_app.py`.

## 1. Khôi phục (lượt 1, chỉ đọc)

- **GitHub khớp handoff `c0174ff`:**
  - AI `main` `3848d77`, PR #10 `82ee8ea` `CLEAN`, CI 4/4 pass, 0 review;
  - BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`;
  - issue #60 mở; sao lưu lần cuối fail 12-12 10:00 UTC.
- **Render:** avatar `bad-id` → 400; 134 quán / 30 "(Demo)".
- **Worktree:** sạch, trừ 2 symlink `node_modules` đã biết.
- **Test N2a local:** 134 / 36 / 24 OK.

## 2. Yêu cầu của người dùng (lượt 2)

- **Điều kiện:** PR #10 phải merge trước; nếu chưa thì dừng.
- **N2b chỉ trong repo AI:**
  - tra nguyên liệu; phân tích món từ công thức và gram đã xác minh;
  - kết quả theo 100 g và khẩu phần; trả nhãn, nguồn, FDC ID, match, blockers;
  - khẩu phần gram và size M; không suy luận S/L hay số đơn vị.
- **Quy tắc:**
  - dùng engine N2a, không viết công thức mới;
  - không biến FNDDS thành số chính thức; không trả số cho PROXY/UNMAPPED;
  - `None` không thành 0; không dùng `available`;
  - `reference_proxy` chỉ khi caller yêu cầu và ghi rõ là tham khảo.
- **Q156:** phải phân biệt license nguồn dinh dưỡng với provenance/license của gram công thức. Không tin cờ license từ client. Chưa xác minh thì không được `recipe_derived`.
- **Không gộp** Q152/Q154 vào task. Nhánh `feat/ai-nutrition-n2b-api`, commit `[feat]: thien integrate nutrition api`, PR, không merge, không deploy.

## 3. Thực hiện

**Kiểm điều kiện:**
- PR #10 đã được `thienthiencute` merge lúc 2026-12-12 17:12:57 UTC (sau lượt khôi phục).
- AI `main` = `584cc39`, `82ee8ea` là tổ tiên. CI `main` run 49002332075 success.
- Các repo khác không đổi.

**Worktree** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2b`, tạo từ `origin/main` `584cc39`.

**Thiết kế:**
- Test cô lập N0 cấm `main.py` và `app/` (ngoài `app/nutrition`) import nutrition. Vì vậy API nằm trong package (`service.py`, `router.py`) và được mount bởi app riêng `nutrition_main.py`.
- Modal app riêng `modal_nutrition_app.py`:
  - image nhẹ: `requirements-nutrition.txt` là tập con, cùng pin;
  - chỉ copy `app/`, `data/nutrition/`, `nutrition_main.py`;
  - secret riêng chỉ có `INTERNAL_AI_KEY`.
- **Cổng Q156** ở tầng service. Lý do: engine/dataset không có thông tin provenance của gram, và không được âm thầm đổi contract N2a.
  - Cổng dựa vào bản ghi nguồn server-side `team_weighed_recipes`, phải `verified` và `usable_for_values`.
  - Món engine coi là `recipe_derived` sẽ bị hạ cấp, bỏ hết số.

**Lỗi phát hiện khi test:**
- Handler 422 mặc định của FastAPI trả lại input. Với `NaN`/`Infinity` thì không encode được JSON → **500**.
- Đã thêm handler 422 không trả input cho app nutrition.
- `main.py` cũng bị (`POST /recommend` `{"query": NaN}` → 500). **Không sửa** vì thuộc nghiệp vụ A → Q158.

**Test và kiểm tra:**
- `tests` 171 OK (134 + 37 mới), gồm golden `/predict-food` với `best.pt` thật; `evaluation/tests` 36 OK; 3 file gốc 24 OK.
- Ruff fatal pass: ruff 0.17.7 cài tạm trong venv scratchpad, không thêm vào repo.
- `py_compile` OK.
- 6 đột biến `service.py` đều bị bắt.
- `git diff origin/main` trên đường dẫn được bảo vệ = 0.
- `import modal_nutrition_app` (modal 1.2.6) OK, không deploy.

**Commit và PR:**
- Commit `bf59c7c`, push qua URL sạch, mở AI PR #11.
- **CI lần 1 đỏ** (run 49003295535 push, 49003326015 pull_request):
  - 2 test cô lập (`test_main_app_does_not_mount_nutrition_routes`, `test_nutrition_app_has_only_health_and_nutrition_routes`) đọc `app.routes`;
  - FastAPI 0.165 trên CI giữ router được include thành một entry (path `''`), còn 0.128 ở local thì trải phẳng;
  - local không có Python 3.12 để chạy đúng phiên bản CI;
  - 169 test còn lại pass trên CI; job startup smoke pass.
- **Sửa:** commit `f449388` đổi sang so sánh OpenAPI `paths` (giống nhau ở cả hai phiên bản). Local 171 OK. Push thêm commit, không force-push.
- **CI lần 2 xanh** trên `f449388` (run 49003617241 push, 49003622777 pull_request): 4/4 job pass, `tests` Ran 171 OK, PR `CLEAN`, 0 review.

## 4. Quyết định chờ người dùng

- **Review/merge PR #11;** xác nhận contract Q155.
- **Mới:**
  - Q157: deploy Modal app nutrition và tạo secret;
  - Q158: sửa NaN → 500 ở `main.py`;
  - Q159: provenance theo từng công thức trong schema N1;
  - Q160: luồng endpoint ảnh.
- **Còn mở:** Q152b, Q154b, Q143–Q145, Q147–Q151.
- **Đã trả lời trong phiên:** Q146, Q153, Q156 (xem `HANDOFF_SESSION_40.md` mục 7).
