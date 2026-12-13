# GastroWise — Bàn giao phiên 38 (điểm vào khôi phục)

> **Đã có bàn giao mới hơn:** [`HANDOFF_SESSION_39.md`](HANDOFF_SESSION_39.md) (N2a, AI PR #10). Dùng file đó để khôi phục.

- **Thời điểm:** 2026-12-12 16:55 UTC (cuối phiên 38).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_38.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
- **Cách dùng:**
  - File này đủ để bắt đầu phiên 39.
  - Lịch sử đầy đủ của phiên 5–38 nằm trong [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md), cùng thư mục.
  - Nhật ký phiên 38: [`docs/session-logs/2026-12-12-SESSION-38-AI-NUTRITION-N1-MERGE.md`](../../session-logs/2026-12-12-SESSION-38-AI-NUTRITION-N1-MERGE.md).
- **Quy tắc:** GitHub luôn thắng file này. Mọi trạng thái dưới đây phải kiểm lại bằng `gh` trước khi làm.

## 0. Tóm tắt một đoạn

AI Nutrition **N1 đã hoàn thành và đã merge**.

- [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) được người dùng `thienthiencute` merge lúc 2026-12-12 16:49:33 UTC. Merge commit là `3848d77`, commit N1 cuối là `918c7af`.
- CI trên `main` xanh (run 48999914980).
- `/predict-food` không đổi. Chưa có Nutrition API. `EMPTY_CATALOG` vẫn rỗng.
- Cả 5 món hiện tại **chưa** đạt `recipe_derived`.

**Task tiếp theo đề xuất:** AI Nutrition **N2 (Nutrition Engine)**, chỉ làm khi người dùng duyệt (mục 7).

**Deploy production:** kết luận vẫn **NOT READY** (sao lưu fail, issue #60, quán demo công khai).

## 1. Dự án và mục tiêu

GastroWise là khoá luận tốt nghiệp của nhóm 123. Chức năng chính:
- tìm quán ăn;
- gợi ý cá nhân hoá (Taste DNA, collaborative filtering, thời tiết);
- Copilot hội thoại;
- nhận diện món ăn qua ảnh;
- lập lộ trình ẩm thực theo thời gian và ngân sách;
- đánh giá cộng đồng và cổng quản trị.

Hai nghiệp vụ AI độc lập (người dùng chốt ở phiên 36):
- **A. Image-based Food Recommendation:** AI `POST /predict-food` → Core `/restaurants/search-by-image` → FE (modal tìm kiếm, danh sách, lọc, `/ai-nutri`).
  - **Giữ nguyên API, model (`best.pt`), pipeline và UI.**
- **B. AI Nutrition:** pipeline riêng trong package `app/nutrition/` của repo AI.
  - Phạm vi: 1 ảnh 1 món, 1 ảnh nhiều món, nhiều ảnh; dinh dưỡng từng món + tổng; chỉnh khẩu phần (S/M/L, gram, số đơn vị) rồi tính lại.
  - **Không tạo số kcal hoặc gram giả.**

## 2. Kiến trúc repository

| Thành phần | Repo | Công nghệ | Deploy |
|---|---|---|---|
| Core API + Planning API + `libs/shared` | `maanxx/KLTN-123-GastroWise-BE` (`apps/core-service`, `apps/planning-service`) | NestJS + Mongoose | Render (2 service, free tier, cold start khoảng 30 s) |
| Web người dùng (User FE) | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | Vercel |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15, React 19 | Vercel |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo (EAS Update, nhánh `preview`) | EAS |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, YOLO11m (`best.pt`, 5 lớp), scikit-learn, transformers | Modal (`modal_app.py`); repo chỉ có CI, **không tự deploy** |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | không có CI |

- **Luồng gọi:** client → nginx gateway `/api/v1` → core-service → AI (`AI_SERVICE_URL`, header `X-Internal-AI-Key`).
- **Thư mục local:** `/Users/thin/Developer/Gastrowise/` là thư mục cha, **không phải Git repo**.
  - Mỗi repo có clone `KLTN-123-GastroWise-<Repo>`. Các clone này đang ở nhánh/commit cũ, **không dùng để code**.
  - Mỗi task làm trong worktree riêng `wt-<repo>-<task>`.
- **Push:** remote `origin` của clone có nhúng thông tin đăng nhập, nên push qua URL sạch `https://github.com/<owner>/<repo>.git`. **Không in URL remote**, không in secret, không in mật khẩu demo.

## 3. Trạng thái GitHub thực tế (đã kiểm 2026-12-12 16:52 UTC)

| Repo | `main` HEAD | PR mở | Ghi chú |
|---|---|---|---|
| AI | **`3848d77`** (merge #9; CI `main` run 48999914980 success) | #6 (draft cũ M13.3, `bdc21f8`) | #8 (N0) merge `deebfea` 15:32:59 UTC; #9 (N1) merge `3848d77` 16:49:33 UTC |
| BE | `2b5757f` | không có | #62 (avatar GridFS) đã merge 14:31 UTC và chạy trên Render. Issue **#60 mở** (0 comment) |
| FE (User) | `6459537` | không có | |
| Admin-FE | `edd6714` | không có | #8 bulk approval đã merge |
| Mobile | `5019d76` | không có | |
| Docs | `74d7ea5` | #4 `8258316`, **#5 `docs/m13-3-session-handoff`** (handoff), #6 `b3e5ad2`, #7 `2bc13de`, #8 `eb601fc` | không có CI |

**Worktree liên quan:**
- `wt-ai-nutrition-n0` và `wt-ai-nutrition-n1`: sạch, nhánh đã merge. Có thể dọn, nhưng chỉ khi người dùng đồng ý (Q144).
- `wt-docs-m13-3`: nhánh Docs #5.
- `wt-fe-card-redesign`, `wt-fe-honest-detail`: chỉ có symlink `node_modules` chưa track (đã biết).

## 4. Các mốc gần nhất

| Phiên | Việc | Kết quả |
|---|---|---|
| 32 | Audit AI Nutrition (chỉ đọc) | `docs/audit/2026-12-12-ai-nutrition-engine-audit.md` |
| 33–34 | Free-First F1: avatar trong MongoDB GridFS | BE #62 merge, chạy trên Render (`GET /api/v1/media/avatars/bad-id` → 400) |
| 35 | Kế hoạch AI Nutrition N0–N7 | `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md` |
| 36 | **N0** (AI #8, merge `deebfea`) | Regression + golden 10 ảnh cho `/predict-food`; package `app/nutrition` (schemas, sources, catalog rỗng, detections, image_io); benchmark YOLO (predict mAP50 0.714, top-1 A 0.70) + adapter RF-DETR (chưa cài) |
| 37 | **N1** (AI #9, commit `dc4cae4`) | Dataset `data/nutrition/` (6 nguồn, 38 nguyên liệu, 5 món), validator `app/nutrition/dataset.py`, công cụ `evaluation/nutrition/fdc_extract.py` |
| 38 | Review fix N1 (commit **`918c7af`**) + merge #9 + bàn giao | Xem mục 4.1 |

### 4.1 N1: trạng thái cuối (trên AI `main`)

**Validator readiness** (sửa theo review của người dùng ở phiên 38):
- Hai điều kiện được kiểm **riêng**, không đánh đồng:
  - **license**: nguồn phải `usable_for_values`, nghĩa là được phép dùng số;
  - **độ tương đồng dinh dưỡng** (`match_quality`): số có mô tả đúng món Việt hay không.
- `ingredient_blockers()` trả lý do chặn cho từng nguyên liệu:
  - `PROXY` (thực phẩm khác): **bị chặn**;
  - `UNMAPPED` (không có bản ghi): **bị chặn**;
  - `CLOSE`: chỉ đạt khi có `match_note`;
  - `EXACT`: đạt.
  - Tập đạt chuẩn: `RECIPE_ELIGIBLE_MATCHES = {exact, close}`.
- `dish_readiness()` trả rỗng chỉ khi công thức nhóm đã cân **và** mọi nguyên liệu qua `ingredient_blockers()`.
- `recipe_match_notes()` giữ `match_note` của các nguyên liệu `CLOSE` để dùng ở N2.
- `data_quality()` chỉ trả `recipe_derived` qua công thức nhóm. Tham chiếu FNDDS cấp món luôn tối đa là `reference_proxy`, kể cả khi ghi `exact`.

**Dữ liệu:**
- **Nguồn:** USDA FDC CC0 (SR Legacy, FNDDS, Foundation).
- **Mapping:** 38 nguyên liệu, gồm 13 exact, 16 close, 7 proxy, 2 unmapped.
- **Món:** 5 món, ứng với 5 lớp của `best.pt`.
- **Công thức nhóm:** chưa cân, mọi `grams`/`serving_grams` = `null`.
- **Bảng thành phần thực phẩm Việt Nam 2007:** liệt kê nhưng `usable_for_values=false` (chưa có license, Q145).

**Kết quả hiện tại:**
- Cả 5 món đều **chưa** đạt `recipe_derived`, và **chỉ cân công thức thôi cũng chưa đủ**: món nào cũng còn ít nhất một nguyên liệu `PROXY` hoặc `UNMAPPED`.
- Lý do chặn thật, lấy từ `dish_readiness()` trên `main` `3848d77`. Ngoài các lý do dưới đây, cả 5 món đều có "team recipe not weighed":

| Món | Nhãn | Proxy | Unmapped | `CLOSE` thiếu note |
|---|---|---|---|---|
| `pho_bo` | `reference_proxy` | `beef_broth` | | `chili_red_raw` |
| `banh_mi_thit` | `no_data` | `baguette_vn`, `liver_pate`, `mayonnaise` | `cha_lua` | `chili_red_raw`, `soy_sauce` |
| `bun_thit_nuong` | `no_data` | `cooking_oil` | `perilla_raw` | `lettuce_raw`, `chili_red_raw` |
| `goi_cuon` | `reference_proxy` | | `perilla_raw` | `shrimp_cooked`, `lettuce_raw` |
| `bot_chien` | `no_data` | `tapioca_starch`, `cooking_oil`, `vinegar` | | `soy_sauce` |

- **4 nguyên liệu `CLOSE` thiếu `match_note`:** `chili_red_raw`, `lettuce_raw`, `shrimp_cooked`, `soy_sauce`. Chúng bị chặn tới khi có ghi chú (Q152).
- Nhãn `reference_proxy` của `pho_bo` và `goi_cuon` đến từ FNDDS (công thức Mỹ).
- Proxy còn lại (dùng trong công thức nhóm): `beef_broth`, `baguette_vn`, `liver_pate`, `mayonnaise`, `cooking_oil`, `tapioca_starch`, `vinegar` (7).

**Kiểm thử:**
- Local `.venv` của clone AI (Python 3.9.6):
  - `tests`: **102 OK**, gồm golden `/predict-food` với `best.pt` thật và 10 test readiness mới;
  - `evaluation/tests`: **36 OK**;
  - 3 file test gốc: **24 OK**.
- CI PR #9 (head `918c7af`): 2 job × 2 lần chạy đều pass (run 48999474139, 48999478144). CI `main` sau merge success.
- `fdc_extract --check` **không chạy lại** ở phiên 38: máy không còn bản dump FDC. Dữ liệu không đổi kể từ `dc4cae4`, commit đã được kiểm OK ở phiên 37.
- Ruff không có local; ruff fatal trên CI đạt.

**Phạm vi được giữ:**
- `/predict-food`, `app/core`, `app/api`, `app/schemas`, `main.py`, `api.py`, `modal_app.py`, requirements, `best.pt`, `data.yaml`, `datasets/`, `app/nutrition/catalog.py`: **không đổi**.
- Không có Nutrition API. `EMPTY_CATALOG` rỗng.
- Test đảm bảo code runtime không đọc `data/nutrition` và không import `app.nutrition.dataset`.

## 5. Quyết định đã chốt và việc tồn đọng

### 5.1 Đã chốt (người dùng)

**Nghiệp vụ AI và dữ liệu dinh dưỡng:**
- Hai nghiệp vụ AI độc lập (A/B). Không đổi A khi làm B. Giữ YOLO; chỉ cân nhắc RF-DETR (Apache-2.0) khi có kết quả benchmark (Q118).
- Số viết tay trong `/predict-food` giữ nguyên và được ghi là "chưa xác minh". Package mới không bao giờ dùng số đó; thiếu dữ liệu thì trả `null` (Q136).
- Nguồn dữ liệu: USDA FDC (CC0) + Bảng thành phần thực phẩm Việt Nam (chỉ khi đã xác minh license và có trích dẫn) (Q119). Nhóm tự cân công thức và tự chụp ảnh benchmark (Q120, Q124).
- **Không đánh đồng "nguồn có license" với "độ tương đồng dinh dưỡng"** (review phiên 38). `PROXY`/`UNMAPPED` không bao giờ vào `recipe_derived`; `CLOSE` phải có `match_note`.

**Nhiều ảnh, khẩu phần, tính toán:**
- Tối đa 5 ảnh × 8 MB. Lưu lịch sử, bắt buộc đăng nhập (Q122, Q123).
- Khẩu phần: S/M/L + gram + số đơn vị (Q137).
- Tổng = cộng các món được chọn; cho bỏ chọn món trùng; không tự gộp (Q138).
- FE tính xem trước, BE tính chính thức khi người dùng xác nhận (Q139).

**Triển khai và giao diện:**
- Benchmark/đo trên **Modal app riêng**, có giới hạn chi phí, không ảnh hưởng production (Q140).
- Mobile làm sau FE (Q141). Tách trang `/ai-nutri` khỏi luồng tìm quán bằng ảnh (Q142).
- F1: avatar lưu trong GridFS; ảnh quá cỡ trả 413.

### 5.2 Câu hỏi còn mở (chi tiết ở mục 18 của `HANDOFF_SESSION.md`)

**AI Nutrition:**
- **Q143:** PR hardening A: ảnh hỏng → 400 không lộ `str(e)`, `run_in_threadpool` + lock, `YOLO_AUTOINSTALL=False`; CLAHE xử lý chung hay tách PR.
- **Q144:** dọn worktree/nhánh đã merge. Nay thêm `wt-ai-nutrition-n0` và `wt-ai-nutrition-n1`.
- **Q145:** xin phép dùng Bảng thành phần thực phẩm Việt Nam.
- **Q146:** có hiển thị số proxy FNDDS hay không.
- **Q147:** biến thể món của lớp `Bun`.
- **Q148:** quy trình cân của nhóm.
- **Q149:** cách xử lý hao hụt khi nấu.
- **Q150:** nguồn cho chả lụa và tía tô.
- **Q151:** license cho dữ liệu nhóm tự cân và ảnh tự chụp.
- **Q152 (mới):** ai viết `match_note` cho 4 nguyên liệu `CLOSE`?
- **Q153 (mới):** phạm vi N2: chỉ engine (đề xuất) hay gồm cả API?
- **Q154 (mới):** có cho rà lại 7 nguyên liệu proxy để tìm bản ghi FDC gần hơn không?

**Ngoài AI Nutrition:**
- Q125–Q135: Free-First, license repo, domain, avatar, sao lưu B2/R2 (Q128).

### 5.3 Rủi ro tồn đọng

- 🔴 **Sao lưu MongoDB:** workflow fail liên tục, lần cuối 2026-12-12 10:00 UTC.
- 🔴 **Issue BE #60:** register/forgot/reset để lộ email.
- 🟠 **Production:** công khai 134 quán, trong đó 30 quán "(Demo)"; có quán thiếu giá hoặc ảnh sai đã được duyệt (Q125).
- 🟠 **Rủi ro trên A, chưa sửa (Q143):**
  - ultralytics có thể tự `pip install pi-heif` khi nhận ảnh rác;
  - ảnh hỏng trả 500;
  - model không thread-safe.
- 🟠 **Chưa có nguồn dinh dưỡng Việt Nam được phép dùng.** Proxy USDA có thể lệch món Việt. FNDDS là công thức Mỹ.
- 🟠 **Rủi ro thiết kế cho N2:** `NutritionLookupResult` hiện cho phép `status=available` + `source=referenced` khi có reference `verified`. FNDDS là CC0/verified, nên nếu N2 map thẳng thì **proxy cấp món sẽ lọt thành `available`**. N2 phải mang nhãn `data_quality` (`recipe_derived` / `reference_proxy` / `no_data`) và chỉ hiện số proxy khi Q146 cho phép.
- 🟡 **Modal 2 GB** dùng chung với ViSoBERT, có nguy cơ hết RAM (OOM). Chưa kiểm `PUBLIC_GATEWAY_URL` trên Render và chưa upload avatar thật lần nào.
- 🟡 **Hạn chế của sandbox Claude:**
  - DNS `api.nal.usda.gov` bị chặn;
  - dump FDC phải tải qua web-fetch, giới hạn 10 MB, nên SR Legacy dùng bản CSV;
  - scratchpad bị xoá khi phiên khởi động lại.

## 6. Deployment và môi trường

**Không có thay đổi deploy trong phiên 38.** Repo AI không tự deploy Modal, nên merge #9 không làm đổi bản đang chạy.

**Render Core** (GET chỉ đọc, 16:52 UTC):
- `GET /api/v1/media/avatars/bad-id` → 400 (đang chạy bản có BE #62);
- `restaurants?limit=100` → `total` 134, trong đó 30 "(Demo)".

**Test AI ở local** (không cần MongoDB thật):
```
cd /Users/thin/Developer/Gastrowise/<worktree AI>
export MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k YOLO_AUTOINSTALL=False
PY=/Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI/.venv/bin/python   # Python 3.9
$PY -m unittest discover -s tests -p 'test_*.py'             # 102 OK trên main 3848d77
$PY -m unittest discover -s evaluation/tests -p 'test_*.py'  # 36 OK
$PY -m unittest test_internal_auth.py test_m7_recommender_quality.py test_routing_contract.py  # 24 OK
```
- Code mới phải tương thích **Python 3.9**: dùng `List`/`Optional`/`Dict`, không dùng `list[...]` hay `X | None`.
- Không chạy `ultralytics val` trên dataset trong repo, vì `labels.cache` được track; muốn chạy thì dùng bản sao.
- **Kiểm `fdc_extract --check`:** tải lại dump theo URL + SHA-256 trong `data/nutrition/sources.json` (qua web-fetch), giải nén vào scratchpad, rồi chạy `python -m evaluation.nutrition.fdc_extract --check --sr-legacy-dir … --fndds-json …`.

## 7. Task tiếp theo đề xuất: AI Nutrition N2 (Nutrition Engine)

**Trạng thái:** chưa bắt đầu. **Chỉ làm khi người dùng duyệt rõ ràng.** Phiên 38 không viết code N2.

### 7.1 Định hướng (người dùng nêu ở phiên 38)
- Xây Nutrition Engine dựa trên dataset N1.
- Tra cứu dinh dưỡng theo nguyên liệu và công thức **đã được xác minh**.
- Tính calories, protein, carbohydrates, fat.
- Món đủ dữ liệu thì trả số. Món thiếu dữ liệu trả trạng thái phù hợp: `no_data` / `reference_proxy`.
- Không tự tạo số liệu dinh dưỡng hoặc gram nguyên liệu.
- Không thay đổi `/predict-food`.
- Không tự tích hợp API hoặc đổi BE/FE khi chưa được duyệt.

### 7.2 Đề xuất kỹ thuật (Claude, chờ duyệt; Q153)

**Phạm vi N2a (đề xuất làm trước):** engine thuần trong repo AI, **không route, không Modal, không BE/FE**.
1. Worktree mới `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2` từ AI `origin/main` (`3848d77` hoặc mới hơn), nhánh `feat/ai-nutrition-n2-engine`.
2. **Module mới** `app/nutrition/engine.py` (tên chờ duyệt):
   - `recipe_nutrients(dataset, dish_key) -> per_100g` của công thức đã cân, tính bằng tổng `grams × per_100g / 100` chia tổng khối lượng;
   - `scale(per_100g, grams)`;
   - quy đổi S/M/L, gram, số đơn vị chỉ từ `serving_grams` đã cân (S/M/L chỉ khi nhóm cung cấp khối lượng thật).
   - Món không qua `dish_readiness()` thì **không tính số**.
3. **Kết quả trả về** gồm `data_quality` (`recipe_derived` / `reference_proxy` / `no_data`), lý do chặn (`dish_readiness`), `recipe_match_notes`, và tham chiếu nguồn.
   - `reference_proxy` chỉ trả số FNDDS khi Q146 cho phép; mặc định chỉ trả nhãn + lý do, không trả số.
   - Không map proxy thành `NutritionStatus.AVAILABLE` (mục 5.3).
4. **Hao hụt khi nấu:** theo Q149. Chưa có quyết định thì không áp hệ số nào và ghi rõ giả định.
5. **Catalog:** dựng từ các món có `dish_readiness()==[]`. Với dữ liệu hiện tại kết quả là **rỗng**, nên `EMPTY_CATALOG`/runtime vẫn không đổi; chỉ thay khi N2b được duyệt.
6. **Test:**
   - vector tính tay bằng fixture trong test (gram giả **chỉ trong test**, như `_FAKE_WEIGHING` của N1);
   - không âm, `None` lan truyền (thiếu một chỉ số thì tổng chỉ số đó là `None`, không coi là 0);
   - món bị chặn → không có số;
   - FNDDS không thành `recipe_derived`;
   - test cô lập: `/predict-food` không import engine;
   - golden A giữ nguyên.

**N2b (sau, cần duyệt riêng):** API `/nutrition/analyze|recalculate|dishes` trên **Modal app riêng** (Q140), giới hạn 5 ảnh × 8 MB, đo p50/p95/RAM. N3 (BE proxy), N4 (FE `/ai-nutri`), Mobile làm sau.

**Điều kiện để engine có số thật (ngoài code):**
- nhóm cân ít nhất một món (Q120, Q148, Q149);
- thay hoặc chấp nhận proxy (Q145, Q150, Q154);
- viết `match_note` cho 4 nguyên liệu `CLOSE` (Q152).

Chưa có những điều này thì N2a chỉ chứng minh được bằng fixture trong test.

### 7.3 Git cho N2 (khi được duyệt)
- Commit `[feat]: thien ...` hoặc `[fix]: thien ...`.
- Chạy test và commit nối bằng `&&`, không dùng `;`.
- Push qua URL sạch, mở PR mới vào `main`.
- Không merge, không deploy Modal, không force push.

## 8. Giới hạn bắt buộc

- **Không làm ảnh hưởng `/predict-food`** (nghiệp vụ A): không đổi route, model, ngưỡng, số viết tay, response. Golden test phải giữ nguyên.
- **Không tạo dữ liệu dinh dưỡng giả.**
  - Không gõ tay số vào `data/nutrition/`; số chỉ đến từ `fdc_extract --fill`.
  - Không điền gram khi nhóm chưa cân.
  - Không viết `match_note` thay người dùng khi chưa được duyệt (Q152).
  - Không chép số từ Bảng thành phần thực phẩm Việt Nam khi chưa có Q145. Không scrape.
- **Ưu tiên công cụ và nguồn miễn phí, mã nguồn mở, license rõ ràng.** Không dùng API AI trả phí, không dịch vụ trả phí.
  - "Tải miễn phí" không có nghĩa là "được dùng thương mại".
  - Không thêm dependency khi chưa được duyệt.
- **Không merge PR, không deploy** (Modal/Render/Vercel/EAS).
- **Không đụng production database/Atlas.**
- **Không ghi hoặc in secret,** URL remote có credential, hay mật khẩu demo.
- **Không commit** dump FDC hay `labels.cache`. Không `git add .`; add từng file.
- Không dùng `git stash` trần (stash dùng chung giữa các worktree).

## 9. Hướng dẫn cho phiên tiếp theo

1. **Đọc file này**, rồi tới đầu file + mục 17–18 của [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md). Ở repo AI (`main`), đọc `docs/ai/NUTRITION_N1_DATASET.md`, `app/nutrition/dataset.py`, `app/nutrition/schemas.py`, `app/nutrition/catalog.py`.
2. **Kiểm GitHub trước khi làm bất cứ gì** (GitHub thắng file này):
   - `git fetch` cả 6 clone, so `origin/main` với bảng mục 3;
   - `gh pr list` trên 6 repo; issue BE #60; run sao lưu gần nhất (`gh run list` trong BE);
   - CI `main` của AI;
   - Render chỉ GET: avatar `bad-id` = 400, đếm quán và số quán "(Demo)".
3. **Đối chiếu worktree:** `git status` mọi `wt-*`. Ngoài 2 symlink `node_modules` đã biết, mục nào khác lạ thì báo lại, không xoá.
4. **Báo cáo khôi phục** (tổng quan, milestone, đã xong, còn thiếu, PR, rủi ro, đề xuất, kế hoạch test), rồi **chờ người dùng xác nhận**. Không code, không tạo branch, không commit trước khi được duyệt.
5. **Không làm lại:**
   - audit phiên 32/35;
   - N0;
   - N1: audit license FDC và bảng Việt Nam, mapping 38 nguyên liệu, chọn 5 món, tra `fdcId`, sửa validator readiness;
   - đo RAM/độ trễ YOLO trên Mac;
   - F1.
6. **Khi được duyệt N2:** làm theo mục 7.2–7.3.
7. **Cuối phiên:**
   - cập nhật Docs PR #5: đầu `HANDOFF_SESSION.md`, các mục 5.x/6/10–18, log phiên mới, và một file `HANDOFF_SESSION_<n>.md` mới theo mẫu này;
   - commit `[docs]: thien ...` lên nhánh `docs/m13-3-session-handoff`, không tạo PR Docs mới.

**Prompt khôi phục ngắn:**
> GASTROWISE — SESSION RECOVERY. Đọc `docs/development/handoffs/HANDOFF_SESSION_38.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`), rồi kiểm GitHub thực tế của 6 repo. Chỉ khôi phục và lập kế hoạch, không sửa code/branch/commit/push cho tới khi tôi xác nhận.
