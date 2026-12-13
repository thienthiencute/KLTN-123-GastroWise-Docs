# GastroWise — Bàn giao phiên 45 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13 khoảng 22:10 giờ Việt Nam (≈ 15:10 UTC), cuối phiên 45. Trạng thái GitHub/Render kiểm lại lúc 15:02 UTC; GitHub kiểm lại lần nữa lúc 15:14 UTC (không đổi).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_45.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_45.md`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 46. File này tự đủ.
  - Lịch sử phiên 5–45: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
  - Phiên trước (kế hoạch N4, contract chi tiết ở mục 6.1): [`HANDOFF_SESSION_44.md`](HANDOFF_SESSION_44.md).
  - Nhật ký phiên 45: [`docs/session-logs/2026-12-13-SESSION-45-N4-UI.md`](../../session-logs/2026-12-13-SESSION-45-N4-UI.md).
- **Quy tắc:** GitHub luôn thắng file này; kiểm lại bằng `gh` trước khi làm. ChatGPT không truy cập được máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.

## 0. Tóm tắt

**Phiên 45 = code N4 (User FE `/ai-nutri`, nghiệp vụ B) theo kế hoạch phiên 44 đã duyệt. [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19) mở, CI xanh, `CLEAN`, chưa có review. Không merge, không deploy.**

- **Người dùng duyệt kế hoạch N4 và quyết định Q170–Q174** (mục 5).
- **FE:**
  - nhánh `feat/ai-nutrition-n4-ui`, 1 commit **`28052e0`** (38 file, +5204/−3);
  - tạo từ `main` `6459537`; worktree `/Users/thin/Developer/Gastrowise/wt-fe-ai-nutrition-n4` (sạch);
  - đã push qua URL sạch và đã kiểm bằng `git ls-remote`.
- **Kiểm thử có bằng chứng (chi tiết mục 7):**
  - `npm test` **173/173** (`main` 68);
  - `type-check` 0 lỗi;
  - `lint` 0 error (447 warning, `main` 431);
  - `build` OK;
  - CI Node 20 (push + PR) success;
  - **E2E local trên trình duyệt 88/88 × 2 lần, 0 lỗi console**, gồm cả luồng ảnh A chạy với YOLO `best.pt` thật.
- **`main` của 6 repo không đổi so với phiên 44.**
- **Render (chỉ GET, 15:02 UTC):** Core `/api/v1/nutrition/dishes` → **503** "Dịch vụ dinh dưỡng tạm thời không khả dụng" (vẫn chưa đặt `NUTRITION_AI_SERVICE_URL`/`NUTRITION_INTERNAL_AI_KEY`); `/health` → 200.
- **Vercel:**
  - tự tạo **Preview** cho `28052e0` (bot Vercel, tích hợp sẵn); Production vẫn là `6459537`;
  - **merge #19 vào `main` sẽ làm Vercel tự deploy Production** (Q175).
- **Phân loại phiên 45: PASS WITH CONDITIONS.** Điều kiện:
  1. người dùng review/merge #19;
  2. chức năng chỉ chạy thật trên production sau Q163;
  3. chưa kiểm trên production.
- **Deploy production vẫn NOT READY.** Lý do:
  - sao lưu MongoDB fail (lần chạy theo lịch 2026-12-13 07:51 UTC vẫn fail);
  - issue #60 mở;
  - quán demo công khai.

## 1. Dự án và lộ trình

GastroWise (khoá luận nhóm 123). Hai nghiệp vụ AI độc lập:
- **A. Image-based Food Recommendation:**
  - luồng: AI `/predict-food` → Core `/restaurants/search-by-image` → FE `/ai-nutri` (phần upload ảnh);
  - **giữ nguyên** (Q171); phiên 45 không sửa dòng nào của luồng này.
