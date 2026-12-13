# GastroWise — Bàn giao phiên 40 (điểm vào khôi phục)

> **Đã cũ:** AI PR #11 đã được merge lúc 2026-12-12 17:29:15 UTC (AI `main` `c0d8124`), ngay sau khi file này được push. Điểm vào mới: [`HANDOFF_SESSION_41.md`](HANDOFF_SESSION_41.md).

- **Thời điểm:** 2026-12-13 giờ Việt Nam (≈ 2026-12-12 17:30 UTC), cuối phiên 40.
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_40.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_40.md`.
- **Dành cho:** ChatGPT và Claude Code ở phiên sau.
  - File này tự đủ để bắt đầu phiên 41.
  - Lịch sử phiên 5–40 nằm trong [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md). Bàn giao trước đó: [`HANDOFF_SESSION_39.md`](HANDOFF_SESSION_39.md).
  - Nhật ký phiên 40: [`docs/session-logs/2026-12-13-SESSION-40-AI-NUTRITION-N2B.md`](../../session-logs/2026-12-13-SESSION-40-AI-NUTRITION-N2B.md).
- **Quy tắc:** GitHub luôn thắng file này. Phải kiểm lại bằng `gh` trước khi làm.
  - ChatGPT không có quyền truy cập máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.
- **Ngày giờ:** máy local theo giờ Việt Nam (UTC+7). Mốc GitHub ghi theo UTC, nên "12-12 17:12 UTC" là sáng sớm 12-13 giờ Việt Nam.

## 0. Tóm tắt

**N2a đã merge. N2b (Nutrition API) đã code xong, chờ review.**

- **AI PR #10 (N2a)** được người dùng `thienthiencute` merge lúc 2026-12-12 17:12:57 UTC:
  - AI `main` = **`584cc39`** (merge commit), chứa commit N2a **`82ee8ea`**;
  - CI `main` run 49002332075: success.
- **[AI PR #11](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/11) (N2b):**
  - nhánh `feat/ai-nutrition-n2b-api`, cha `584cc39`, 2 commit: **`bf59c7c`** `[feat]: thien integrate nutrition api` và **`f449388`** `[fix]: thien use openapi paths in nutrition isolation tests` (head);
  - CI: xem mục 3. **Chưa merge, chưa deploy.**
- **API `/nutrition/*`** chạy trên **app FastAPI riêng** `nutrition_main.py` và **Modal app riêng** `gastrowise-ai-nutrition` (`modal_nutrition_app.py`).
  - **Modal chưa deploy**, secret chưa tạo.
  - `main.py`, `modal_app.py`, `/predict-food`, `best.pt`, engine, dataset, `data/nutrition/` **không đổi**.
- **Cổng Q156 (provenance gram công thức):** API chỉ công bố `recipe_derived` khi nguồn server-side `team_weighed_recipes` là `verified`.
  - Hiện nguồn này `unverified`, nên **mọi món đều bị chặn**.
  - Kết quả hiện tại: `pho_bo`, `goi_cuon` → `reference_proxy`; 3 món còn lại → `no_data`. **Không có số chính thức nào.**

**Việc tiếp theo:**
- người dùng review/merge PR #11;
- quyết định deploy Modal (Q157);
- trả lời Q152b/Q154b (dữ liệu) và Q158–Q160;
- sau đó mới tới N3 (BE proxy). Mọi bước đều phải được duyệt.

**Deploy production:** vẫn **NOT READY** (sao lưu fail, issue #60, quán demo công khai).

## 1. Dự án và mục tiêu

GastroWise là khoá luận tốt nghiệp của nhóm 123. Chức năng chính:
- tìm quán ăn;
- gợi ý cá nhân hoá;
- Copilot hội thoại;
- nhận diện món ăn qua ảnh;
- lộ trình ẩm thực;
- đánh giá cộng đồng;
- cổng quản trị.

Hai nghiệp vụ AI độc lập:
- **A. Image-based Food Recommendation:** AI `POST /predict-food` → Core `/restaurants/search-by-image` → FE.
  - **Giữ nguyên API, model (`best.pt`), pipeline và UI.**
- **B. AI Nutrition:** package riêng `app/nutrition/` trong repo AI; từ N2b có app riêng `nutrition_main.py`.
  - **Không tạo số kcal hoặc gram giả.**
- **Lộ trình:**
  - N0 (nền tảng) ✅ → N1 (dataset) ✅ → N2a (engine) ✅ → **N2b (API, Modal app riêng) ⏳ PR #11**;
  - sau đó: N3 (BE proxy) → N4 (FE `/ai-nutri`) → Mobile;
  - endpoint ảnh: chưa lên lịch (Q160).

## 2. Kiến trúc repository

| Thành phần | Repo | Công nghệ | Deploy |
|---|---|---|---|
| Core API + Planning API | `maanxx/KLTN-123-GastroWise-BE` | NestJS + Mongoose | Render (free tier) |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | Vercel |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15 | Vercel |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo | EAS |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, YOLO11m (`best.pt`, 5 lớp) | Modal: app `gastrowise-ai` (`modal_app.py`, production) và app **`gastrowise-ai-nutrition`** (`modal_nutrition_app.py`, **chưa deploy**). Repo chỉ có CI, **không tự deploy**. |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | không có CI |

- **Thư mục local:** `/Users/thin/Developer/Gastrowise/` là thư mục cha, **không phải Git repo**.
  - Clone `KLTN-123-GastroWise-<Repo>` đang ở nhánh cũ, **không dùng để code**.
  - Mỗi task làm trong worktree riêng `wt-<repo>-<task>`.
- **Push:** qua URL sạch `https://github.com/<owner>/<repo>.git`, vì remote `origin` có nhúng credential. **Không in URL remote, secret hay mật khẩu demo.**

## 3. Trạng thái GitHub thực tế (kiểm cuối phiên 40)

| Repo | `main` HEAD | PR mở | Ghi chú |
|---|---|---|---|
| AI | **`584cc39`** (merge #10; CI success, run 49002332075) | **#11 `f449388` (N2b)**, #6 (draft cũ M13.3, `bdc21f8`) | #8 (N0), #9 (N1), #10 (N2a) đã merge |
| BE | `2b5757f` | không có | Issue **#60 mở** (0 comment) |
| FE | `6459537` | không có | |
| Admin-FE | `edd6714` | không có | |
| Mobile | `5019d76` | không có | |
| Docs | `74d7ea5` | #4 `8258316`, **#5 (handoff)**, #6 `b3e5ad2`, #7 `2bc13de`, #8 `eb601fc` | không có CI |

**CI PR #11 (head `f449388`):** **xanh**, PR `CLEAN`, 0 review.
- 2 job × 2 lần chạy đều pass: push run 49003617241, pull_request run 49003622777.
  - `Syntax, Lint, Unit & Backend Contract Tests (Python 3.12)`: ruff fatal "All checks passed"; `tests` Ran 171 OK, `evaluation/tests` 36 OK, 24 OK.
  - `FastAPI Startup & Live Contract Smoke Test`.
- Ruff advisory (không chặn) vẫn báo cảnh báo style như trước, cả repo.
- **Lần chạy đầu trên `bf59c7c` đỏ** (run 49003295535, 49003326015):
  - 2 test cô lập đọc `app.routes`. FastAPI 0.165 trên CI giữ router được include thành một entry, còn 0.128 ở local thì trải phẳng.
  - Đã sửa bằng commit `f449388` (so sánh OpenAPI `paths`), push thêm commit, không force-push.

**Ngoài GitHub:**
- **Render (chỉ GET):** avatar `bad-id` → 400; 134 quán công khai, trong đó 30 "(Demo)".
- **Sao lưu MongoDB:** lần chạy cuối 2026-12-12 10:00 UTC, **fail**.

**Worktree:**
- `wt-ai-nutrition-n2b`: nhánh `feat/ai-nutrition-n2b-api` (head `f449388`), sạch, đã push.
- `wt-ai-nutrition-n0`, `wt-ai-nutrition-n1`, `wt-ai-nutrition-n2a`: nhánh đã merge. Chỉ dọn khi người dùng đồng ý (Q144).
- `wt-docs-m13-3`: nhánh Docs #5.
- `wt-fe-card-redesign`, `wt-fe-honest-detail`: chỉ có symlink `node_modules` chưa track (đã biết).

## 4. N2b: API và contract

### 4.1 File (repo AI, PR #11)

| File | Vai trò |
|---|---|
| `app/nutrition/service.py` (mới) | Chính sách công bố: cổng Q156, ẩn số nguyên liệu không đủ điều kiện, số tham chiếu chỉ khi yêu cầu, model request/response. **Không có công thức tính riêng:** mọi số đến từ engine N2a. |
| `app/nutrition/router.py` (mới) | Route `/nutrition/*`, bắt buộc `X-Internal-AI-Key`. |
| `nutrition_main.py` (mới) | App FastAPI riêng: health `/` + router. Không nạp MongoDB/YOLO/torch/pandas. Handler 422 không trả lại input. |
| `modal_nutrition_app.py` (mới) | Modal app `gastrowise-ai-nutrition`. Chỉ copy `app/`, `data/nutrition/`, `nutrition_main.py`. Secret riêng `gastrowise-ai-nutrition-secrets` (chỉ `INTERNAL_AI_KEY`), `memory=512`, `scaledown_window=60`. |
| `requirements-nutrition.txt` (mới) | Tập con của `requirements.txt`, cùng phiên bản. **Không thêm dependency.** |
| `tests/test_nutrition_api.py` (mới) | 37 test. |
| `tests/test_nutrition_dataset.py` | Cho phép thêm `service.py`, `router.py` đọc dataset; `catalog.py` vẫn bị cấm. |
| `app/nutrition/__init__.py` | Docstring. |
| `docs/ai/NUTRITION_N2B_API.md` (mới) | Thiết kế, contract, ví dụ, kiểm thử. |

### 4.2 Endpoints

Mọi route cần header `X-Internal-AI-Key`: thiếu → 401, sai → 403. Riêng health `/` không cần.

| Method | Path | Kết quả |
|---|---|---|
| GET | `/` | Health: số món, số nguyên liệu, `recipe_provenance_verified`. |
| GET | `/nutrition/dishes` | Mỗi món: `dish_key`, `model_class` (lớp `best.pt`), tên, `data_quality`, `official`, `blockers`. Kèm `recipe_provenance_blockers`. |
| GET | `/nutrition/dishes/{dish_key}?include_reference_values=false` | `DishResponse`: `nutrition` (`DishNutrition` của N2a), `official`, `reference_values_included`, `reference_notice`. |
| POST | `/nutrition/dishes/{dish_key}/portion` | Body `{"unit": "grams"\|"size"\|"count", "amount"?, "size"?}` → `PortionResponse`: `data_quality`, `official`, `portion` (`PortionResult`), `blockers`. |
| GET | `/nutrition/ingredients/{ingredient_id}` | `IngredientResponse`: `ingredient` (`IngredientLookup` của N2a), `official`. |

- **Định dạng id:** `^[a-z0-9_]{1,64}$`. Sai dạng → 422; không tồn tại → 404.
- **Lỗi 422** trả `{"detail": [{"type", "loc", "msg"}]}`, không kèm input.

**Khẩu phần:**
- `grams`: `amount` trong khoảng 0 < g ≤ 5000.
- `size`: chỉ `M` có số (bằng `serving_grams` đã cân). `S`/`L` → `nutrients = null` kèm `reason`.
- `count`: `amount` nguyên 1–50, luôn `nutrients = null` kèm `reason` (chưa có gram mỗi đơn vị).
- Món không `recipe_derived` → 200, `nutrients = null`, `reason = "dish is <label>: no official numbers"`.

**Cách gọi (local):**
```bash
cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2b
export INTERNAL_AI_KEY=<key local>
/Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI/.venv/bin/python nutrition_main.py   # 127.0.0.1:5001
curl -H "X-Internal-AI-Key: $INTERNAL_AI_KEY" "http://127.0.0.1:5001/nutrition/dishes/pho_bo?include_reference_values=true"
curl -X POST -H "X-Internal-AI-Key: $INTERNAL_AI_KEY" -H "Content-Type: application/json" \
     -d '{"unit":"grams","amount":350}' http://127.0.0.1:5001/nutrition/dishes/pho_bo/portion
```

Ví dụ response đầy đủ: repo AI `docs/ai/NUTRITION_N2B_API.md` mục 3.

### 4.3 Quy tắc công bố (thêm trên N2a)

1. **Q156:** `recipe_derived` chỉ khi engine sẵn sàng **và** nguồn `team_weighed_recipes` trong `data/nutrition/sources.json` là `verified` + `usable_for_values`.
   - Không thoả thì món bị hạ xuống `reference_proxy` (nếu có tham chiếu) hoặc `no_data`, bỏ hết số, thêm blocker `recipe provenance: ...`.
   - Thiếu bản ghi nguồn → chặn (fail closed).
   - **Không nhận công thức, gram hay cờ license từ client:** body có trường lạ → 422; query lạ bị bỏ qua.
2. **Nguyên liệu:** `per_100g` chỉ có số khi `official` (license **và** `exact` hoặc `close` có note).
   - `proxy`, `unmapped`, `close` thiếu note, nguồn không license → mọi chỉ số `null`.
   - Vẫn trả nguồn, FDC ID, `match_quality`, `match_note`, `blockers`.
3. **FNDDS:** số chỉ khi `include_reference_values=true`, nằm trong `nutrition.references[].per_100g`, kèm `reference_notice`. Món vẫn `reference_proxy`, `official=false`.
4. Không có nhãn `available`. `null` không bao giờ thành 0. Chỉ `official=true` mới đủ điều kiện vào catalog chính thức.

## 5. Kiểm thử

**Local** (`.venv` của clone AI, Python 3.9.6, worktree `wt-ai-nutrition-n2b`):
- `tests`: **171 OK** (134 cũ + 37 mới), gồm golden `/predict-food` với `best.pt` thật (Phở 91.23%).
- `evaluation/tests`: **36 OK**.
- 3 file gốc: **24 OK**.
- Ruff fatal (`E9,F63,F7,F82`): pass.
  - Ruff cài tạm trong venv scratchpad, không thêm vào repo.
- `py_compile` toàn bộ file `.py`: OK.
- Ruff advisory trên file mới chỉ còn các cảnh báo có chủ ý:
  - UP006/UP035/UP045: dùng `List`/`Optional` để tương thích Python 3.9, như cả repo;
  - B008: `Depends` trong tham số, idiom chuẩn của FastAPI.
- **Mutation:** 6 đột biến `service.py` đều bị test bắt:
  - bỏ cổng provenance;
  - lộ số nguyên liệu proxy;
  - luôn gắn số tham chiếu;
  - nhận trường lạ từ client;
  - hạ cấp luôn thành `no_data`;
  - nhận số đơn vị lẻ.
- **Phạm vi được bảo vệ:** `git diff origin/main` trên các đường dẫn sau = **0 dòng**:
  - `app/core`, `app/api`, `app/schemas`;
  - `main.py`, `api.py`, `modal_app.py`;
  - `data/nutrition`;
  - `app/nutrition/{catalog,engine,dataset}.py`;
  - `best.pt`, `yolo11m.pt`, `requirements*.txt`, `.github`.
- **Modal:** `import modal_nutrition_app` (modal 1.2.6) dựng được app `gastrowise-ai-nutrition`. Không gọi server, không deploy.

**37 test mới bao phủ:**
- **Nguyên liệu:**
  - `exact`: có số, nguồn, FDC ID;
  - không tồn tại → 404, id sai dạng → 422;
  - proxy, unmapped, `close` thiếu note, nguồn không license → không số.
- **Món trên dataset thật:**
  - không món nào chính thức; thiếu gram;
  - FNDDS ẩn mặc định, chỉ có khi yêu cầu và tách khỏi trường chính thức;
  - khẩu phần của món không chính thức → không số;
  - không xuất hiện `"available"`.
- **Món trên fixture (chỉ trong test):**
  - công thức đủ điều kiện + nguồn công thức `verified` → `recipe_derived`, số tính tay đúng;
  - provenance chưa xác minh → `no_data`/`reference_proxy`; thiếu bản ghi nguồn → chặn;
  - client gửi cờ license/công thức → 422 hoặc bị bỏ qua;
  - PROXY, UNMAPPED, `close` thiếu note, nguồn không license → chặn;
  - thiếu một chỉ số → `null`, không phải 0;
  - khẩu phần gram, M, S/L, số đơn vị.
- **Validation:** 15 body sai; NaN/Infinity/JSON hỏng → 422; query sai → 422.
- **Auth và khởi động:** 401/403 trên mọi route; health; startup nạp dataset thật.
- **Cô lập:**
  - `main.app` không có `/nutrition`; app nutrition chỉ có 5 route;
  - import `nutrition_main` không nạp `main`/torch/ultralytics/pymongo/pandas/cv2/`vision_service`/`nutrition_data`/`app.db.mongo`;
  - pin trong `requirements-nutrition.txt` trùng `requirements.txt`;
  - hai Modal app tách biệt.

## 6. Đã làm, chưa làm, giới hạn

**Đã làm:**
- xác nhận PR #10 merge;
- N2b API + Modal app riêng (chưa deploy);
- cổng Q156;
- 37 test, mutation, tài liệu;
- PR #11.

**Chưa làm:**
- deploy Modal và tạo secret `gastrowise-ai-nutrition-secrets` (Q157);
- endpoint ảnh (nhận diện → `model_class` → `dish_key`, nhiều ảnh, đo p50/p95/RAM) (Q160);
- N3 BE proxy, N4 FE `/ai-nutri`, Mobile;
- dữ liệu Q152/Q154 và cân công thức.

**Giới hạn:**
- Hiện **không món nào có số chính thức**. API chủ yếu trả `blockers`, và trả số FNDDS tham chiếu khi được yêu cầu.
- Cổng Q156 đang ở **mức nguồn**: một bản ghi `team_weighed_recipes` áp cho mọi công thức. Muốn xác minh theo từng công thức thì cần thêm trường provenance vào schema N1 (Q159).
- **Lỗi có sẵn ở nghiệp vụ A** (không sửa): `main.py` trả **500** khi body JSON có `NaN`/`Infinity` (ví dụ `POST /recommend` `{"query": NaN}`), do handler 422 mặc định của FastAPI trả lại input (Q158). App nutrition đã có handler riêng.
- Không áp hệ số hao hụt khi nấu (Q149).

## 7. Trạng thái câu hỏi

| Câu | Trạng thái |
|---|---|
| Q146 (hiển thị FNDDS) | **Đã trả lời (phiên 40):** chỉ khi caller yêu cầu, ghi rõ là tham khảo → `include_reference_values` + `reference_notice`. |
| Q152 / Q152b (note 4 CLOSE, `shrimp_cooked`) | **Còn mở.** Quyết định dữ liệu riêng, không gộp vào N2b. |
| Q153 (phạm vi N2b) | **Đã trả lời (phiên 40):** N2b API, chỉ repo AI, Modal app riêng, không deploy. Endpoint ảnh chưa giao (Q160). |
| Q154 / Q154b (7 PROXY) | **Còn mở.** Quyết định dữ liệu riêng. |
| Q155 (nối vào API/catalog) | **Đã làm theo đề xuất, chờ xác nhận khi review #11:** API trả `DishNutrition` (bọc trong `DishResponse`). `EMPTY_CATALOG`/`NutritionLookupResult` không dùng và không đổi. Chỉ `official=true` mới được vào catalog chính thức. |
| Q156 (provenance gram) | **Đã trả lời (phiên 40): bắt buộc.** Đã cài cổng server-side; `team_weighed_recipes` đang `unverified` nên mọi món bị chặn. Mở khoá cần Q151 + cập nhật `sources.json` (PR dữ liệu riêng, có duyệt). |
| **Q157 (mới)** | Có deploy Modal app `gastrowise-ai-nutrition` không? Cần tạo secret `gastrowise-ai-nutrition-secrets` (chỉ `INTERNAL_AI_KEY`). Dùng credit miễn phí $30/tháng, `scaledown_window=60`, 512 MB. Dùng key riêng hay chung key với app production? |
| **Q158 (mới)** | Có sửa lỗi NaN/Infinity → 500 ở `main.py` (nghiệp vụ A) trong PR hardening riêng (gộp Q143) không? |
| **Q159 (mới)** | Có thêm trường provenance cho từng công thức (ai cân, quy trình, license, `verified`) vào schema N1, thay cho cổng mức nguồn không? Đây là thay đổi contract N1/N2a nên cần duyệt riêng. |
| **Q160 (mới)** | Endpoint ảnh (`POST /nutrition/analyze` nhận tối đa 5 ảnh × 8 MB, nhận diện bằng `best.pt` trong app nutrition) làm ở N2c-AI trước N3, hay để BE gọi `/predict-food` có sẵn rồi map `food_name` → `dish_key`? |
| Còn mở từ trước | Q143 (hardening A), Q144 (dọn worktree), Q145, Q147, Q148, Q149, Q150, Q151; ngoài AI: Q125–Q135. |

## 8. Điều kiện trước N2c / N3

Với N2c, hiểu là bước tiếp nối API: endpoint ảnh, hoặc tích hợp BE/FE.

1. PR #11 được review và merge.
2. Quyết định Q157: deploy Modal app riêng. N3 cần URL thật của app này. Nếu chưa có thì N3 chỉ test được bằng mock.
3. Quyết định Q160: luồng ảnh.
4. Xác nhận Q155: contract `DishResponse` là contract BE sẽ dựa vào.
5. Có ít nhất một món `recipe_derived` thật, nếu muốn demo số chính thức. Muốn vậy cần:
   - Q152b/Q154b áp dụng (PR dữ liệu);
   - nhóm cân công thức (Q148/Q149), đề xuất `bot_chien` trước;
   - Q151/Q156: xác minh nguồn `team_weighed_recipes`.
   - Nếu chưa có: N3/N4 chỉ hiển thị `no_data`/tham khảo.
6. BE (N3) phải giữ nguyên `official`, `data_quality`, `blockers`, `reference_notice`. Không được tự tính hay tự điền số.

## 9. Modal và deployment

- **Modal app `gastrowise-ai-nutrition`:** **CHƯA DEPLOY.** Secret `gastrowise-ai-nutrition-secrets` **chưa tạo**. Chưa chạy lệnh `modal` nào ngoài import local.
- **Modal app production `gastrowise-ai`:** không đổi. `modal_app.py` không sửa.
- **Lệnh deploy** (chỉ khi được duyệt, chạy trong worktree đã merge):
  ```
  modal secret create gastrowise-ai-nutrition-secrets INTERNAL_AI_KEY=<key>
  modal deploy modal_nutrition_app.py
  ```
- **Render/Vercel/EAS:** không đổi. Production DB/Atlas: không đụng.

## 10. Giới hạn bắt buộc

- **Không làm ảnh hưởng `/predict-food`:** không đổi route, model, ngưỡng, số viết tay, response. Golden test phải giữ nguyên. `main.py` không mount `/nutrition`.
- **Không tạo dữ liệu dinh dưỡng giả:**
  - số chỉ đến từ `fdc_extract --fill`;
  - không điền gram khi nhóm chưa cân;
  - không viết `match_note` hay đổi `match_quality` khi chưa có Q152/Q154;
  - không đổi `team_weighed_recipes` sang `verified` khi chưa có Q151/Q156;
  - không dùng Bảng thành phần thực phẩm Việt Nam khi chưa có Q145.
- **Không coi nguồn CC0 là đồng nghĩa với độ tương đồng dinh dưỡng:**
  - không nới `RECIPE_ELIGIBLE_MATCHES`;
  - không map FNDDS thành `recipe_derived` hay `available`;
  - không nhận license hay công thức từ client.
- **Ưu tiên công cụ miễn phí, license rõ.** Không thêm dependency khi chưa được duyệt.
- **Không merge PR, không deploy** (Modal/Render/Vercel/EAS). Không đụng production database/Atlas.
- **Không in secret,** URL remote có credential, mật khẩu demo.
- **Không commit** dump FDC. Add từng file. Không dùng `git stash` trần.
- **Code AI tương thích Python 3.9:** dùng `List`/`Optional`, không dùng `X | None`.

## 11. Cách khôi phục phiên 41

1. **Đọc file này**, rồi các file sau trên nhánh PR #11 (hoặc `main` nếu đã merge):
   - repo AI `docs/ai/NUTRITION_N2B_API.md`;
   - `app/nutrition/service.py`, `router.py`, `engine.py`.
2. **Kiểm GitHub** (GitHub thắng file này):
   ```
   cd /Users/thin/Developer/Gastrowise
   for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   gh pr view 11 -R thienthiencute/KLTN-123-GastroWise-AI --json state,mergedAt,headRefOid,mergeStateStatus
   gh pr checks 11 -R thienthiencute/KLTN-123-GastroWise-AI
   gh issue view 60 -R maanxx/KLTN-123-GastroWise-BE --json state
   gh run list -R maanxx/KLTN-123-GastroWise-BE --limit 30 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]'
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/media/avatars/bad-id   # 400
   ```
3. **`git status` mọi `wt-*`.** Ngoài 2 symlink `node_modules` đã biết, có gì lạ thì báo, không xoá.
4. **Test AI local:**
   ```
   cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2b
   export MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k YOLO_AUTOINSTALL=False
   PY=/Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI/.venv/bin/python
   $PY -m unittest discover -s tests -p 'test_*.py'             # 171 OK
   $PY -m unittest discover -s evaluation/tests -p 'test_*.py'  # 36 OK
   $PY -m unittest test_internal_auth.py test_m7_recommender_quality.py test_routing_contract.py  # 24 OK
   ```
5. **Báo cáo khôi phục**, rồi **chờ người dùng xác nhận**. Không code, không tạo branch, không commit trước khi được duyệt.
6. **Không làm lại:**
   - các audit phiên 32/35;
   - N0, N1, N2a, N2b;
   - audit 11 nguyên liệu;
   - F1.
7. **Cuối phiên:** cập nhật Docs PR #5, gồm:
   - đầu `HANDOFF_SESSION.md`, mục 5.x/6/18;
   - log phiên;
   - file `HANDOFF_SESSION_<n>.md` mới.
   - Commit `[docs]: thien ...` lên `docs/m13-3-session-handoff`, không tạo PR Docs mới.

**Prompt khôi phục ngắn (dán cho Claude Code hoặc ChatGPT):**
> GASTROWISE — SESSION RECOVERY. Đọc `docs/development/handoffs/HANDOFF_SESSION_40.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`), rồi kiểm GitHub thực tế của 6 repo, đặc biệt AI PR #11 (N2b Nutrition API). Chỉ khôi phục và lập kế hoạch, không sửa code/branch/commit/push/deploy cho tới khi tôi xác nhận.
