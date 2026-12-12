# GastroWise — Bàn giao phiên 39 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13 (cuối phiên 39).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_39.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_39.md`.
- **Dành cho:** ChatGPT và Claude Code ở phiên sau.
  - File này tự đủ để bắt đầu phiên 40.
  - Lịch sử phiên 5–39 nằm trong [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md). Bàn giao trước đó: [`HANDOFF_SESSION_38.md`](HANDOFF_SESSION_38.md).
  - Nhật ký phiên 39: [`docs/session-logs/2026-12-13-SESSION-39-AI-NUTRITION-N2A.md`](../../session-logs/2026-12-13-SESSION-39-AI-NUTRITION-N2A.md).
- **Quy tắc:** GitHub luôn thắng file này. Phải kiểm lại bằng `gh` trước khi làm.
  - ChatGPT không có quyền truy cập máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.

## 0. Tóm tắt

AI Nutrition **N2a (Nutrition Engine) đã code xong, chờ review.**

- [AI PR #10](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/10):
  - nhánh `feat/ai-nutrition-n2a-engine`, 1 commit `82ee8ea`, cha `3848d77` (AI `main`);
  - CI: xem mục 3. **Chưa merge, chưa deploy.**
- Engine thuần trong `app/nutrition/engine.py`: không route, không Modal, không BE/FE.
- `/predict-food`, YOLO, `best.pt` không đổi. **`data/nutrition/` không đổi.** `EMPTY_CATALOG` vẫn rỗng.
- Với dữ liệu hiện tại, **không món nào có số chính thức**: `pho_bo`, `goi_cuon` → `reference_proxy`; 3 món còn lại → `no_data`.
- Đã audit 4 nguyên liệu `CLOSE` thiếu note và 7 `PROXY`, mới **chỉ đề xuất**, chưa sửa dataset (mục 5).

**Việc tiếp theo:**
- người dùng review/merge PR #10;
- trả lời Q152/Q154 (dữ liệu) và Q155/Q156 (mới);
- rồi mới tới N2b (API trên Modal app riêng). Mọi bước đều phải được duyệt.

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
- **B. AI Nutrition:** package riêng `app/nutrition/` trong repo AI.
  - Phạm vi: 1 hoặc nhiều ảnh, nhiều món; dinh dưỡng từng món và tổng; chỉnh khẩu phần.
  - **Không tạo số kcal hoặc gram giả.**
- **Lộ trình:** N0 (nền tảng) ✅ → N1 (dataset) ✅ → **N2a (engine) ⏳ PR #10** → N2b (API Modal riêng) → N3 (BE proxy) → N4 (FE `/ai-nutri`) → Mobile.

## 2. Kiến trúc repository

| Thành phần | Repo | Công nghệ | Deploy |
|---|---|---|---|
| Core API + Planning API | `maanxx/KLTN-123-GastroWise-BE` | NestJS + Mongoose | Render (free tier) |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | Vercel |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15 | Vercel |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo | EAS |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, YOLO11m (`best.pt`, 5 lớp) | Modal (`modal_app.py`); repo chỉ có CI, **không tự deploy** |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | không có CI |

- **Thư mục local:** `/Users/thin/Developer/Gastrowise/` là thư mục cha, **không phải Git repo**.
  - Clone `KLTN-123-GastroWise-<Repo>` đang ở nhánh cũ, **không dùng để code**.
  - Mỗi task làm trong worktree riêng `wt-<repo>-<task>`.
- **Push:** qua URL sạch `https://github.com/<owner>/<repo>.git`, vì remote `origin` có nhúng credential. **Không in URL remote, secret hay mật khẩu demo.**

## 3. Trạng thái GitHub thực tế (kiểm 2026-12-13, phiên 39)

| Repo | `main` HEAD | PR mở | Ghi chú |
|---|---|---|---|
| AI | `3848d77` (CI success) | **#10 `82ee8ea` (N2a)**, #6 (draft cũ M13.3, `bdc21f8`) | #8 (N0) và #9 (N1) đã merge |
| BE | `2b5757f` | không có | Issue **#60 mở** (0 comment) |
| FE | `6459537` | không có | |
| Admin-FE | `edd6714` | không có | |
| Mobile | `5019d76` | không có | |
| Docs | `74d7ea5` | #4 `8258316`, **#5 (handoff)**, #6 `b3e5ad2`, #7 `2bc13de`, #8 `eb601fc` | không có CI |

**CI PR #10:** **xanh**, PR `CLEAN`. 2 job × 2 lần chạy (push run 49001757020, pull_request run 49001784276) đều pass: `Syntax, Lint, Unit & Backend Contract Tests (Python 3.12)` (ruff fatal "All checks passed", `tests` Ran 134) và `FastAPI Startup & Live Contract Smoke Test`. Ruff advisory (không chặn) có cảnh báo style trên `engine.py` (UP006/UP035/UP045 do dùng `typing.List`/`Optional` để tương thích Python 3.9, như cả repo; vài C408). 0 review, chưa merge.

**Worktree:**
- `wt-ai-nutrition-n2a`: nhánh `feat/ai-nutrition-n2a-engine`, sạch, đã push.
- `wt-ai-nutrition-n0`, `wt-ai-nutrition-n1`: nhánh đã merge. Chỉ dọn khi người dùng đồng ý (Q144).
- `wt-docs-m13-3`: nhánh Docs #5.
- `wt-fe-card-redesign`, `wt-fe-honest-detail`: chỉ có symlink `node_modules` chưa track (đã biết).

## 4. N2a: trạng thái thực tế

**File (repo AI, nhánh `feat/ai-nutrition-n2a-engine`):**
- `app/nutrition/engine.py` (mới):
  - `lookup_ingredient`, `analyze_dish`, `portion_nutrients`, `analyze_all`;
  - `scale`, `per_100g_of`, `sum_nutrients`;
  - các model `SourceCitation`, `IngredientLookup`, `IngredientContribution`, `DishReferenceInfo`, `RecipeProvenance`, `DishNutrition`, `PortionResult`.
- `tests/test_nutrition_engine.py` (mới, 32 test).
- `tests/test_nutrition_dataset.py`: cho phép riêng `engine.py` import `app.nutrition.dataset`; `catalog.py` và các file khác vẫn bị cấm.
- `app/nutrition/__init__.py`: docstring thêm mục `engine`.
- `docs/ai/NUTRITION_N2A_ENGINE.md`: thiết kế, quy tắc, audit dữ liệu, kiểm thử.

**Quy tắc engine:**
1. **Số chính thức** (`per_100g`, `per_serving`, `contributions`) chỉ có khi `dish_readiness()` của N1 rỗng: công thức nhóm đã cân, mọi nguyên liệu có license và là `exact` hoặc `close` có note.
2. **`PROXY`/`UNMAPPED`/`close` thiếu note/nguồn không license/chưa cân** → không có số. Kết quả kèm `blockers` cụ thể.
3. **Tham chiếu FNDDS cấp món** luôn tối đa là `reference_proxy`.
   - Số FNDDS chỉ gắn vào `references[].per_100g` khi `include_reference_values=True`. Mặc định tắt vì Q146 còn mở.
   - Không bao giờ là trường chính thức. Engine **không** dùng `NutritionStatus.AVAILABLE`.
4. **Validator `DishNutrition`** từ chối mọi kết quả không `recipe_derived` mà có số chính thức.
5. **Thiếu một chỉ số** thì tổng chỉ số đó là `None`, không tính là 0.
6. **Khẩu phần:** gram (người dùng nhập), size M = `serving_grams` đã cân. S/L và số đơn vị trả `None` + lý do.
7. **Không áp hệ số hao hụt khi nấu** (Q149). Giả định này ghi trong `assumptions`.
8. **`lookup_ingredient`** trả số của nguyên liệu proxy (có license) kèm `match_quality=proxy` và `eligible_for_recipe=False`. Nguồn không license thì không trả số.

**Kiểm thử local** (`.venv` của clone AI, Python 3.9.6):
- `tests` **134 OK** (102 cũ + 32 mới), gồm golden `/predict-food` với `best.pt` thật;
- `evaluation/tests` **36 OK**;
- 3 file gốc **24 OK**.
- **Kiểm thử ngược:** 4 đột biến (bỏ cổng readiness, `None`→0, luôn gắn số tham chiếu, lộ số từ nguồn không license) đều bị test bắt.
- **Dataset:** 3 dump FDC tải lại (SHA-256 khớp `sources.json`); `fdc_extract --check` → `OK: dataset matches the FDC dumps`.
- **Phạm vi được bảo vệ:** `git diff origin/main` trên `app/core`, `app/api`, `app/schemas`, `main.py`, `api.py`, `modal_app.py`, `data/nutrition`, `app/nutrition/catalog.py` = 0 dòng.
- Không có ruff local; ruff fatal chạy trên CI.

## 5. Dữ liệu: đã xác minh và chưa xác minh

**Đã xác minh:**
- USDA FDC CC0 (SR Legacy 2018-04, FNDDS 2021–2023, Foundation 2026-10). SHA-256 của dump khớp.
- Số trong `data/nutrition/` khớp dump.
- FDC ID và mô tả của các ứng viên trong bảng audit lấy trực tiếp từ dump.

**Chưa xác minh / chưa có:**
- công thức nhóm cân (cả 5 món, mọi `grams` = `null`);
- `serving_grams`, S/L, gram mỗi đơn vị;
- hệ số hao hụt;
- license Bảng thành phần thực phẩm Việt Nam (Q145);
- chả lụa, tía tô (Q150);
- license dữ liệu nhóm tự cân (Q151; nguồn `team_weighed_recipes` hiện `unverified`, `usable_for_values=false`).

**Audit (chi tiết trong repo AI `docs/ai/NUTRITION_N2A_ENGINE.md` mục 4), chưa áp dụng:**

| Nguyên liệu | Hiện tại (FDC ID) | Đề xuất của Claude |
|---|---|---|
| `chili_red_raw` (CLOSE) | 170106 | giữ, thêm note (giống ớt khác, dùng vài gram) |
| `lettuce_raw` (CLOSE) | 169249 | giữ, thêm note (có thể là xà lách mỡ 168429, chênh ≤ 2 kcal) |
| `soy_sauce` (CLOSE) | 174277 | giữ, thêm note (lên men hoặc thủy phân 174279, chênh ≤ 7 kcal) |
| `shrimp_cooked` (CLOSE) | 171971 (119 kcal, có thể có phụ gia giữ nước) | **cần quyết định:** giữ + note, hay đổi **175180** "Crustaceans, shrimp, cooked" (99 kcal) |
| `beef_broth` (PROXY) | 172883 | giữ PROXY: không có bản ghi gần hơn; cần đo |
| `baguette_vn` (PROXY) | 172675 | giữ PROXY (có thể cân nhắc CLOSE; ứng viên lệch ≤ 2%) |
| `liver_pate` (PROXY) | 172930 | giữ PROXY (liverwurst heo 173870 gần như cùng số; bất định 201–327 kcal) |
| `mayonnaise` (PROXY) | 171009 | giữ PROXY (cần biết "bơ" quán dùng là gì) |
| `cooking_oil` (PROXY) | 171411 | **đề xuất CLOSE + note** (dầu ăn thông dụng đều 884 kcal / 100 g fat; rủi ro là lượng dầu thấm) |
| `tapioca_starch` (PROXY) | 169717 | **đề xuất CLOSE + note** (chính FNDDS "Rice paper" 2708166 dùng 169717 làm bột năng) |
| `vinegar` (PROXY) | 172237 | giữ PROXY hoặc CLOSE (dưới 1 kcal mỗi suất); người dùng quyết |

**Hệ quả nếu duyệt** `cooking_oil`, `tapioca_starch`, `vinegar` → CLOSE và note `soy_sauce`: `bot_chien` chỉ còn chờ nhóm cân. Đây là món gần `recipe_derived` nhất.

## 6. Quyết định chờ người dùng

**AI Nutrition:**
- **Review/merge AI PR #10.**
- **Q152:** duyệt note cho `chili_red_raw`, `lettuce_raw`, `soy_sauce`; `shrimp_cooked` giữ 171971 hay đổi 175180.
- **Q154:** chuyển CLOSE cho `cooking_oil`, `tapioca_starch` (đề xuất), `vinegar` (tuỳ); giữ PROXY cho 4 nguyên liệu còn lại.
- **Q146:** có cho hiển thị số FNDDS (nhãn "tham khảo, công thức Mỹ") ở API N2b không. Engine đã hỗ trợ bằng opt-in.
- **Q149:** hao hụt khi nấu.
- **Q155 (mới):** N2b nối `DishNutrition` vào API/catalog thế nào.
  - Đề xuất: API trả thẳng `DishNutrition` (có `data_quality`, `blockers`).
  - `NutritionLookupResult`/`EMPTY_CATALOG` chỉ nhận món `recipe_derived`; không bao giờ dùng `available` cho `reference_proxy`.
- **Q156 (mới):** có yêu cầu Q151 (license dữ liệu nhóm tự cân, nguồn `team_weighed_recipes` `unverified`) trước khi món được `recipe_derived` không?
  - Hiện `dish_readiness()` chỉ kiểm nguồn của số dinh dưỡng, không kiểm nguồn của gram.
- **Còn mở từ trước:** Q143 (hardening A), Q144 (dọn worktree), Q145, Q147, Q148, Q150, Q151, Q153 (phạm vi N2b).

**Ngoài AI Nutrition:** Q125–Q135 (Free-First, license, domain, sao lưu B2/R2).

## 7. Task tiếp theo: N2b (chỉ khi được duyệt)

**Điều kiện trước:** PR #10 merge; Q153/Q155 trả lời.

**Phạm vi đề xuất:**
- route `/nutrition/analyze`, `/nutrition/recalculate`, `/nutrition/dishes` trên **Modal app riêng** (Q140), không đụng app production;
- tối đa 5 ảnh × 8 MB, bắt buộc đăng nhập ở lớp BE sau này (Q122/Q123);
- detector chạy trên ảnh → `model_class` → `dish_key` → `analyze_dish`;
- đo p50/p95/RAM;
- trả `data_quality` + `blockers`; `reference_proxy` không có số trừ khi Q146 cho phép.

**Test:**
- golden `/predict-food` giữ nguyên;
- `/predict-food` không import engine;
- contract API mới;
- giới hạn ảnh;
- không có số khi chưa `recipe_derived`.

N3 (BE proxy), N4 (FE `/ai-nutri`) và Mobile làm sau.

**Song song (dữ liệu, không cần code):** nhóm cân `bot_chien` trước (Q148), sau khi có Q154.

## 8. Giới hạn bắt buộc

- **Không làm ảnh hưởng `/predict-food`:** không đổi route, model, ngưỡng, số viết tay, response. Golden test phải giữ nguyên.
- **Không tạo dữ liệu dinh dưỡng giả.**
  - Số trong `data/nutrition/` chỉ đến từ `fdc_extract --fill`.
  - Không điền gram khi nhóm chưa cân.
  - Không viết `match_note` hay đổi `match_quality` khi chưa được duyệt (Q152/Q154).
  - Không dùng Bảng thành phần thực phẩm Việt Nam khi chưa có Q145.
- **Không coi nguồn CC0 là đồng nghĩa với độ tương đồng dinh dưỡng.** Không nới `RECIPE_ELIGIBLE_MATCHES`. Không map FNDDS thành `recipe_derived`/`available`.
- **Ưu tiên công cụ miễn phí, license rõ.** Không thêm dependency khi chưa được duyệt.
- **Không merge PR, không deploy** (Modal/Render/Vercel/EAS). Không đụng production database/Atlas.
- **Không in secret,** URL remote có credential, mật khẩu demo.
- **Không commit** dump FDC hay `labels.cache`. Add từng file. Không dùng `git stash` trần.
- **Code AI tương thích Python 3.9:** dùng `List`/`Optional`, không dùng `X | None`.

## 9. Cách khôi phục phiên 40

1. **Đọc file này**, rồi `docs/ai/NUTRITION_N2A_ENGINE.md` trên nhánh PR #10 (hoặc `main` nếu đã merge), rồi `app/nutrition/engine.py`, `dataset.py`.
2. **Kiểm GitHub** (GitHub thắng file này):
   ```
   cd /Users/thin/Developer/Gastrowise
   for r in KLTN-123-GastroWise-*; do git -C $r fetch -q origin; echo "$r $(git -C $r rev-parse --short origin/main)"; done
   (cd KLTN-123-GastroWise-AI && gh pr view 10 --json state,mergedAt,headRefOid,mergeStateStatus && gh pr checks 10)
   (cd KLTN-123-GastroWise-BE && gh issue view 60 --json state && gh run list --limit 30 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]')
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/media/avatars/bad-id   # 400
   ```
3. **`git status` mọi `wt-*`.** Ngoài 2 symlink `node_modules` đã biết, có gì lạ thì báo, không xoá.
4. **Test AI local:**
   ```
   cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2a
   export MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k YOLO_AUTOINSTALL=False
   PY=/Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI/.venv/bin/python
   $PY -m unittest discover -s tests -p 'test_*.py'             # 134 OK
   $PY -m unittest discover -s evaluation/tests -p 'test_*.py'  # 36 OK
   $PY -m unittest test_internal_auth.py test_m7_recommender_quality.py test_routing_contract.py  # 24 OK
   ```
   - **Kiểm dataset:** tải dump theo URL + SHA-256 trong `data/nutrition/sources.json` vào scratchpad (curl tới `fdc.nal.usda.gov` chạy được ở phiên 39), giải nén, rồi chạy:
     `python -m evaluation.nutrition.fdc_extract --check --sr-legacy-dir … --fndds-json …`
5. **Báo cáo khôi phục**, rồi **chờ người dùng xác nhận**. Không code, không tạo branch, không commit trước khi được duyệt.
6. **Không làm lại:** audit phiên 32/35, N0, N1, sửa readiness, N2a engine, audit 11 nguyên liệu (mục 5), F1.
7. **Cuối phiên:** cập nhật Docs PR #5 (đầu `HANDOFF_SESSION.md`, mục 5.x/6/18, log phiên, file `HANDOFF_SESSION_<n>.md` mới). Commit `[docs]: thien ...` lên `docs/m13-3-session-handoff`, không tạo PR Docs mới.

**Prompt khôi phục ngắn (dán cho Claude Code hoặc ChatGPT):**
> GASTROWISE — SESSION RECOVERY. Đọc `docs/development/handoffs/HANDOFF_SESSION_39.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`), rồi kiểm GitHub thực tế của 6 repo, đặc biệt AI PR #10 (N2a). Chỉ khôi phục và lập kế hoạch, không sửa code/branch/commit/push cho tới khi tôi xác nhận.
