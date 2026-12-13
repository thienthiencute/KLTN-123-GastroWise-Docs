# GastroWise — Bàn giao phiên 47 (điểm vào khôi phục)

- **Thời điểm:** phiên 47 chạy 2026-12-13 16:25 – 17:15 UTC (23:25 ngày 13 – 00:15 ngày 14 giờ Việt Nam).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_47.md`, nhánh `docs/session-47-handoff` (tạo từ Docs `main` `78bd74b`), Docs PR mới (xem mục 12). Bản local nằm trong worktree `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 48. File này đọc độc lập được.
  - Lịch sử phiên 5–47: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
  - Review #19 và hướng dẫn Q163: [`HANDOFF_SESSION_46.md`](HANDOFF_SESSION_46.md), mục 4 và mục 6.
  - Nhật ký phiên 47: [`docs/session-logs/2026-12-13-SESSION-47.md`](../../session-logs/2026-12-13-SESSION-47.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này. Kiểm lại trước khi làm. ChatGPT không truy cập được máy, nên hãy yêu cầu người dùng dán kết quả lệnh.

## 0. Tóm tắt

**D5 (nghiệm thu kỹ thuật AI Nutrition): PARTIAL.**

- Nhánh API **FE ← Core → Modal: PASS**, có bằng chứng. 41 request GET qua Core đều xuất hiện trong log Modal; không có 401, 403 hay 5xx.
- Phần **giao diện và portion (POST): BLOCKED**:
  - Vercel Preview yêu cầu đăng nhập SSO;
  - CORS của Core không cho phép origin của Preview;
  - người dùng cấm gọi POST portion vào production.
- **Chưa làm D4** theo nghĩa bàn giao nghiệm thu. Docs PR của phiên này chỉ là bàn giao tiến độ.

Việc đã làm trong phiên 47:

1. **Q177 (D1), FE PR #19:** commit `4b95d7a` sửa R1 và R2, thêm 10 test hồi quy. `npm test` 183/183, CI 4/4 đạt. **Chưa merge.**
2. **Q163a (D2), Modal:** đã tạo secret `gastrowise-ai-nutrition-secrets` và **deploy app `gastrowise-ai-nutrition`** từ AI `c0d8124`. Không đụng app A `gastrowise-ai`.
3. **Q163b (D3), Render:** người dùng đặt 2 biến trên Core.
   - Lần đầu URL sai định dạng, Core tắt proxy: `NUTRITION_AI_SERVICE_URL must be an http(s) URL without credentials, query or fragment`.
   - Người dùng sửa lại; Core khởi động lại lúc khoảng 17:04:40 UTC.
   - Từ 17:06 UTC, nutrition **trả 200**.
4. **Docs PR #4–#8 đã được người dùng merge** lúc 16:22–16:23 UTC, nên phiên này dùng nhánh và PR Docs mới (Q178).

Bối cảnh vận hành không đổi: sao lưu MongoDB vẫn fail, issue #60 vẫn mở, 30 quán "(Demo)" vẫn công khai. Production **NOT READY**. Không có thay đổi nào với Atlas, dữ liệu production hay nghiệp vụ A.

## 1. Quyết định của người dùng trong phiên 47

| Câu | Quyết định |
|---|---|
| **Q177 / D1** | YES. Sửa R1 và R2 trên nhánh #19, 1 commit, có test hồi quy, không force push, không merge. → **Đã xong**, commit `4b95d7a`. |
| **Q163a / D2** | YES. Claude tạo key và secret riêng cho nutrition, rồi deploy `gastrowise-ai-nutrition`. → **Đã xong.** |
| **Q163b / D3** | YES. Người dùng tự đặt 2 biến trên Render Core. → **Đã xong** sau một lần sửa URL. |
| **Q178 / D4** | YES. Bàn giao trên nhánh mới `docs/session-47-handoff`, tạo từ Docs `main` `78bd74b`, kèm PR mới. |
| **Q179 / D5** | ACCEPTED. Nghiệm thu ở mức kỹ thuật; không đòi hỏi số liệu chính thức khi công thức còn `pending_weighing`. |
| Kiểm portion | Người dùng chọn **cách 1**: tự thao tác trên Vercel Preview của #19. **Claude không gọi POST portion vào production.** Cách này hiện bị chặn (mục 4.5); xem Q180. |
| Giữ nguyên | Q162, Q164 (không tạo số, `null` khác 0), Q165, Q169a/b, Q170–Q176. |

## 2. Trạng thái thực tế (kiểm lúc 16:25–17:10 UTC)

| Repo | Vai trò | `main` | CI `main` | PR mở |
|---|---|---|---|---|
| BE `maanxx/KLTN-123-GastroWise-BE` | NestJS: Core (Render `gastrowise-core`), Planning (Render `gastrowise-planning`), gateway | `9b494df` | build/test đạt; 2 job sao lưu theo lịch fail | không có; issue **#60** mở |
| AI `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI: app A `gastrowise-ai` (YOLO, `/predict-food`) và app B `gastrowise-ai-nutrition` (Modal) | `c0d8124` | đạt | không có |
| FE `maanxx/KLTN-123-GastroWise-FE` | Next.js web người dùng (Vercel) | `6459537` | đạt | **#19** |
| Admin-FE `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js web quản trị | `edd6714` | đạt | không có |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | Expo | `5019d76` | đạt | không có |
| Docs `thienthiencute/KLTN-123-GastroWise-Docs` | Tài liệu, bàn giao | `78bd74b` (PR #4–#8 đã merge 16:22–16:23 UTC) | không có CI | chỉ có PR bàn giao của phiên này |

- **[FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19)** `feat/ai-nutrition-n4-ui`:
  - head **`4b95d7a`** (2 commit: `28052e0` + `4b95d7a`);
  - OPEN, `CLEAN`, 0 review;
  - 4 check đạt: 2 × "Lint, Typecheck, Test & Build (Next.js Web User)", Vercel, Vercel Preview Comments;
  - mô tả PR đã có thêm mục "Review fixes (commit 4b95d7a)".
- **Modal** (profile `thienthiencute`):

| App | Trạng thái | Ghi chú |
|---|---|---|
| `gastrowise-ai-nutrition` `ap-SC2Y6FnT1fwd5CW40vRIVd` | **deployed**, tạo 2026-12-13 16:40:29 UTC | `scaledown_window=60` |
| `gastrowise-ai-nutrition` `ap-XadVAjO7HvxzEwbe8B2TmV` | **stopped**, 0 task | bản ghi của lần deploy hỏng bằng client 1.2.6; vô hại |
| `gastrowise-ai` (A) | deployed, tạo 2026-12-02 | **không đụng tới** |

  Secret: `gastrowise-ai-nutrition-secrets` (mới, chỉ có `INTERNAL_AI_KEY`) và `gastrowise-ai-secrets` (A, không đụng tới).
- **Render Core:** `/health` 200; Core khởi động lại khoảng 17:04:40 UTC sau khi người dùng sửa biến; nutrition 200 (mục 4).
- **Vercel:**

| Môi trường | URL | Truy cập | CORS của Core |
|---|---|---|---|
| Preview `4b95d7a` | `https://kltn-123-gastro-wise-8uvr7ac85-minhman-s-projects.vercel.app` | **có Deployment Protection (SSO)** | **không** cho phép |
| Production `6459537` | `https://kltn-123-gastro-wise-fe.vercel.app` | công khai, `/ai-nutri` 200 | **có** cho phép |

- **Sao lưu:** "Scheduled MongoDB Encrypted Backup" vẫn fail (gần nhất 12-13 07:51 UTC). Issue #60 mở, 0 comment.

## 3. Thay đổi trong phiên 47

### 3.1 FE PR #19, commit `4b95d7a` `[fix]: thien handle duplicate recipe ingredients and thousand separators`

- **R1 (nguyên liệu lặp ở nhiều dòng công thức):**
  - Hàm mới `toContributionRows` trong `src/lib/utils/nutritionDisplay.ts`. Mỗi dòng công thức vẫn là một hàng, giữ đúng số AI trả về; **không cộng gộp** (Q164). Mỗi hàng có key duy nhất `id#n`; hàng lặp ghi "dòng i/n trong công thức".
  - `OfficialNutritionPanel.tsx` dùng hàm này.
  - `getMentionedIngredients` ở nhánh món chính thức loại bỏ id trùng, giữ thứ tự xuất hiện.
- **R2 (nhập số gram):**
  - Hàm mới `parseVietnameseDecimal` trong `src/lib/validation/schemas/nutrition.schema.ts`. Dấu phẩy là phần thập phân, dấu chấm ngăn hàng nghìn: `1.500` = 1500, `1,5` = 1,5, `1.500,5` = 1500,5.
  - Dạng có thể hiểu hai cách (`1,500`, `350.5`, `0.500`) bị từ chối kèm hướng dẫn, không đoán.
  - Placeholder "Ví dụ: 350 hoặc 350,5", helper text và câu "Số gram tối đa là 5.000." dùng cùng quy ước.
  - Request body và API contract **không đổi**.
- **Test:** thêm 10 test hồi quy.
  - Trên `28052e0` (giữ nguyên test mới): 10 fail, 173 đạt. Trên `4b95d7a`: **183/183 đạt**.
  - `type-check` exit 0; `lint` 0 error, 447 warning (bằng trước khi sửa); `build` với env giống CI đạt (`/ai-nutri` 23.4 kB, trước là 22.9 kB); prettier sạch.
  - Máy local chạy Node 26; CI chạy Node 20 và đạt.

### 3.2 Modal nutrition (Q163a)

- **Worktree:** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-deploy`, detached tại `c0d8124`, sạch, không có file untracked hay ignored trong `app/` và `data/nutrition`.
- **Key:**
  - Tạo bằng `secrets.token_urlsafe(48)` (64 ký tự), lưu ở `~/.config/gastrowise/nutrition-ai-key.env`, quyền 0600, nội dung một dòng `INTERNAL_AI_KEY=...`. **Không in ra ở đâu.**
  - **Giữ file này** cho tới khi nghiệm thu xong; sau đó có thể xoá, vì key đã nằm trong secret Modal và trên Render.
- **Secret:**
  - `modal secret create --from-dotenv` cần gói `python-dotenv`, mà venv của clone AI không có.
  - Đã dùng `--from-json` với file tạm 0600 tạo từ file `.env`; file tạm đã xoá ngay sau đó. Key chỉ đi qua file, không lên dòng lệnh.
- **Client:**
  - Modal CLI 1.2.6 (trong `KLTN-123-GastroWise-AI/.venv`, Python 3.9) **không deploy được**: workspace dùng image builder `2026.10`.
  - Đã dùng **Modal 1.7.0 trên Python 3.12**, cài trong venv tạm của scratchpad phiên 47 bằng `uv`. Không cài gì vào hệ thống hay vào venv của dự án. Scratchpad có thể đã bị xoá.
  - Cách tạo lại: xem mục 9.
- **Deploy** `modal deploy modal_nutrition_app.py` tại gốc worktree: image Python 3.12 với 4 gói đã ghim, build khoảng 10 s, deploy khoảng 15 s.
  - URL: **`https://thienthiencute--gastrowise-ai-nutrition-fastapi-app.us-east.modal.run`** (không chứa credential).
- **Kiểm trực tiếp Modal (16:41 UTC):**
  - `GET /` 200 `{"status":"GastroWise AI Nutrition Running","dishes":5,"ingredients":38,"recipe_provenance_verified":false}` (cold 11.4 s, ấm 0.9 s);
  - `/nutrition/dishes` không có key → 401, sai key → 403, đúng key → 200 (5 món, đều `official=false`);
  - `pho_bo` có tham chiếu → `reference_notice` có; `com_tam` → 404.

### 3.3 Docs

Nhánh mới `docs/session-47-handoff`:
- tạo mới `HANDOFF_SESSION_47.md` (file này) và `docs/session-logs/2026-12-13-SESSION-47.md`;
- cập nhật `HANDOFF_SESSION.md`.

### 3.4 Không đụng tới

`main` của mọi repo, app và secret Modal của A, các biến Render ngoài 2 biến nutrition (người dùng tự đặt), Vercel, Atlas, dữ liệu production, nghiệp vụ A, container `gastrowise-*`.

## 4. D5: kết quả nghiệm thu kỹ thuật (chỉ GET)

### 4.1 Lần thử 1 (16:50–16:52 UTC): FAIL, nguyên nhân là cấu hình

- `/health` 200 (uptime 234 s). `/api/v1/nutrition/dishes` trả **503 sau 0.15–0.24 s**, 5 lần liên tiếp.
- Log Modal không có request nào sau 16:41 UTC, nghĩa là Core không gọi upstream.
- Core đọc `process.env` một lần lúc khởi động (`nutrition.module.ts`, `resolveNutritionAiConfig`); biến sai thì tắt proxy và trả 503 ngay.
- Người dùng tìm thấy trong log Render: `AI Nutrition proxy disabled (routes answer 503): NUTRITION_AI_SERVICE_URL must be an http(s) URL without credentials, query or fragment`.
- `parseBaseUrl` từ chối URL nếu thiếu `http(s)://`, có user/password, `?` hoặc `#`, hoặc `new URL()` không đọc được (ví dụ có khoảng trắng ở giữa).
- **Người dùng đã sửa `NUTRITION_AI_SERVICE_URL`** trên đúng service `gastrowise-core` và deploy lại. Giá trị không được ghi ở đây.

### 4.2 Lần thử 2 (17:06–17:09 UTC)

| Bước | Endpoint (Core `https://gastrowise-core.onrender.com`) | Kết quả | Đánh giá |
|---|---|---|---|
| 1 | `GET /health` | 200, 0.38 s, uptime 94 s | PASS (không đủ để kết luận một mình) |
| 1 | `GET /api/v1/nutrition/dishes` ×3 | **200**: 4.60 s (Modal cold start), sau đó 0.44 s và 0.41 s | PASS |
| 1 | Log Render (`AI Nutrition proxy disabled`) | Claude không có quyền xem | BLOCKED. Gián tiếp: proxy đã bật, vì Core gọi được Modal (bước 2) |
| 2 | Log Modal `gastrowise-ai-nutrition` 16:42–17:10 UTC | **41 GET `/nutrition/*`** lúc 17:06:21–17:06:54 UTC (UTC+7: 00:06:21–00:06:54 ngày 14), khớp từng request Claude gửi qua Core; tất cả 200, trừ 2 request 404 cố ý; **không có 401, 403 hay 5xx** | **PASS**: Core → Modal kết nối thật, key khớp |
| 3 | `GET /api/v1/nutrition/dishes/:dishKey` cho 5 key **lấy từ response danh sách** (`pho_bo`, `banh_mi_thit`, `bun_thit_nuong`, `goi_cuon`, `bot_chien`) | 5 × 200 (0.49–0.63 s) | PASS |
| 3 | Cùng 5 key với `?include_reference_values=true` | 5 × 200 | PASS |
| 3 | `GET /api/v1/nutrition/ingredients/:id` cho **25 id lấy từ response chi tiết** (blocker và `match_notes`) | 25 × 200 (0.43–0.63 s) | PASS |
| 3 | Kiểm âm: `dishes/com_tam`, `ingredients/not_a_real_ingredient` | 404, thông báo tiếng Việt; Modal ghi 404 | PASS |
| 3 | Kiểm âm: `dishes/Pho-Bo!` | 400 tại Core, không gọi Modal | PASS |
| — | `POST /dishes/:dishKey/portion` | **không gọi** (người dùng cấm POST vào production) | BLOCKED |
| — | Giao diện FE #19 qua Preview | Preview chuyển sang trang đăng nhập Vercel SSO; Core không trả `Access-Control-Allow-Origin` cho origin của Preview | BLOCKED (mục 4.5) |

Dữ liệu thực tế trả về:
- Danh sách: 5 món, đều `official=false`. `pho_bo` và `goi_cuon` là `reference_proxy`; `banh_mi_thit`, `bun_thit_nuong` và `bot_chien` là `no_data`. Số blocker lần lượt 4, 5, 8, 6, 6. Response có thêm `recipe_provenance_blockers`.

### 4.3 Phân biệt số chính thức và số tham chiếu FNDDS: PASS

- Ở chi tiết món mặc định, cả 5 món có `per_100g`, `per_serving`, `recipe_grams`, `serving_grams` đều `null`, `contributions` rỗng, `reference_values_included=false`. Hai món có tham chiếu vẫn **ẩn số tham chiếu** (`references[].per_100g = null`).
- Với `?include_reference_values=true`:
  - `pho_bo`: FNDDS `usda_fdc_fndds_2021_2023` food `2707124`, `proxy`, 77 kcal/100 g;
  - `goi_cuon`: FNDDS `2708704`, `proxy`, 112 kcal/100 g;
  - cả hai có `reference_notice` ("Reference data only, not official nutrition for this dish…"), và `per_100g` của món **vẫn `null`**;
  - 3 món `no_data`: không có tham chiếu, `reference_values_included=false`.
- Ở cấp nguyên liệu:
  - 12 nguyên liệu `official=true` có số: 11 từ SR Legacy (`close`, có ghi chú và giấy phép) và `rice_paper` (xem Q181);
  - các nguyên liệu `proxy` hoặc `unmapped` hoặc `close` chưa có `match_note` (`baguette_vn`, `beef_broth`, `cha_lua`, `chili_red_raw`, `cooking_oil`, `lettuce_raw`, `liver_pate`, `mayonnaise`, `perilla_raw`, `shrimp_cooked`, `soy_sauce`, `tapioca_starch`, `vinegar`) đều `official=false` và mọi chỉ số `null`. Đúng Q164.
- **Ghi nhận (không phải lỗi, cần xác nhận → Q181):** nguyên liệu `rice_paper` là `official=true` với nguồn `usda_fdc_fndds_2021_2023` (`close`). Dữ liệu này đã merge từ N1. Q169b chỉ nói về tham chiếu cấp món.

### 4.4 Đánh giá D5

| Phần | Kết quả |
|---|---|
| Core gọi Modal và nhận response hợp lệ (mọi route GET) | **PASS** |
| Xử lý lỗi 404/400 | **PASS** |
| Phân biệt số chính thức và FNDDS | **PASS** |
| Xử lý khi AI không khả dụng | **PASS** ở lần thử 1 (503 kèm thông báo tiếng Việt). Lỗi upstream (timeout, 5xx) đã có E2E local ở phiên 45; chưa thử lại trên production |
| Log Render | **BLOCKED** (không có quyền) |
| Portion (POST) | **BLOCKED** |
| Giao diện FE #19 (danh sách, chi tiết, tham chiếu, khẩu phần, nguyên liệu, lỗi, loading, responsive), không ảnh hưởng A | **BLOCKED** |
| **D5 tổng thể** | **PARTIAL** |

**D4 (bàn giao nghiệm thu Nutrition) chưa làm**, vì D5 chưa đạt. PR Docs phiên này chỉ là bàn giao tiến độ.

### 4.5 Vì sao kiểm giao diện qua Preview không được

1. **Vercel Deployment Protection:** mọi GET tới URL Preview đều bị chuyển sang `vercel.com/login` (SSO). Chỉ thành viên team Vercel `minhman-s-projects` mới mở được.
2. **CORS:**
   - FE trên trình duyệt gọi thẳng `NEXT_PUBLIC_API_GATEWAY_URL` (`src/lib/api/config.ts`, `nutrition.api.ts`), không qua rewrite cùng origin.
   - Core chỉ cho phép **origin khớp chính xác** trong `CORS_ALLOWED_ORIGINS`, `ALLOWED_ORIGINS`, `FRONTEND_URL` (`libs/shared/src/utils/cors-origins.util.ts`). Không có wildcard; ở production không tự thêm `localhost`.
   - Kiểm thực tế: origin Preview và `http://localhost:3000` → không có `Access-Control-Allow-Origin`; `https://kltn-123-gastro-wise-fe.vercel.app` → có.
   - Vì vậy, kể cả khi đã đăng nhập, Preview sẽ hiện lỗi "mạng" ở section Nutrition. **Đây không phải lỗi của #19.**

Lựa chọn để hoàn tất D5 (Q180):

| Phương án | Cách làm | Ưu điểm | Rủi ro |
|---|---|---|---|
| **A (đề xuất)** | Người dùng merge #19 (điều kiện Q175 đã đạt: Q163 xong, nutrition 200) → Vercel tự deploy Production → người dùng thao tác trên `https://kltn-123-gastro-wise-fe.vercel.app/ai-nutri`; Claude GET-kiểm Production | Đúng luồng thật, CORS đã cho phép, không đổi env | Người dùng cuối thấy section mới ngay (nội dung trung thực); rollback = revert PR |
| B | Người dùng thêm tạm origin Preview vào `CORS_ALLOWED_ORIGINS` trên Render, deploy lại, thử, rồi gỡ ra | Kiểm được trước khi merge | Đổi env production hai lần; vẫn cần đăng nhập Vercel SSO |
| C | Claude chạy FE #19 ở local kèm proxy cùng origin tới Core; người dùng tự bấm | Không đổi gì trên production | Request portion vẫn đi vào Core production (do người dùng bấm); cần người dùng cho phép dựng proxy local |

## 5. Kịch bản nghiệm thu giao diện (người dùng thao tác, sau khi chọn Q180)

Trên `/ai-nutri` (Production nếu chọn A). Gọi `GET https://gastrowise-core.onrender.com/health` trước khoảng 1 phút để Render ấm máy.

1. Section "Tra cứu dinh dưỡng" hiện **5 món** với nhãn mức dữ liệu; không món nào có số chính thức.
2. Chọn **Phở bò**:
   - thấy "Chưa có dữ liệu dinh dưỡng chính thức";
   - lý do chặn đã dịch, có mục xem nguyên văn tiếng Anh;
   - bấm "Xem giá trị tham chiếu": nhãn **THAM CHIẾU**, câu `reference_notice`, 77 kcal/100 g của **bản ghi FNDDS**, không quy đổi theo khẩu phần.
3. **Khẩu phần (POST portion, do người dùng bấm):**
   - nhập `350` → "Khẩu phần: 350 g", **không có số** (món chưa chính thức), có lý do đã dịch;
   - nhập `1.500` → "Khẩu phần: 1.500 g" (R2, không phải 1,5 g);
   - nhập `350.5` → thông báo "Số này có thể hiểu theo hai cách…", không gửi request;
   - nhập `6000` → "Số gram tối đa là 5.000.";
   - thử cỡ M/S và số phần 2: không có số, có lý do.
4. **Nguyên liệu:** tiêu đề "Nguyên liệu được nhắc tới (không đầy đủ)". Mở `beef_broth` (proxy, không có số) và `fish_sauce` (official, có số và nguồn SR Legacy).
5. Chọn **Bánh mì thịt** (`no_data`): không có nút tham chiếu.
6. Deep link `/ai-nutri?dish=goi_cuon` mở thẳng Gỏi cuốn; `?dish=com_tam` → thông báo không có trong dữ liệu.
7. Mobile (khoảng 375 px) và desktop: bố cục không vỡ.
8. **Không ảnh hưởng nghiệp vụ A:** tải một ảnh Phở ở phần nhận diện ảnh → kết quả YOLO và danh sách quán vẫn hiện như cũ; card A giữ nguyên (Q171).
9. Lỗi và loading (tuỳ chọn): lần đầu sau khi Render ngủ sẽ có gợi ý "máy chủ có thể đang khởi động" sau 8 s.

Sau đó Claude GET-kiểm lại Core, Modal và Production page, rồi ghi kết quả. **Đạt cả 9 bước thì D5 = PASS** → làm D4 (bàn giao nghiệm thu) → chuyển sang audit Smart Food Planning.

## 6. Giới hạn dataset và phạm vi hỗ trợ (ghi rõ khi demo)

- 5 món: `pho_bo`, `goi_cuon`, `banh_mi_thit`, `bun_thit_nuong`, `bot_chien`; 38 nguyên liệu.
- **Không món nào có số dinh dưỡng chính thức**: mọi công thức đang `pending_weighing`, và nguồn gốc định lượng của nhóm chưa xác minh (Q151/Q156).
- Số FNDDS chỉ là **tham chiếu của món khác gần giống** (proxy), hiện khi người dùng bấm xem, luôn kèm `reference_notice`. Không dùng để tính khẩu phần.
- Món ngoài 5 món trên → 404 "Không tìm thấy món ăn trong dữ liệu dinh dưỡng".
- Muốn có số chính thức: cân công thức và xác minh nguồn (Q148–Q156). Đây là task dữ liệu riêng, không nằm trong N4.
- Free tier: Render ngủ (cold start khoảng 28 s), Modal về 0 sau 60 s rảnh (cold start 4–11 s). Core chỉ chờ AI 10 s, nên lần đầu có thể gặp 503 → thử lại.

## 7. Lỗi tồn tại và rủi ro

- 🟠 D5 PARTIAL: giao diện và portion chưa được kiểm trên môi trường thật (Q180).
- 🟡 Log Render: Claude không có quyền xem; chỉ suy luận được gián tiếp.
- 🟡 Bản ghi `gastrowise-ai-nutrition` ở trạng thái stopped (`ap-XadVAj…`): vô hại, có thể để nguyên.
- 🟡 Modal CLI 1.2.6 trong venv AI đã cũ so với workspace (image builder `2026.10`). Redeploy cần client ≥ 1.7 (mục 9). Lưu ý: `modal_app.py` của A nếu redeploy cũng cần client mới (**không redeploy A khi chưa được phép**).
- 🟡 Q181: `rice_paper` official với nguồn FNDDS.
- 🟡 `wt-docs-m13-3` nằm trên nhánh `docs/m13-3-session-handoff` đã merge; có thể dọn (Q144).
- Cũ: sao lưu fail, issue #60, 30 quán "(Demo)" công khai, credential trong URL `origin` của 5 clone (Q6), Q167 (log Q161), card A hiện số ước tính (Q171).

## 8. Đã làm, chưa làm

**Xong, không làm lại:**
- N0–N3a, Q161, code N4;
- review #19; **Q177 (R1 + R2, `4b95d7a`)**;
- **Q163 (Modal deploy + 2 biến Render)**;
- **D5 phần API** (mục 4.2–4.3);
- quyết định Q162, Q164–Q165, Q169–Q179.

**Chưa làm, theo thứ tự:**
1. **Q180**: người dùng chọn cách kiểm giao diện (đề xuất A: merge #19).
2. Kiểm giao diện theo mục 5 (người dùng bấm; Claude GET-kiểm).
3. D5 = PASS → **D4**: bàn giao nghiệm thu Nutrition (cập nhật file này hoặc phiên 48), kèm kịch bản demo và giới hạn dataset (mục 6).
4. Sau đó mới **audit Smart Food Planning** (chưa code; cần người dùng xác nhận kế hoạch). Phạm vi audit nằm ở prompt phiên 47 mục 5 (nhắc lại ở mục 12).
5. Sau đó: N4b Mobile, Q176, dữ liệu dinh dưỡng (Q148–Q156), sao lưu, issue #60, ẩn quán demo.

## 9. Tạo lại môi trường Modal (khi cần redeploy nutrition; chỉ làm khi được phép)

```
S=<thư mục tạm>
python3 -m venv $S/v && $S/v/bin/pip install -q uv
UV_CACHE_DIR=$S/uv-cache UV_PYTHON_INSTALL_DIR=$S/uv-python $S/v/bin/uv venv -q --python 3.12 $S/m312
UV_CACHE_DIR=$S/uv-cache $S/v/bin/uv pip install -q --python $S/m312/bin/python modal
$S/m312/bin/modal profile current     # thienthiencute
cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-deploy && git log -1 --format=%h   # c0d8124 hoặc commit AI main mới đã duyệt
$S/m312/bin/modal deploy modal_nutrition_app.py
```

- Không cần tạo lại secret, trừ khi đổi key. Đổi key thì phải cập nhật **cả** secret Modal và `NUTRITION_INTERNAL_AI_KEY` trên Render.
- Đọc log: `$S/m312/bin/modal app logs gastrowise-ai-nutrition --since <ISO> --until <ISO> --timestamps` (không truyền `--until` thì lệnh chạy liên tục).
- Rollback: `modal app stop gastrowise-ai-nutrition` và/hoặc xoá 2 biến trên Render rồi deploy lại (nutrition về 503; A không bị ảnh hưởng).

## 10. Tuyệt đối không

- Không merge PR nào (người dùng merge). Không deploy Vercel Production, không redeploy Render. Không deploy hay sửa app hoặc secret Modal `gastrowise-ai` (A).
- Không đặt hay sửa biến môi trường (người dùng làm). Không đụng Atlas hay dữ liệu production.
- **Không gọi POST portion vào production**; chỉ dùng GET (người dùng tự bấm trên UI là được).
- Nghiệp vụ A: không đổi `/predict-food`, `best.pt`, `main.py`, `modal_app.py`, `search-by-image`, luồng ảnh hay card A.
- Dữ liệu: không tự tạo kcal hay macro, không đổi `null` thành `0`, không quy đổi FNDDS theo khẩu phần, không bỏ nhãn "(không đầy đủ)", không dùng `SYNTHETIC_*` ngoài test.
- Bảo mật: không in key hay secret, không in URL remote có credential, không in mật khẩu demo; không `cat` file `~/.config/gastrowise/*.env`.
- Git: add từng file; không `git stash` trần; không force push; không xoá commit chỉ có ở local (`75760b9`, `f8400e2`); không tạo nhánh trùng.
- **Không code Smart Food Planning** khi D5 chưa PASS và kế hoạch Planning chưa được duyệt.

## 11. Câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q180** (mới) | Cách kiểm giao diện và portion, vì Preview bị SSO và CORS chặn: A merge #19 rồi kiểm trên Production; B thêm tạm origin Preview vào CORS; C chạy FE local kèm proxy, người dùng bấm | **A** (điều kiện Q175 đã đạt) |
| **Q181** (mới) | `rice_paper` là `official=true` với nguồn FNDDS ở cấp nguyên liệu: có đúng ý định của N1 không? | Xác nhận; nếu không đúng thì mở task AI dữ liệu riêng (không chặn N4) |
| Q167 | Thiếu 2 dòng log Q161 trên Render | |
| Q6 | Credential trong URL `origin` của 5 clone | `git remote set-url` + credential helper, thu hồi token cũ |
| Còn mở | Q143, Q144 (dọn worktree, gồm `wt-docs-m13-3`, `wt-ai-nutrition-deploy` sau nghiệm thu), Q145, Q147–Q151, Q152b, Q154b, Q158, Q159, Q166, Q168; Q125–Q135 | |

## 12. Khôi phục phiên 48

### 12.1 Lệnh kiểm (chỉ đọc)

```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
gh pr view 19 -R maanxx/KLTN-123-GastroWise-FE --json state,headRefOid,mergedAt,mergeStateStatus,reviews
gh pr list -R thienthiencute/KLTN-123-GastroWise-Docs --state all --limit 3
C=https://gastrowise-core.onrender.com
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" --max-time 90 $C/health
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" --max-time 90 $C/api/v1/nutrition/dishes   # 200; 503 nhanh = proxy tắt
curl -s -o /dev/null -w "%{http_code}\n" --max-time 60 https://thienthiencute--gastrowise-ai-nutrition-fastapi-app.us-east.modal.run/
curl -s -o /dev/null -D - -H "Origin: https://kltn-123-gastro-wise-fe.vercel.app" $C/api/v1/nutrition/dishes | grep -i access-control-allow-origin
```

Mong đợi:
- mains như mục 2 (FE `main` đổi nếu người dùng đã merge #19);
- #19 head `4b95d7a`;
- nutrition 200, Modal `/` 200, CORS Production có header `Access-Control-Allow-Origin`.

**Nếu #19 đã merge:**
- kiểm Vercel Production bằng `gh api repos/maanxx/KLTN-123-GastroWise-FE/deployments?environment=Production`, đúng SHA mới;
- GET `https://kltn-123-gastro-wise-fe.vercel.app/ai-nutri` trả 200;
- rồi chờ người dùng báo kết quả mục 5.

### 12.2 Prompt khôi phục phiên 48

> **GASTROWISE — SESSION 48: RECOVER FROM SESSION 47**
>
> **Đọc trước:**
> - `docs/development/handoffs/HANDOFF_SESSION_47.md`: Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff` (PR bàn giao phiên 47; nếu đã merge thì đọc trên `main`), worktree `/Users/thin/Developer/Gastrowise/wt-docs-s47`;
> - `HANDOFF_SESSION.md`, mục 0, 17 và 18;
> - `docs/session-logs/2026-12-13-SESSION-47.md`.
>
> **Kiểm thực tế** theo mục 12.1, chỉ dùng GET, không tin SHA trong bàn giao:
> - 6 repo: lúc bàn giao BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `78bd74b`;
> - FE PR #19 `feat/ai-nutrition-n4-ui` head `4b95d7a`: đã merge chưa, có review mới không, CI;
> - Docs PR của phiên 47;
> - Render Core `/health` và `/api/v1/nutrition/dishes` (phiên 47: 200);
> - Modal `GET /` của `gastrowise-ai-nutrition`.
>
> **Đã xong, không làm lại:**
> - Q177 (R1 + R2, `4b95d7a`);
> - Q163 (Modal nutrition đã deploy; 2 biến Render đã đặt và đã sửa URL);
> - D5 phần API: Core → Modal PASS cho mọi route GET, có bằng chứng log Modal; phân biệt số chính thức và FNDDS PASS;
> - quyết định Q162, Q164–Q165, Q169–Q179.
>
> **Trạng thái:** D5 = **PARTIAL**. Giao diện và portion bị chặn: Preview có Vercel SSO, CORS của Core không cho phép origin Preview, và không được POST portion vào production. D4 (bàn giao nghiệm thu) **chưa làm**.
>
> **Quyết định của tôi:**
> - Q180 (cách kiểm giao diện: A merge #19 rồi kiểm Production / B CORS tạm / C FE local kèm proxy): <...>.
> - Q181 (`rice_paper` official nguồn FNDDS): <...>.
> - Kết quả tôi tự bấm theo kịch bản mục 5: <chưa / đạt / lỗi ở bước ...>.
>
> **Việc:**
> 1. Hoàn tất D5 theo mục 5 và mục 8: GET-kiểm sau khi tôi thao tác; báo PASS, FAIL, PARTIAL hoặc BLOCKED từng phần.
> 2. D5 PASS → D4: bàn giao nghiệm thu Nutrition, kèm kịch bản demo và giới hạn dataset (mục 6).
> 3. Chỉ sau đó mới audit Smart Food Planning, **không code**. Đọc Planning BE, Core, AI, FE, Mobile và tài liệu; báo cáo tính năng đã có và còn thiếu, API, FE, AI (nếu thật sự cần), thay đổi DB, cách tận dụng kiến trúc hiện có, rủi ro, kế hoạch PR theo repo, tiêu chí nghiệm thu, phương án deploy miễn phí. Không biến Planning thành tư vấn y khoa.
>
> **Báo cáo trước khi thay đổi.**
>
> **Không:** merge PR; deploy Vercel, Render hay Modal; đổi biến môi trường; POST portion vào production; đụng Atlas hay dữ liệu production; ảnh hưởng nghiệp vụ A hoặc app/secret `gastrowise-ai`; force push; xoá commit chỉ có ở local; tạo nhánh trùng; in secret, key, URL remote hay mật khẩu demo.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_48.md` và log, push Docs (không force), xác nhận local khớp GitHub.