- **B. AI Nutrition (tra cứu theo món, chỉ số liệu chính thức):**
  - AI: app riêng `nutrition_main.py` (Modal `gastrowise-ai-nutrition`, **chưa deploy**);
  - Core: `/api/v1/nutrition/*` (N3a, đã chạy trên Render, **trả 503 vì thiếu biến**);
  - FE: section "Tra cứu dinh dưỡng món ăn" dưới phần ảnh trên `/ai-nutri` (**N4, PR #19, chưa merge**).

Lộ trình (kế hoạch AI Nutrition N0–N7, `AI-NUTRITION-ANALYSIS-PLAN-2026-12-12.md`):
- **Đã xong:** N0 ✅ → N1 ✅ → N2a ✅ → N2b ✅ → N3a ✅ → Q161 ✅ → **N4: code xong, PR #19 chờ review**.
- **Tiếp theo:**
  - Q163 (deploy Modal nutrition + 2 biến Render), rồi merge #19 (theo Q175);
  - N4b (Mobile: thay màn hình giả `SAMPLE_DISHES`);
  - task AI + BE trả danh sách nguyên liệu đầy đủ (Q170, Q176).
- **Song song, cần người thật chụp/cân:** N5 (mở rộng dataset), N6 (benchmark thực tế). N7 tuỳ chọn.

## 2. Trạng thái thực tế (kiểm 2026-12-13 15:02 UTC)

| Repo | `main` HEAD | CI `main` | PR mở | Ghi chú |
|---|---|---|---|---|
| BE `maanxx/KLTN-123-GastroWise-BE` | `9b494df` | success | không | issue **#60** OPEN |
| AI `thienthiencute/KLTN-123-GastroWise-AI` | `c0d8124` | success | không | |
| FE `maanxx/KLTN-123-GastroWise-FE` | `6459537` | success | **#19** | #19:<br>• head `28052e0`;<br>• CI run 49077407037 (push) và 49077576673 (PR) đều success;<br>• `CLEAN`, `MERGEABLE`;<br>• 0 review; 1 comment (bot Vercel Preview). |
| Admin-FE `maanxx/KLTN-123-GastroWise-Admin-FE` | `edd6714` | success | không | |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` | success | không | |
| Docs `thienthiencute/KLTN-123-GastroWise-Docs` | `74d7ea5` | không CI | #4, **#5**, #6, #7, #8 | #5 head trước bàn giao phiên 45 = `a08aff8`; commit bàn giao phiên 45 nối sau |

**Ngoài GitHub:**
- **Render (chỉ GET):**
  - Core nutrition **503**, `/health` 200, lúc 06:39 và 15:02 UTC;
  - không đổi gì trên Render.
- **Vercel:** Preview `28052e0` (06:36 UTC, tự động). Production `6459537`.
- **Sao lưu MongoDB:**
  - workflow "Scheduled MongoDB Encrypted Backup", chạy theo lịch 2026-12-13 07:51 UTC: **failure**;
  - cả 2 job (`gastro_core`, `gastro_planning`) fail ở bước "Execute encrypted mongodump & WORM upload";
  - 12-12 và 12-11 cũng fail.
- **6 clone chính** trong `/Users/thin/Developer/Gastrowise/`:
  - **Không có file chưa commit.**
  - Đang ở nhánh/commit cũ, không dùng để làm việc (mọi việc làm trong `wt-*`):

    | Clone | Nhánh @ commit |
    |---|---|
    | BE | `feature/phase-2-3-1-auth-hardening` @ `1ee3d42` |
    | Admin | `feat/phase-2-2-rbac-alignment` @ `4d856a3` |
    | Docs | `docs/m13-product-gap-audit` @ `8258316` |
    | FE | `main` @ `a106c33` (cũ) |
    | Mobile | `main` @ `91e55ee` (cũ) |
    | AI | `main` @ `3f56549` (cũ) |

  - **5 clone (trừ Docs) có credential nhúng trong URL `origin` (Q6).** Không in ra; đề xuất chuyển sang credential helper và thu hồi/đổi token.
- **Worktree:**
  - 40 `wt-*`, sạch (trừ 2 symlink `node_modules` đã biết: `wt-fe-card-redesign`, `wt-fe-honest-detail`).
  - Commit **chỉ có ở local**. Đã biết, không thuộc phiên 45:
    - `wt-be-avatar-normalization` `75760b9` (phiên 18, BLOCKED);
    - `wt-be-e2e-rbac-owner` detached `f8400e2` (merge local #54+#55, phiên 26, cố ý không push).
  - `wt-fe-ai-nutrition-n4` `28052e0` **đã push**. Push qua URL sạch nên ref `origin/*` local không cập nhật; dùng `git ls-remote` để kiểm.
  - `wt-be-q161-trust-proxy` (cây == BE `main`): phiên 45 chạy `nest build core-service` để E2E. `dist/` bị gitignore, cây vẫn sạch.
  - `wt-ai-nutrition-n2b` (cây == AI `main`): chỉ chạy để E2E, không đổi file.

## 3. Diễn biến phiên 45

| Bước | Nội dung | Kết quả |
|---|---|---|
| 1 | Người dùng duyệt kế hoạch N4, trả lời Q170–Q174 | DECIDED (mục 5) |
| 2 | Tạo worktree `wt-fe-ai-nutrition-n4`, nhánh `feat/ai-nutrition-n4-ui` từ FE `main` `6459537` | OK |
| 3 | Lớp dữ liệu:<br>• hằng số;<br>• schema zod;<br>• phân loại lỗi;<br>• axios riêng;<br>• query options;<br>• hooks;<br>• tiện ích hiển thị/URL. | 10 file mới |
| 4 | Giao diện: 14 component, gắn vào `/ai-nutri` (1 import + 1 dòng) | OK |
| 5 | Test: 8 file test + 1 file fixture + `scripts/test-alias.cjs` | 105 test mới |
| 6 | Hội thoại bị nén context giữa phiên; tiếp tục từ tóm tắt, đối chiếu lại bằng file thật | Không mất việc |
| 7 | Chạy test: sửa 1 assertion UI (kiểm `disabled` trên đúng thẻ nút submit) | 173/173 |
| 8 | Lint:<br>• `eslint --fix` (chỉ `import/order`) trên 6 file test mới;<br>• Prettier cho file mới (không format lại file cũ). | 0 error |
| 9 | `build` với env giống CI | OK |
| 10 | **E2E local lần 1** | 88/88 |
| 11 | Xem ảnh chụp, phát hiện 2 lỗi giao diện:<br>• góc bo của bảng cắt mất chữ đầu caption;<br>• badge chất lượng dữ liệu kéo giãn hết chiều ngang trên mobile.<br>Sửa `NutrientTable.tsx` và `NutritionDishDetail.tsx`. | Đã sửa |
| 12 | **E2E local lần 2** trên code cuối | 88/88, ảnh chụp xác nhận đã sửa |
| 13 | Build `main` trong worktree tạm (đã xoá) để so kích thước | `/ai-nutri` 7.74 → 22.9 kB |
| 14 | Commit `28052e0`, push URL sạch, mở PR #19 | CI push + PR success |
| 15 | Kiểm 6 repo, 40 worktree, Render (GET), sao lưu; bàn giao | mục 2 |

## 4. File thay đổi trong phiên 45

**FE, commit `28052e0` (38 file; không xoá file nào; không thêm dependency):**

- **Sửa (4):**
  - `package.json`: script `test` thêm `--require ./scripts/test-alias.cjs` và các thư mục test mới;
  - `tsconfig.test.json`: `"jsx": "react-jsx"` và các thư mục test mới;
  - `src/app/(main)/ai-nutri/page.tsx`: +1 import, +`<NutritionLookupSection />` sau khối quán ăn; luồng ảnh không đổi;
  - `src/lib/constants/index.ts`: +1 export.
- **Mới, lớp dữ liệu (10):**

  | File | Vai trò |
  |---|---|
  | `src/lib/constants/nutrition.ts` | 35 s, 8 s, 5 phút, 1 retry, 1.5 s, 60/30, giới hạn khẩu phần, regex key |
  | `src/lib/validation/schemas/nutrition.schema.ts` | zod + bất biến contract, `buildPortionRequest` |
  | `src/lib/api/nutritionErrors.ts` | `NutritionApiError` kế thừa `AppError`, `classifyNutritionError`, `resolveRetryAfterSeconds` |
  | `src/lib/api/nutrition.api.ts` | axios riêng, `createNutritionApi` |
  | `src/lib/api/nutritionQueries.ts` | query key, `shouldRetryNutritionRequest`, query/mutation options |
  | `src/lib/utils/nutritionDisplay.ts` | định dạng số, nhãn, dịch blocker, `getMentionedIngredients`, `safeExternalUrl` |
  | `src/lib/utils/nutritionUrl.ts` | `?dish=` |
  | `src/hooks/queries/useNutrition.ts` | 4 hook |
  | `src/hooks/useSecondsUntil.ts` | đếm ngược 429 |
  | `src/hooks/useDelayedFlag.ts` | gợi ý sau 8 s |

- **Mới, giao diện (14)** trong `src/components/features/nutrition/` (mỗi file ≤ 223 dòng):
  - `NutritionLookupSection` (container trang);
  - `NutritionDishList`, `NutritionDishPanel` (container chi tiết), `NutritionDishDetail`;
  - `DataQualityBadge`, `NutrientTable`, `OfficialNutritionPanel`;
  - `ReferenceValues` (FNDDS), `TranslatedMessages` (blocker + nguyên văn);
  - `NutritionStatus` (lỗi/đang tải);
  - `PortionForm`, `PortionResultView`, `PortionCalculator` (container);
  - `Ingredients`.
- **Mới, test (10):**
  - `scripts/test-alias.cjs`;
  - `src/lib/api/__tests__/fixtures/nutritionPayloads.ts`:
    - payload thật của AI `main` `c0d8124`;
    - payload `SYNTHETIC_*` do engine AI sinh từ công thức cân giả, **chỉ dùng trong test**;
  - `src/lib/api/__tests__/nutrition-{schema,errors,api,queries}.test.ts`;
  - `src/lib/utils/__tests__/nutritionDisplay.test.ts`;
  - `src/hooks/__tests__/nutrition-hooks.test.tsx`;
  - `src/components/features/nutrition/__tests__/{nutrition-ui,ai-nutri-page}.test.tsx`.

**Docs (commit bàn giao phiên 45 trên `docs/m13-3-session-handoff`):**
- **mới:** `docs/development/handoffs/HANDOFF_SESSION_45.md`, `docs/session-logs/2026-12-13-SESSION-45-N4-UI.md`;
- **sửa:** `docs/development/handoffs/HANDOFF_SESSION.md`.

**Không thuộc repo nào:**
- Bộ E2E nằm trong scratchpad tạm của phiên, có thể mất:
  - `stack.sh`: dựng stack;
  - `drive.mjs`: CDP 14 kịch bản;
  - ảnh chụp.
- Key E2E sinh ngẫu nhiên mỗi lần, file 0600, đã xoá khi dừng stack; container `gw-n4-e2e-mongo` đã xoá.

**Không đụng:**
- BE, AI, Admin, Mobile: không sửa code;
- Render, Modal, Vercel, Atlas: không thay đổi;
- container `gastrowise-*`: không đụng.

## 5. Quyết định

| Câu | Quyết định |
|---|---|
| **Q170** | **DECIDED (phiên 45): YES.**<br>• Hiện nguyên liệu với nhãn bắt buộc "Nguyên liệu được nhắc tới (không đầy đủ)".<br>• Không tự suy diễn hay bổ sung nguyên liệu.<br>• Lập task AI + BE riêng để trả danh sách đầy đủ sau (Q176). |
| **Q171** | **DECIDED: YES.** Giữ nguyên card dinh dưỡng của `search-by-image` (nghiệp vụ A). |
| **Q172** | **DECIDED:** section mới bên dưới phần nhận diện ảnh, không dùng tab. |
| **Q173** | **DECIDED: YES.** Timeout 35 s **chỉ cho client Nutrition**; không đổi timeout chung. |
| **Q174** | **DECIDED: YES.** Dịch blocker sang tiếng Việt, kèm mục mở rộng xem nguyên văn tiếng Anh. |
| Q169a/b | Giữ: N4 ngay; nút FNDDS tách rõ, luôn hiện `reference_notice`. |
| Q162 / Q164 / Q165 | Giữ:<br>• Q162: 60/30;<br>• Q164: không tạo số, không `null` → `0`;<br>• Q165: FE không biết key nào. |

## 6. N4 đã làm (theo code `28052e0`)

### 6.1 Luồng

`page.tsx` → `NutritionLookupSection` → hook `useNutrition*` → `nutritionQueries` (options) → `nutrition.api` (axios riêng) → Core `/api/v1/nutrition/*`.

Mọi response đi qua schema zod trước khi tới UI. Lỗi đi qua `classifyNutritionError`, nên UI chỉ thấy câu tiếng Việt của FE, không bao giờ thấy message server.

### 6.2 Quy tắc dữ liệu

| Trường hợp | UI |
|---|---|
| Món chính thức (`recipe_derived`) | Hiện:<br>• bảng trên 100 g và trên 1 phần;<br>• tổng gram công thức;<br>• bảng đóng góp nguyên liệu;<br>• giả định. |
| Món không chính thức (cả 5 món hiện nay) | "Chưa có dữ liệu dinh dưỡng chính thức" + lý do; **không có bảng, không có số** |
| Giá trị `null` | "Chưa có" (không bao giờ `0`; `0` thật hiện "0 kcal") |
| FNDDS | Chỉ sau khi bấm "Xem giá trị tham chiếu FNDDS":<br>• gọi riêng `?include_reference_values=true`;<br>• panel riêng, badge "THAM CHIẾU — KHÔNG PHẢI DỮ LIỆU CHÍNH THỨC";<br>• `reference_notice` nguyên văn;<br>• nguồn, FDC, FNDDS, license, mức khớp;<br>• bảng "Trên 100 g của bản ghi tham chiếu (không phải của món)";<br>• `portions` chỉ là khối lượng.<br>Không nhân theo khẩu phần. |
| Khẩu phần của món không chính thức | "Chưa có số chính thức cho khẩu phần này" + lý do (dịch + nguyên văn) |
| Response sai contract | "Dữ liệu không hợp lệ"; không render gì từ response đó |
| Nguyên liệu (Q170) | Món chính thức: từ `contributions` ("Nguyên liệu trong công thức").<br>Món bị chặn:<br>• chỉ id được nhắc trong `references`/`match_notes`/blocker;<br>• tiêu đề "Nguyên liệu được nhắc tới (không đầy đủ)" + câu "GastroWise không tự bổ sung nguyên liệu";<br>• chi tiết tải khi bấm, có số chỉ khi nguyên liệu đó `official`. |

Bất biến zod (vi phạm → `invalid_response`):
- `official` ⇔ `data_quality = recipe_derived`;
- không chính thức ⇒ `per_100g`, `per_serving`, `recipe_grams`, `serving_grams` = `null` và `contributions` rỗng;
- chính thức ⇒ có số và không có blocker;
- `reference_values_included` ⇒ có `reference_notice`; ngược lại không có `per_100g`/`portions` tham chiếu;
- portion: `nutrients` chỉ có khi chính thức;
- `dish_key`/`unit`/`size`/`amount` khớp request;
- nguyên liệu không chính thức ⇒ mọi `per_100g` = `null`.

### 6.3 Mạng, retry, lỗi

- **axios riêng:**
  - không interceptor, không `Authorization`, `withCredentials: false`, timeout 35 s;
  - 401 **không** chuyển `/login` (client chung vẫn chuyển, nhưng không dùng ở đây).
- **Retry tự động:**
  - tối đa 1 lần, sau 1.5 s, chỉ cho mạng/timeout/502–504/5xx;
  - không bao giờ cho 4xx/429;
  - POST khẩu phần `retry: 0`.
- **Cache:**
  - `staleTime` 5 phút, không refetch khi focus;
  - query tham chiếu chỉ chạy sau khi bấm; nguyên liệu tải khi bấm.
- **429:**
  - đếm ngược theo `retryAfterSeconds`, rồi header `Retry-After`, mặc định 60 s;
  - khoá nút gửi khẩu phần.
- **Nút "Thử lại" thủ công** có ở mọi lỗi trừ: 404 món/nguyên liệu (có nút "Về danh sách món"), 403, 400/413/422.

| Response | Tiêu đề | Retry tự động |
|---|---|---|
| 404 kèm message Core "Không tìm thấy món ăn/nguyên liệu ..." | "Không tìm thấy món ăn" / "Không tìm thấy nguyên liệu" | không |
| 404 khác (Core cũ, thiếu route) | "Tính năng tra cứu dinh dưỡng chưa khả dụng" | không |
| 401 / 403 | "Phiên đăng nhập không hợp lệ" / "Không có quyền truy cập" | không |
| 429 | "Bạn đang tra cứu quá nhanh" + đếm ngược | không |
| 502/503/504 | "Dịch vụ dinh dưỡng tạm thời không khả dụng" | 1 |
| 5xx khác | "Máy chủ gặp lỗi" | 1 |
| Timeout 35 s | "Máy chủ phản hồi quá lâu"; sau 8 s đang tải có gợi ý "máy chủ có thể đang khởi động lại" | 1 |
| Không có response | "Không kết nối được tới máy chủ" | 1 |
| 400/413/422 | "Yêu cầu không hợp lệ" / "Khẩu phần không hợp lệ" | không |

**Khác:**
- deep link `?dish=<key>` (kiểm `^[a-z0-9_]{1,64}$`; key sai thì bỏ qua, không gọi API; đổi URL bằng `history.replaceState`);
- nút "Về danh sách món" trên mobile;
- icon lucide, không emoji, chú thích tiếng Việt.

### 6.4 Khác với kế hoạch phiên 44 (mục 6.3–6.6)

- **Cấu trúc file:**
  - Kế hoạch: một module thuần `nutrition.ts`.
  - Thực tế: tách theo quy ước repo (`.agents/AGENTS.md`):
    - schema zod nằm trong `lib/validation/schemas`;
    - lỗi kế thừa `AppError`;
    - hằng số nằm trong `lib/constants`.
  - Test hiểu alias `@/` nhờ `scripts/test-alias.cjs`.
- **Commit:** 1 commit thay vì 2.
- **E2E:**
  - Kế hoạch: FE dev.
  - Thực tế:
    - FE build production (`next start`);
    - thêm luồng A với YOLO thật;
    - 429 thật trên Core local;
    - 503 thật (tắt app AI nutrition).
  - **Chưa làm bước "GET thử FE local → Core Render"**; chỉ GET thẳng Render bằng `curl`.
- **Thêm so với kế hoạch:**
  - gợi ý sau 8 s;
  - deep link;
  - nút quay lại trên mobile;
  - payload `SYNTHETIC_*` để test nhánh "chính thức".

## 7. Kiểm thử và bằng chứng

**Local (macOS, Node 26.14.0, worktree `wt-fe-ai-nutrition-n4`):**

| Lệnh | Kết quả | `main` `6459537` |
|---|---|---|
| `npm test` | **173 pass / 0 fail** (45 suite); 105 test mới | 68 |
| `npm run type-check` | exit 0 | exit 0 |
| `npm run lint` | exit 0:<br>• **0 error**, 447 warning;<br>• 16 warning mới, đều là `no-unused-vars` trên tên tham số trong kiểu hàm TypeScript (false positive; `main` có sẵn 55 warning cùng loại). | 0 error, 431 warning |
| `npm run build` (env như CI) | OK, `/ai-nutri` vẫn static, 22.9 kB, first load 245 kB | 7.74 kB, 216 kB; shared 87.8 kB không đổi |
| `npx prettier --check` (file mới) | sạch | nhiều file cũ chưa theo Prettier (không sửa) |
| `npx secretlint` (38 file commit) | 0 phát hiện | |

**CI GitHub (Node 20.20.2):**
- run 49077407037 (push) success: lint, type-check, test (TAP: `# tests 173`, `# pass 173`, `# fail 0`), build;
- run 49077576673 (pull_request) success;
- Vercel status + Preview comments success.

**E2E local trên trình duyệt: 88/88, 0 lỗi console, chạy 2 lần (lần 2 trên code cuối).**
- **Stack (tất cả 127.0.0.1, key ngẫu nhiên không in):**

  | Thành phần | Nguồn | Cổng |
  |---|---|---|
  | Mongo `mongo:7.0` riêng (`gw-n4-e2e-mongo`, seed 3 quán) | | :27124 |
  | App AI nutrition | cây AI `main` | :5092 |
  | App AI nghiệp vụ A | `main.py`, YOLO `best.pt` thật | :5093 |
  | Core | cây BE `main`, `dist` build lại | :3972 |
  | FE | nhánh N4, `next start` | :3002 |
  | Trình duyệt | chrome-headless-shell 158 qua CDP | |

- **Kịch bản (kết quả):**

  | # | Kịch bản | Kết quả |
  |---|---|---|
  | S1 | Danh sách | 5 món; 2 badge "Chỉ có tham chiếu", 3 "Chưa có dữ liệu", 0 chính thức; 1 GET; không header `Authorization`/`Cookie`; luồng A còn nguyên và nằm trên section |
  | S2 | Chi tiết `pho_bo` | không bảng, không "kcal"; blocker đã dịch; nguyên văn có trong `<details>`; nhãn Q170; `?dish=pho_bo` |
  | S3 | FNDDS | request riêng `include_reference_values=true`; `reference_notice` khớp nguyên văn với Core; caption bản ghi; mọi bảng nằm trong panel tham chiếu; ẩn/hiện lại dùng cache (vẫn 1 request) |
  | S4 | Khẩu phần | 0 g bị chặn phía client (không POST); `{"unit":"grams","amount":350}` → 200, không số; `{"unit":"size","size":"M"}` → 200 |
  | S5 | Nguyên liệu | `banh_pho_cooked` (official) có bảng số; `beef_broth` (không official) "Chưa có số liệu chính thức cho nguyên liệu này." |
  | S6 | Mobile 390 px, deep link `bot_chien` | mở đúng món; nút "Về danh sách món" hiện |
  | S7 | `com_tam` | 404 → "Không tìm thấy món ăn", 1 request, quay lại danh sách xoá `?dish` |
  | S8 | `?dish=PHO-BO` | không gọi API |
  | S9 | 401 (giả lập bằng CDP) | thông báo, vẫn ở `/ai-nutri`, không retry; có token trong `localStorage` thì request nutrition vẫn không có `Authorization` |
  | S10 | Response bị sửa (số trên món không chính thức) | "Dữ liệu không hợp lệ", số 999 không hiện, không retry |
  | S11 | **503 thật** (tắt app AI nutrition) | 2 request cách 1.5 s → thông báo + "Thử lại"; bật lại AI, bấm "Thử lại" → có danh sách |
  | S12 | Timeout (giữ request bằng CDP) | gợi ý sau 8 s; 2 lần thử cách 35 s; thông báo ở giây 72 |
  | S13 | **429 thật trên Core local** (lần POST thứ 31) | đếm ngược "Có thể gửi lại sau 59 giây", nút khoá, không retry |
  | S14 | **Luồng ảnh A** | ảnh phở → `POST /restaurants/search-by-image` 200/201 → YOLO thật nhận "Phở" (độ tin cậy ≈ 0.52) → card A + 2 quán; section nutrition không bị ảnh hưởng, A không gọi endpoint nutrition |

**Lỗi cũ trên `main` (không do N4):**
- 431 warning lint;
- warning `<img>` trong `ai-nutri/page.tsx`;
- nhiều file chưa theo Prettier;
- trên mobile, nút giỏ hàng và nút AI nổi che nội dung (UI chung).

**Lỗi mới:** không còn lỗi đã biết. 2 lỗi giao diện phát hiện trong E2E đã sửa trước khi commit.

**Chưa kiểm thử / chưa xác minh:**
- production: Render nutrition 503 (Q163), Modal nutrition chưa deploy;
- chưa mở bản Vercel Preview;
- món `recipe_derived` thật: chưa có món nào; nhánh "chính thức" chỉ kiểm bằng payload `SYNTHETIC_*` trong unit test;
- 401 từ Core thật: route nutrition là guest; 401 chỉ giả lập;
- dark mode, Safari/Firefox, trình đọc màn hình;
- Node 20 ở local (CI đã chạy Node 20).

## 8. Lỗi tồn tại và rủi ro

- **Merge #19 = Vercel tự deploy Production.** Nếu merge trước Q163, `/ai-nutri` trên production sẽ hiện section ở trạng thái 503 "Dịch vụ dinh dưỡng tạm thời không khả dụng" (trung thực, có nút thử lại, luồng A không ảnh hưởng). **Q175.**
- **Q163 chưa làm:** Modal nutrition chưa deploy; Render chưa có `NUTRITION_AI_SERVICE_URL`/`NUTRITION_INTERNAL_AI_KEY`.
- **Q161** chạy trên Render nhưng chưa xác minh log (Q167).
- **Dữ liệu:**
  - không món nào chính thức (Q151/Q156), nên N4 chỉ hiện "chưa có dữ liệu chính thức" và FNDDS tham chiếu cho 2 món;
  - nguyên liệu hiện **id** (ví dụ `beef_broth`) cho tới khi mở chi tiết, vì payload món không có tên (Q176).
- **`/ai-nutri` nặng thêm ≈ 29 kB first load** (zod + component). Có thể lazy-load section sau nếu cần.
- **Card dinh dưỡng của nghiệp vụ A** vẫn hiện số ước tính ("GIÁ TRỊ DINH DƯỠNG ƯỚC TÍNH"). Giữ theo Q171.
- **Vận hành:**
  - sao lưu MongoDB fail (cả lần 07:51 UTC hôm nay);
  - issue BE #60 mở;
  - 30 quán "(Demo)" công khai.
- **Bảo mật cục bộ:** credential nhúng trong URL `origin` của 5 clone (Q6). Đề xuất `git remote set-url origin https://github.com/<owner>/<repo>.git` + credential helper, rồi thu hồi/đổi token cũ.
- **Bộ E2E chỉ có trong scratchpad tạm.** Nếu mất, dựng lại theo mục 7, cùng cách với kit N3a `wt-be-nutrition-n3a/.temp/n3a-e2e/run-e2e.sh`.

## 9. Đã làm, chưa làm

**Đã hoàn thành (không làm lại):**
- F1 (#62);
- N0, N1, N2a, N2b (AI #8–#11);
- N3a (BE #63);
- Q161 (BE #64);
- quyết định Q162/Q164/Q165/Q169/**Q170–Q174**;
- **code N4 + test + E2E local + PR #19** (phiên 45).

**Chưa làm:**
- **người dùng review/merge FE #19**;
- Q163 (deploy Modal nutrition + 2 biến Render) và xác minh Render 200;
- Q167 (log Q161);
- N4b Mobile;
- task AI + BE danh sách nguyên liệu đầy đủ (Q170, Q176);
- dữ liệu dinh dưỡng (Q148–Q156, Q159), N5/N6;
- hardening A (Q143/Q158), IPv6 (Q166);
- dọn worktree/nhánh (Q144);
- sao lưu, issue #60, ẩn quán demo;
- tuỳ chọn: lazy-load section.

## 10. Tuyệt đối không

- **Nghiệp vụ A:** không đổi:
  - `/predict-food`, `best.pt`, `main.py`, `modal_app.py`;
  - `restaurants.service.ts`, `search-by-image`;
  - **luồng ảnh và card dinh dưỡng A trong `ai-nutri/page.tsx`** (Q171).
- **Client Nutrition:**
  - không dùng `axiosClient`/`axios.ts` (interceptor 401 → `/login`);
  - không thêm `Authorization`;
  - không đổi timeout chung (Q173).
- **Dữ liệu:**
  - không tự tính kcal/macros;
  - không đổi `null` thành `0`;
  - không nhân số FNDDS theo khẩu phần;
  - không đưa số tham chiếu vào panel chính thức;
  - không bỏ nhãn "(không đầy đủ)";
  - không tự bổ sung nguyên liệu;
  - không ẩn blocker;
  - không dùng payload `SYNTHETIC_*` ngoài test.
- **Quy trình:**
  - không merge PR, không deploy (Modal/Render/Vercel/EAS);
  - không đặt biến môi trường, không đụng production DB/Atlas;
  - không thử rate limit trên production; chỉ GET khi probe Render.
- **Bảo mật:** không in secret, URL remote có credential, mật khẩu demo, IP thật.
- **Git:**
  - add từng file;
  - không `git stash` trần;
  - không commit `node_modules`, `.temp`, `.next`;
  - không force push;
  - không thêm dependency FE khi chưa duyệt;
  - không đụng container `gastrowise-*`.
- **Không làm lại task đã xong** chỉ vì prompt cũ được dán lại.

## 11. Câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q175 (mới)** | Merge FE #19 trước hay sau Q163? Merge vào `main` thì Vercel tự deploy Production; trước Q163, section trên production sẽ ở trạng thái 503 (trung thực, không ảnh hưởng luồng A). | Merge sau khi Q163 xong và GET Render nutrition = 200. Nếu cần demo sớm, merge trước cũng an toàn. |
| **Q176 (mới, từ Q170)** | Task AI + BE trả danh sách nguyên liệu đầy đủ:<br>• làm khi nào (trước hay sau N4b Mobile)?<br>• có trả kèm `name_vi`/`name_en` cho mọi nguyên liệu không? (hiện FE chỉ có id cho tới khi mở chi tiết) | Sau Q163, trước N4b:<br>• AI thêm `ingredients[]` (id, tên, không gram) vào chi tiết món;<br>• BE pass-through;<br>• FE bỏ nhãn "không đầy đủ" khi danh sách đủ. |
| Q163 | Deploy Modal nutrition + đặt 2 biến Render (người dùng làm) | |
| Q167 | Thiếu 2 dòng log Q161 trên Render; Render có auto-deploy không? | |
| Còn mở | Q143, Q144, Q145, Q147–Q151, Q152b, Q154b, Q158, Q159, Q166, Q168; Q125–Q135; Q6 | |

## 12. Cách khôi phục và task tiếp theo

### 12.1 Kiểm trước khi làm (GitHub thắng file này)

```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r: $(gh pr list -R maanxx/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
for r in AI Docs; do echo "$r: $(gh pr list -R thienthiencute/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
gh pr view 19 -R maanxx/KLTN-123-GastroWise-FE --json state,headRefOid,mergeStateStatus,reviews,mergedAt
gh pr view 19 -R maanxx/KLTN-123-GastroWise-FE --comments
git -C wt-fe-ai-nutrition-n4 status --short; git -C wt-fe-ai-nutrition-n4 log --oneline -2
gh issue view 60 -R maanxx/KLTN-123-GastroWise-BE --json state
gh run list -R maanxx/KLTN-123-GastroWise-BE --limit 60 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]'
curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes   # 503 = thiếu biến; 200 = Q163 xong
```

Mong đợi lúc bàn giao:
- BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`;
- PR mở: FE #19, Docs #4–#8;
- #19 head `28052e0`; worktree N4 sạch;
- Render nutrition 503.

### 12.2 Task tiếp theo (theo thứ tự)

1. **Nếu người dùng đã review #19 và yêu cầu sửa:**
   - sửa trong worktree `wt-fe-ai-nutrition-n4` (nhánh `feat/ai-nutrition-n4-ui`);
   - chạy lại `npm run lint`, `npm run type-check`, `npm test`, `npm run build`;
   - nếu đổi luồng UI: chạy lại E2E (mục 7);
   - commit `[fix]: thien ...`, push qua `https://github.com/maanxx/KLTN-123-GastroWise-FE.git`, không force push, không merge.
2. **Nếu #19 đã merge:**
   - kiểm Vercel Production (bot `vercel[bot]` trong deployments của repo FE);
   - GET `/ai-nutri` production;
   - cập nhật Docs.
3. **Q163 (người dùng):**
   - deploy `modal_nutrition_app.py` (secret riêng có `INTERNAL_AI_KEY` của app nutrition);
   - đặt `NUTRITION_AI_SERVICE_URL` + `NUTRITION_INTERNAL_AI_KEY` trên Render Core;
   - Claude chỉ được GET kiểm 200.
4. **Sau đó, theo quyết định người dùng:**
   - N4b Mobile: thay `SAMPLE_DISHES`, dùng cùng contract và quy tắc;
   - hoặc task AI + BE danh sách nguyên liệu (Q176). Mỗi việc: lập kế hoạch, chờ duyệt rồi mới code.

**Prompt khôi phục phiên 46** (dán cho Claude Code hoặc ChatGPT):
> GASTROWISE — SESSION RECOVERY (sau phiên 45).
>
> **Đọc:** `docs/development/handoffs/HANDOFF_SESSION_45.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`).
>
> **Kiểm GitHub thực tế** (theo mục 12.1):
> - 6 repo; lúc bàn giao: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`;
> - FE PR #19 (N4, nhánh `feat/ai-nutrition-n4-ui`, head `28052e0`): còn mở hay đã merge, có review/comment mới không;
> - Render `/api/v1/nutrition/dishes` (503 = thiếu biến, 200 = đủ; chỉ GET).
>
> **Đã xong, không làm lại:**
> - N0–N3a, Q161;
> - **code N4 (PR #19)**;
> - quyết định Q162, Q164, Q165, Q169a/b, Q170–Q174.
>
> **Tiếp theo:** theo mục 12.2.
> - Có review #19: sửa trên nhánh đó.
> - #19 đã merge: kiểm Vercel và đồng bộ Docs.
> - Còn lại: chờ tôi quyết định Q175/Q176 và làm Q163.
>
> Không merge, không deploy, không đổi biến môi trường. Không in secret, URL remote hay mật khẩu demo.
