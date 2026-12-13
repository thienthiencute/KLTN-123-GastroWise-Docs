# GastroWise — Bàn giao phiên 44 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13 khoảng 12:40 giờ Việt Nam (≈ 05:40 UTC), cuối giai đoạn lập kế hoạch của phiên 44.
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_44.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_44.md`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 45 (hoặc phần tiếp theo của phiên 44). File này tự đủ.
  - Lịch sử phiên 5–44: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
  - Phiên trước: [`HANDOFF_SESSION_43.md`](HANDOFF_SESSION_43.md). Q161: [`HANDOFF_SESSION_42.md`](HANDOFF_SESSION_42.md). N3a: [`HANDOFF_SESSION_41.md`](HANDOFF_SESSION_41.md).
  - Nhật ký phiên 44: [`docs/session-logs/2026-12-13-SESSION-44-N4-PLAN.md`](../../session-logs/2026-12-13-SESSION-44-N4-PLAN.md).
- **Quy tắc:** GitHub luôn thắng file này; kiểm lại bằng `gh` trước khi làm. ChatGPT không truy cập được máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.

## 0. Tóm tắt

**Phiên 44 = khôi phục + audit + lập kế hoạch N4 (FE `/ai-nutri`). Chưa có dòng code N4 nào, chưa tạo branch/worktree FE. Chờ người dùng duyệt kế hoạch (mục 6) và trả lời Q170–Q174.**

- `main` 6 repo **không đổi** so với phiên 43: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`. Không có PR code mở.
- **Mới:** người dùng đã deploy lại Core BE và Planning BE trên Render (sau báo cáo phiên 43). GET lúc ≈ 05:20 UTC:
  - Core `GET /api/v1/nutrition/dishes` → **503** `{"message":"Dịch vụ dinh dưỡng tạm thời không khả dụng",...}` = N3a đã chạy, **chưa đặt** `NUTRITION_AI_SERVICE_URL` / `NUTRITION_INTERNAL_AI_KEY` (đúng như người dùng báo).
  - Core avatar `bad-id` → 400 (có #62). Planning `/health` → 200.
  - **Kết quả 404 của phiên 43 đã lỗi thời.** Q161 đã chạy trên Render nhưng **chưa xác minh** (chưa có 2 dòng log, Q167).
- **Quyết định người dùng (phiên 44):** **Q169a = YES** (làm N4 ngay, không chờ `recipe_derived`); **Q169b = YES** (có nút xem giá trị tham chiếu FNDDS, phân biệt rõ với dữ liệu chính thức, luôn hiện `reference_notice`).
- **Phát hiện audit quan trọng:**
  1. Route `/ai-nutri` **đã tồn tại** trên FE `main` và đang chạy **nghiệp vụ A** (ảnh → `POST /restaurants/search-by-image` → quán). N4 phải **thêm** phần Nutrition B, không đổi luồng A.
  2. API N2b/N3a **không trả danh sách nguyên liệu đầy đủ** của món bị chặn (chỉ `match_notes` + blocker có id nguyên liệu). Q170.
  3. `axiosClient` của FE reject bằng `error.response.data` (mất status) và cả `axiosClient`/`axios.ts` **tự chuyển về `/login` khi 401**. Không dùng cho nutrition (mục 6.3).
  4. React Query mặc định `retry: 2` → dễ đốt rate limit 60/30. Hook nutrition phải tự đặt retry.
- **Deploy production: vẫn NOT READY** (sao lưu MongoDB fail, issue #60 mở, quán demo công khai).

## 1. Dự án và lộ trình

GastroWise (khoá luận nhóm 123). Hai nghiệp vụ AI độc lập:
- **A. Image-based Food Recommendation:** AI `/predict-food` → Core `/restaurants/search-by-image` → FE `/ai-nutri` (phần upload ảnh). **Giữ nguyên.**
- **B. AI Nutrition:** app AI riêng `nutrition_main.py` (Modal `gastrowise-ai-nutrition`, **chưa deploy**) → Core `/api/v1/nutrition/*` (N3a, **đã chạy trên Render, trả 503 vì thiếu biến**) → **FE N4 (chưa code)**.

Lộ trình: N0 ✅ → N1 ✅ → N2a ✅ → N2b ✅ → N3a ✅ → Q161 ✅ → **N4 (kế hoạch xong, chờ duyệt)** → Mobile.

## 2. Trạng thái thực tế (kiểm phiên 44, 2026-12-13 ≈ 05:20 UTC)

| Repo | `main` HEAD | CI `main` | PR mở | Ghi chú |
|---|---|---|---|---|
| BE `maanxx/KLTN-123-GastroWise-BE` | `9b494df` (merge #64) | success | không | #63 MERGED 00:19:42Z (`ec50f56`), #64 MERGED 00:59:45Z (`9b494df`). Issue **#60** OPEN |
| AI `thienthiencute/KLTN-123-GastroWise-AI` | `c0d8124` | success | không | |
| FE `maanxx/KLTN-123-GastroWise-FE` | `6459537` | success | không | có `src/app/(main)/ai-nutri/page.tsx` (nghiệp vụ A) |
| Admin-FE `maanxx/KLTN-123-GastroWise-Admin-FE` | `edd6714` | success | không | |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` | success | không | |
| Docs `thienthiencute/KLTN-123-GastroWise-Docs` | `74d7ea5` | không CI | #4, **#5**, #6, #7, #8 | #5 head trước phiên 44 = `58b9c2f`, `CLEAN` |

**Ngoài GitHub:**
- **Render (chỉ GET):** Core nutrition **503** (thiếu biến); avatar `bad-id` 400; Planning `/health` 200. Không đổi gì trên Render.
- **Sao lưu MongoDB:** lần chạy cuối 2026-12-12 10:00 UTC **fail** (chưa có secret).
- **Worktree:** mọi `wt-*` sạch, trừ 2 symlink `node_modules` đã biết (`wt-fe-card-redesign`, `wt-fe-honest-detail`). Chưa tạo `wt-fe-ai-nutrition-n4`.
- Bản xuất FE `main` để audit và payload AI thật nằm trong scratchpad tạm của phiên (không thuộc repo, có thể mất).

## 3. Diễn biến phiên 44

| Bước | Nội dung | Kết quả |
|---|---|---|
| 1 | Khôi phục theo `HANDOFF_SESSION_43.md` | GitHub khớp hoàn toàn; không có gì mới ngoài Render |
| 2 | GET Render | nutrition 503 (N3a chạy, thiếu biến), avatar 400, Planning health 200 |
| 3 | Ghi Q169a/Q169b | DECIDED (mục 5) |
| 4 | Đọc contract BE `docs/AI-NUTRITION-N3A-PROXY.md` (main `9b494df`) và AI `docs/ai/NUTRITION_N2B_API.md` + model Pydantic (main `c0d8124`) | mục 6.1 |
| 5 | Chạy `nutrition_main.py` **in-process** (TestClient, key local giả, không mở cổng) trên cây == AI `main` để lấy payload thật 5 món | mục 6.1 |
| 6 | Audit FE `main` `6459537` (bản xuất `git archive`, không tạo branch) | mục 6.2–6.3 |
| 7 | Kế hoạch N4 + bàn giao này | chờ duyệt |

**Phân loại phiên 44: PASS** (chỉ audit/tài liệu; không sửa code repo nào).

## 4. File thay đổi trong phiên 44 (chỉ repo Docs)

- **mới** `docs/development/handoffs/HANDOFF_SESSION_44.md` (file này);
- **mới** `docs/session-logs/2026-12-13-SESSION-44-N4-PLAN.md`;
- sửa `docs/development/handoffs/HANDOFF_SESSION.md` (đầu file, 5.42, 6, 11, 17, 18).
- **Code:** không sửa repo nào. Không đụng Render/Modal/Vercel/Atlas.

## 5. Quyết định

| Câu | Quyết định |
|---|---|
| **Q169a** | **DECIDED (phiên 44): YES.** Triển khai N4 ngay, không chờ món `recipe_derived`. |
| **Q169b** | **DECIDED (phiên 44): YES.** Có nút xem giá trị tham chiếu FNDDS. Bắt buộc: phân biệt rõ tham chiếu với chính thức; luôn hiện `reference_notice`; không biến số tham chiếu thành số chính thức. |
| Q162 | Đã quyết định: GET 60/phút, POST portion 30/phút (theo IP + route). |
| Q164 | Đã quyết định: hiện "chưa có dữ liệu chính thức"; không tự tính kcal/macros, không đổi `null` thành `0`. |
| Q165 | Đã quyết định: AI giữ `INTERNAL_AI_KEY` (secret riêng); Core dùng `NUTRITION_INTERNAL_AI_KEY`. FE **không bao giờ** biết key này. |

## 6. Kế hoạch N4 (CHỜ DUYỆT, chưa code)

### 6.1 Contract thực tế (Core `/api/v1/nutrition/*`, guest, không JWT)

| Method | Path | 200 | Rate limit |
|---|---|---|---|
| GET | `/nutrition/dishes` | `{dishes: DishSummary[], recipe_provenance_blockers: string[]}` | 60/phút |
| GET | `/nutrition/dishes/:dishKey?include_reference_values=true\|false` | `DishResponse {nutrition, official, reference_values_included, reference_notice}` | 60/phút |
| POST | `/nutrition/dishes/:dishKey/portion` | `PortionResponse {dish_key, data_quality, official, portion, blockers}` (200, không phải 201) | 30/phút |
| GET | `/nutrition/ingredients/:ingredientId` | `IngredientResponse {ingredient, official}` | 60/phút |

- `DishSummary`: `dish_key`, `model_class`, `name_vi`, `name_en`, `data_quality` (`no_data` \| `reference_proxy` \| `recipe_derived`), `official`, `blockers`.
- `DishNutrition`: `per_100g`, `per_serving`, `recipe_grams`, `serving_grams` (chỉ có khi `recipe_derived`), `contributions[]`, `match_notes{}`, `references[]` (`source`, `match_quality`, `match_note`, `per_100g` chỉ khi opt-in, `portions{}`), `recipe {status, measured_by, measured_on}`, `assumptions[]`, `blockers[]`.
- `NutrientValues`: `energy_kcal`, `protein_g`, `carbs_g`, `fat_g`, mỗi trường `number | null`.
- Body portion: `{unit:"grams", amount: 0<g≤5000}` \| `{unit:"size", size:"S"|"M"|"L"}` \| `{unit:"count", amount: nguyên 1..50}`; trường lạ → 400; > 1024 byte → 413.
- Lỗi Core: 400 (input sai), 404 `Không tìm thấy món ăn trong dữ liệu dinh dưỡng` / `Không tìm thấy nguyên liệu trong dữ liệu dinh dưỡng`, 413, 429 `{message, retryAfterSeconds}` + header `Retry-After`, 503 `Dịch vụ dinh dưỡng tạm thời không khả dụng` (chưa cấu hình, AI lỗi/timeout/sai key/sai contract). Route không tồn tại (Core cũ) → 404 Nest `Cannot GET ...`.
- **Dữ liệu thật hiện nay (AI `main`):** `pho_bo`, `goi_cuon` = `reference_proxy` (có FNDDS); `banh_mi_thit`, `bun_thit_nuong`, `bot_chien` = `no_data`. Không món nào `official`. Mọi món có blocker provenance (Q156). Portion của món không chính thức: `nutrients: null`, `reason: "dish is <label>: no official numbers"`.
- **Mẫu blocker (tiếng Anh, từ AI):** `team recipe not weighed`; `ingredient <id>: proxy match (a different food), not eligible for recipe_derived`; `ingredient <id>: close match without match_note`; `ingredient <id>: unmapped (no matching food record)`; `recipe provenance: source team_weighed_recipes ... (Q151/Q156)`.
- **Giới hạn API:** món bị chặn có `contributions = []`, nên **không có danh sách nguyên liệu đầy đủ**. Chỉ biết id nguyên liệu qua khoá `match_notes` và blocker `ingredient <id>: ...` (Q170).

### 6.2 Hiện trạng FE (`main` `6459537`)

- Next.js 14 App Router, Tailwind, React Query 5, axios, lucide-react, framer-motion, sonner. UI: `src/components/ui` (`Button`, `Card`, `Badge`, `Skeleton`, `Input`).
- `/ai-nutri` = `src/app/(main)/ai-nutri/page.tsx` (351 dòng, `'use client'`): upload ảnh → `restaurantApi.searchByImage` → card món + dinh dưỡng của nghiệp vụ A + danh sách quán. Link từ `src/components/layout/Navbar.tsx`.
- Quy ước lỗi AI: `src/lib/api/aiIntegration.ts` (thuần, không alias `@/`, test bằng `node --test`): `classifyAiRequestError`, `retryable`, câu tiếng Việt mặc định.
- Test: `npm test` = `tsc -p tsconfig.test.json` + `node --test`; chỉ file trong `include` của `tsconfig.test.json`. Baseline 68 test case (`ai-integration` 22, `gateway-contracts` 7, `restaurantCard` 21, `restaurantDetail` 18).
- CI `web-user-ci.yml`: `npm ci` → `lint` → `type-check` → `test` → `build`.

### 6.3 Thiết kế

**Vị trí:** thêm **một section mới** "Tra cứu dinh dưỡng món ăn" bên dưới phần nghiệp vụ A trên `/ai-nutri` (Q172). `page.tsx` chỉ thêm 1 import + 1 dòng render; không đổi state, handler hay JSX của luồng ảnh. Chọn món lưu vào query `?dish=<dish_key>` để chia sẻ link, kiểm `^[a-z0-9_]{1,64}$` trước khi gọi API.

**File mới (đề xuất):**

| File | Vai trò |
|---|---|
| `src/lib/api/nutrition.ts` | Thuần (không `@/`, chạy `node --test`): type contract; parser **chặt** (sai kiểu/thiếu trường → `invalid_response`; `official=false` mà có `per_100g`/`per_serving`/`contributions` → `invalid_response`; `official=true` mà `data_quality≠recipe_derived` → `invalid_response`; `reference_values_included=true` mà thiếu `reference_notice` → `invalid_response`); `classifyNutritionError`; dịch blocker sang tiếng Việt (giữ nguyên văn gốc); kiểm body portion phía client giống Core; nhãn `data_quality`; hàm hiển thị số (`null` → "Chưa có", không bao giờ `0`). |
| `src/lib/api/nutrition.api.ts` | axios instance riêng `baseURL = getClientGatewayBaseUrl()`, **không** gắn `Authorization`, **không** interceptor chuyển `/login`, giữ nguyên lỗi axios (có status), timeout 35 s (Render free cold start 28–33 s; Core gọi AI tối đa 10 s) (Q173). |
| `src/hooks/queries/useNutrition.ts` | `useNutritionDishes`, `useNutritionDish(key, includeRef)`, `useNutritionIngredient(id, enabled)`, `useNutritionPortion` (mutation). `retry`: chỉ 1 lần cho mạng/timeout/503; **không** retry 4xx/429; mutation `retry: 0`. `staleTime` 5 phút (dữ liệu tĩnh). |
| `src/components/features/nutrition/*` | `NutritionLookupSection`, `DishList`, `DishDetail`, `DataQualityBadge`, `OfficialNutritionPanel`, `ReferenceValuesPanel` (FNDDS), `BlockersPanel`, `PortionForm` + `PortionResult`, `IngredientList` + `IngredientDetail`, `NutrientTable`, `NutritionErrorState`. |
| `src/lib/api/__tests__/nutrition.test.ts` | Test parser/classifier/blocker/portion; thêm vào `include` của `tsconfig.test.json`. |

**Phần giao diện:**
1. **Danh sách món:** tên VI/EN, badge `data_quality` ("Chưa có dữ liệu" / "Chỉ có tham chiếu" / "Chính thức (từ công thức)"), số blocker. Banner `recipe_provenance_blockers` (dịch + nguyên văn).
2. **Chi tiết dinh dưỡng / Dữ liệu chính thức:** nếu `official=true`: `per_100g`, `per_serving`, `serving_grams`, `recipe_grams`, bảng `contributions` (nguồn, FDC ID, `match_quality`), `assumptions`; mỗi chỉ số `null` hiện "Chưa có". Nếu `official=false`: khối **"Chưa có dữ liệu dinh dưỡng chính thức"** + lý do (blockers), **không có ô số nào**.
3. **Giá trị tham chiếu FNDDS (Q169b):** chỉ hiện nút "Xem giá trị tham chiếu FNDDS" khi `references.length > 0`. Bấm → gọi lại với `include_reference_values=true`. Panel tách riêng: viền nét đứt, màu trung tính (không dùng màu xanh "chính thức"), tiêu đề "THAM CHIẾU — KHÔNG PHẢI DỮ LIỆU CHÍNH THỨC", `reference_notice` nguyên văn + diễn giải tiếng Việt, nguồn (`description`, `license`, `food_id`, `food_code`), `match_quality` + `match_note`, số "trên 100 g của bản ghi FNDDS", `portions` (ví dụ "1 cup = 245 g") chỉ là khối lượng của bản ghi. **Không** nhân số tham chiếu theo khẩu phần, không đưa vào panel chính thức, không dùng ở danh sách. Nút "Ẩn tham chiếu".
4. **Khẩu phần:** form gram / size S-M-L / số đơn vị, kiểm trước khi gửi (giống Core). Kết quả: `nutrients` nếu có; nếu `null` → "Chưa có số chính thức cho khẩu phần này" + `reason` (dịch + nguyên văn) + blockers. Nút gửi khoá khi đang gửi và trong thời gian `retryAfterSeconds` sau 429.
5. **Nguyên liệu:** món chính thức → từ `contributions`. Món bị chặn → "Nguyên liệu được nhắc tới trong dữ liệu" (khoá `match_notes` ∪ id trong blocker), ghi rõ **không phải danh sách đầy đủ của công thức** (Q170). Bấm từng nguyên liệu mới gọi `GET /nutrition/ingredients/:id` (lazy, tránh đốt 60/phút). Chi tiết: tên, trạng thái, nguồn, FDC ID, `match_quality`, `match_note`, `per_100g` (chỉ khi `official=true`), blockers.
6. **Blockers:** luôn hiện, không ẩn. Bản dịch tiếng Việt theo mẫu đã biết; mẫu lạ → hiện nguyên văn. Có mục "Nội dung gốc từ AI" để đối chiếu (Q174).

### 6.4 Thông báo lỗi (tiếng Việt, không lộ stack trace/token/secret/URL nội bộ)

| Tình huống | Tiêu đề / hướng dẫn | Thử lại |
|---|---|---|
| 404 route (danh sách, message không phải câu "Không tìm thấy ...") | "Tính năng tra cứu dinh dưỡng chưa khả dụng trên máy chủ." Vui lòng quay lại sau. | có |
| 404 món / nguyên liệu (message Core) | "Không tìm thấy món ăn (nguyên liệu) này trong dữ liệu dinh dưỡng." Chọn món khác trong danh sách. | không (nút "Về danh sách") |
| 401 | "Phiên đăng nhập không hợp lệ. Tra cứu dinh dưỡng không cần đăng nhập: hãy tải lại trang; nếu vẫn lỗi, đăng nhập lại." **Không tự chuyển `/login`.** | có |
| 403 | "Bạn không có quyền truy cập tài nguyên này." | không |
| 429 | "Bạn tra cứu quá nhanh. Vui lòng thử lại sau N giây." (đếm ngược từ `retryAfterSeconds`/`Retry-After`; mặc định 60 s) | khoá tới hết thời gian |
| 503 | "Dịch vụ dinh dưỡng đang tạm thời không khả dụng." Có thể máy chủ đang khởi động hoặc dịch vụ chưa được bật; thử lại sau ít phút. | có |
| 500 / 5xx khác | "Máy chủ gặp lỗi khi xử lý yêu cầu." Thử lại sau. | có |
| Timeout (`ECONNABORTED`/`ETIMEDOUT`) | "Máy chủ phản hồi quá lâu (có thể đang khởi động lại)." Đợi khoảng 30 giây rồi thử lại. | có |
| Mất mạng (không có response) | "Không kết nối được tới máy chủ." Kiểm tra kết nối mạng rồi thử lại. | có |
| 400 / 413 (portion) | "Khẩu phần không hợp lệ: ..." (câu kiểm phía client; không hiện message thô) | không |
| Response không hợp lệ | "Dữ liệu dinh dưỡng nhận được không đúng định dạng nên không được hiển thị." Thử lại; nếu lặp lại, báo nhóm phát triển. | có |
| Blockers từ AI | Không phải lỗi: khối "Chưa có dữ liệu dinh dưỡng chính thức" + danh sách lý do. | — |

### 6.5 Quy tắc dữ liệu (kiểm bằng test)

- Không tự tính kcal/macros; không nhân/chia số; không đổi `null` thành `0`; không mock data trong UI (fixture chỉ trong file test, lấy từ payload thật của AI `main`).
- Không ẩn blockers; không hiện số khi `official=false` ngoài panel FNDDS opt-in.
- Không dùng nhãn `available`. Không gửi trường thừa trong body portion.
- Q162: không retry 429/4xx, retry tối đa 1 lần cho 503/mạng, cache 5 phút, nguyên liệu tải lazy, khoá nút theo `Retry-After`.

### 6.6 Kiểm thử và quy trình

1. Worktree `wt-fe-ai-nutrition-n4` từ FE `main` mới nhất (fetch URL sạch), nhánh `feat/ai-nutrition-n4-ui`.
2. `npm ci`; `npm run lint`; `npm run type-check`; `npm test` (68 + test mới); `npm run build`.
3. **E2E local:** AI `nutrition_main.py` (key local) + Core N3a (kit `wt-be-nutrition-n3a/.temp/n3a-e2e`, cây BE `main`) + FE dev trỏ Core local: 5 món, nút FNDDS, portion 3 kiểu, nguyên liệu, 404, 429 (61 request local), 503 (tắt AI), timeout, response hỏng (AI giả). Chụp màn hình.
4. GET thử FE local → Core Render (chỉ đọc) để xem trạng thái 503 thật.
5. Commit `[feat]: thien add ai nutrition lookup ui` (có thể tách 2 commit: lib+test, UI). Push nhánh qua URL sạch, mở PR vào `main`. **Không merge, không deploy, không đổi biến Vercel/Render.**

## 7. Lỗi tồn tại và rủi ro

- **Render:** Core nutrition 503 cho tới khi Q163 xong (deploy Modal nutrition + đặt 2 biến). N4 trên production sẽ hiện trạng thái 503 cho tới lúc đó.
- **Q161 chưa xác minh trên Render** (cần 2 dòng log, Q167).
- **Sao lưu MongoDB fail** (thiếu secret `BACKUP_MONGO_URI` ...).
- **Issue BE #60** (dò email qua register/reset) mở.
- **Quán demo** (30 quán "(Demo)") hiển thị công khai; `publicVisibilityFilter` thiếu `isDemo`.
- **Dữ liệu dinh dưỡng:** mọi món bị chặn (Q151/Q156): N4 chỉ hiện "chưa có dữ liệu chính thức" + FNDDS tham chiếu cho 2 món.
- **Nghiệp vụ A trên `/ai-nutri`** vẫn hiện số calo/macro từ `search-by-image` (ghi "Số liệu tham khảo"). Không thuộc N4, không sửa (Q171).
- Credential nhúng trong URL `origin` của các clone (Q6). Không in ra.

## 8. Đã làm, chưa làm

**Đã hoàn thành (không làm lại):** F1 (#62); N0, N1, N2a, N2b (AI #8–#11); N3a (BE #63); Q161 (BE #64); quyết định Q162/Q164/Q165/**Q169**; audit + kế hoạch N4 (phiên 44).

**Chưa làm:** **code N4** (chờ duyệt); xác minh Q161 trên Render (Q167); Q163; Mobile; dữ liệu dinh dưỡng (Q148–Q156, Q159); hardening A (Q143/Q158); IPv6 (Q166); dọn worktree/nhánh (Q144); sao lưu, issue #60, ẩn quán demo.

## 9. Tuyệt đối không

- Không đổi nghiệp vụ A: `/predict-food`, `best.pt`, `main.py`, `modal_app.py`, `restaurants.service.ts`, `search-by-image`, và **luồng ảnh trong `ai-nutri/page.tsx`**.
- Không tạo dữ liệu dinh dưỡng giả; không biến FNDDS thành chính thức.
- Không merge PR, không deploy (Modal/Render/Vercel/EAS), không đặt biến môi trường, không đụng production DB/Atlas.
- Không thử rate limit trên production. Chỉ GET khi probe Render.
- Không in secret, URL remote có credential, mật khẩu demo, IP thật.
- Git: add từng file; không `git stash` trần; không commit `node_modules`, `.temp`, `.next`; không force push. Không thêm dependency FE khi chưa duyệt (kế hoạch không cần dependency mới).
- Không làm lại task đã xong chỉ vì prompt cũ được dán lại.

## 10. Câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q169a/b** | **DECIDED** (mục 5) | |
| **Q170 (mới)** | API không trả đủ nguyên liệu của món bị chặn. N4 hiện "nguyên liệu được nhắc tới" (không đầy đủ, có ghi chú) được không? Có lên PR AI+BE riêng để trả danh sách dòng công thức (id, tên, không gram) không? | Chấp nhận cho N4; PR riêng sau |
| **Q171 (mới)** | Card dinh dưỡng của nghiệp vụ A trên `/ai-nutri` (calo/macro từ `search-by-image`) có mâu thuẫn Q164 không? N4 giữ nguyên (quy tắc A); xử lý riêng sau? | Giữ nguyên trong N4, task riêng |
| **Q172 (mới)** | Bố cục: section mới bên dưới phần ảnh (đề xuất) hay tab "Nhận diện ảnh / Tra cứu dinh dưỡng"? | Section mới |
| **Q173 (mới)** | Timeout FE cho nutrition 35 s (chịu được cold start Render) thay vì 15 s mặc định? | 35 s |
| **Q174 (mới)** | Dịch blocker sang tiếng Việt theo mẫu, kèm nguyên văn tiếng Anh trong mục mở rộng? | Có |
| Q163 | Deploy Modal nutrition + đặt 2 biến Render (người dùng làm) | |
| Q167 | Render đã được deploy thủ công; còn thiếu 2 dòng log Q161; Render có auto-deploy không? | |
| Còn mở | Q143, Q144, Q145, Q147–Q151, Q152b, Q154b, Q158, Q159, Q166, Q168; Q125–Q135; Q6 | |

## 11. Cách khôi phục

1. Đọc file này.
2. Kiểm GitHub (GitHub thắng file này):
   ```
   cd /Users/thin/Developer/Gastrowise
   for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r: $(gh pr list -R maanxx/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
   for r in AI Docs; do echo "$r: $(gh pr list -R thienthiencute/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
   gh issue view 60 -R maanxx/KLTN-123-GastroWise-BE --json state
   gh run list -R maanxx/KLTN-123-GastroWise-BE --limit 60 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]'
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes   # 503 = thiếu biến; 200 = Q163 xong
   ```
   Mong đợi: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`; không PR code mở; Docs #4–#8.
3. `git status` mọi `wt-*` (ngoài 2 symlink `node_modules` đã biết, có gì lạ thì báo).
4. Nếu **có FE PR N4** hoặc nhánh `feat/ai-nutrition-n4-ui` trên GitHub: N4 đã bắt đầu, kiểm trạng thái, không làm lại.
5. Nếu chưa: chờ người dùng duyệt kế hoạch mục 6 và trả lời Q170–Q174, rồi làm theo mục 6.6.

**Prompt khôi phục phiên 45** (dán cho Claude Code hoặc ChatGPT):
> GASTROWISE — SESSION RECOVERY (sau phiên 44). Đọc `docs/development/handoffs/HANDOFF_SESSION_44.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`). Kiểm GitHub thực tế của 6 repo (BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5` lúc bàn giao); có FE PR/nhánh `feat/ai-nutrition-n4-ui` chưa; Render `/api/v1/nutrition/dishes` (503 = thiếu biến, 200 = đủ; chỉ GET).
> - Đã xong, không làm lại: N0–N3a, Q161; đã quyết định: Q162, Q164, Q165, Q169a (N4 ngay), Q169b (nút FNDDS kèm `reference_notice`).
> - N4 (FE `/ai-nutri`): kế hoạch ở mục 6, **chưa có code**. Nếu tôi đã duyệt kế hoạch và trả lời Q170–Q174, làm theo mục 6.6; nếu chưa, chỉ báo cáo khôi phục và chờ.
>
> Không merge, không deploy, không đổi biến môi trường. Không in secret, URL remote hay mật khẩu demo.
