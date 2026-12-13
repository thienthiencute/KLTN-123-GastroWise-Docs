# GastroWise — Bàn giao phiên 41 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13 giờ Việt Nam (≈ 2026-12-12 UTC), cuối phiên 41.
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_41.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_41.md`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 42. File này tự đủ.
  - Lịch sử phiên 5–41: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md). Bàn giao trước: [`HANDOFF_SESSION_40.md`](HANDOFF_SESSION_40.md).
  - Nhật ký phiên 41: [`docs/session-logs/2026-12-13-SESSION-41-AI-NUTRITION-N3A.md`](../../session-logs/2026-12-13-SESSION-41-AI-NUTRITION-N3A.md).
- **Quy tắc:** GitHub luôn thắng file này; kiểm lại bằng `gh` trước khi làm. ChatGPT không truy cập được máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.
- **Giờ:** máy local theo giờ Việt Nam (UTC+7); mốc GitHub ghi theo UTC.

## 0. Tóm tắt

**AI PR #11 (N2b) đã merge. N3a (BE proxy Nutrition) đã code xong: [BE PR #63](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/63), chờ review.**

- **AI PR #11** được `thienthiencute` merge lúc 2026-12-12 17:29:15 UTC, 39 giây sau khi handoff phiên 40 (`3b079a4`) được push. Vì vậy `HANDOFF_SESSION_40.md` vẫn ghi #11 "chưa merge".
  - AI `main` = **`c0d8124`** (merge commit; cây trùng hệt `f449388`). CI `main` run 49004037883: success.
- **BE PR #63** `feat/ai-nutrition-n3a-proxy`, 1 commit **`76facf0`** `[feat]: thien integrate nutrition proxy api`, cha `2b5757f`. CI: xem mục 3. **Chưa merge, chưa deploy.**
- **N3a:** Core có 4 route `/api/v1/nutrition/*`, guest truy cập được, có rate limit. Core gọi app AI nutrition và **chuyển nguyên** payload N2b.
  - Không có endpoint ảnh. `restaurants.service.ts` và `search-by-image` không đổi.
- **Chưa có số chính thức nào:** cổng Q156 của AI vẫn chặn mọi món. Kết quả hiện tại: `pho_bo` và `goi_cuon` là `reference_proxy`; 3 món còn lại là `no_data`.
- **Render:** chưa đặt biến `NUTRITION_*`. Modal app `gastrowise-ai-nutrition` **chưa deploy**. Nếu deploy BE `main` sau khi merge #63, các route nutrition sẽ trả 503; Core vẫn chạy bình thường.

**Việc tiếp theo** (mọi bước đều phải được duyệt):
- người dùng review/merge BE #63;
- quyết định thứ tự deploy (Q163): Modal app nutrition + secret, rồi biến Render;
- trả lời Q161–Q165;
- sau đó N4 (FE `/ai-nutri`).

**Deploy production:** vẫn **NOT READY**. Lý do: sao lưu fail, issue #60, quán demo hiển thị công khai.

## 1. Dự án và mục tiêu

GastroWise là khoá luận nhóm 123. Chức năng:
- tìm quán;
- gợi ý cá nhân hoá;
- Copilot;
- nhận diện món qua ảnh;
- lộ trình ẩm thực;
- đánh giá cộng đồng;
- cổng quản trị.

Hai nghiệp vụ AI độc lập:
- **A. Image-based Food Recommendation:** AI `POST /predict-food` → Core `/restaurants/search-by-image` → FE. **Giữ nguyên.**
- **B. AI Nutrition:** package `app/nutrition/` + app riêng `nutrition_main.py` (AI); Core module `nutrition` (BE). **Không tạo số kcal hay gram giả.**

**Lộ trình:** N0 ✅ → N1 ✅ → N2a ✅ → N2b ✅ (merge, chưa deploy) → **N3a ⏳ BE #63** → N4 (FE `/ai-nutri`) → Mobile. Endpoint ảnh chưa lên lịch (Q160).

## 2. Kiến trúc repository

| Thành phần | Repo | Công nghệ | Deploy |
|---|---|---|---|
| Core API + Planning API | `maanxx/KLTN-123-GastroWise-BE` | NestJS 11 + Mongoose | Render (free) |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | Vercel |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15 | Vercel |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo | EAS |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, YOLO11m (`best.pt`, 5 lớp) | Modal: `gastrowise-ai` (production) và `gastrowise-ai-nutrition` (**chưa deploy**) |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | không CI |

- `/Users/thin/Developer/Gastrowise/` là thư mục cha, **không phải Git repo**.
  - Clone `KLTN-123-GastroWise-<Repo>` đang ở nhánh cũ, không dùng để code.
  - Mỗi task dùng một worktree `wt-<repo>-<task>`.
- Push qua URL sạch `https://github.com/<owner>/<repo>.git`, vì `origin` của 5 clone có nhúng credential. **Không in URL remote, secret hay mật khẩu demo.**

## 3. Trạng thái thực tế (kiểm cuối phiên 41)

| Repo | `main` HEAD | PR mở | Ghi chú |
|---|---|---|---|
| AI | **`c0d8124`** (merge #11; CI success run 49004037883) | không | #8 N0, #9 N1, #10 N2a, #11 N2b đã merge. **#6** (draft cũ M13.3) bị `thienthiencute` **đóng, không merge**, lúc 2026-12-13 00:05:06 UTC; nhánh `feat/m13-3-ai-verified-data-only` vẫn còn. |
| BE | `2b5757f` (CI success) | **#63 `76facf0` (N3a)** | Issue **#60** mở, 0 comment |
| FE | `6459537` | không | |
| Admin-FE | `edd6714` | không | |
| Mobile | `5019d76` | không | |
| Docs | `74d7ea5` | #4 `8258316`, **#5 (handoff)**, #6 `b3e5ad2`, #7 `2bc13de`, #8 `eb601fc` | không CI, 0 review |

**CI BE #63 (head `76facf0`):** **xanh**, PR `CLEAN`, 0 review, 0 comment.
- 2 job × 2 lần chạy đều pass: push run 49043429108, pull_request run 49043489598.
  - `Build, Typecheck, Lint & Test (NestJS Monorepo)`: Test Suites 68 passed, Tests **830 passed** (giống local).
  - `Python Utility Scripts Syntax Check`.
- Bước ESLint của CI vẫn chỉ là cảnh báo, không chặn (nợ `no-unsafe-*` có sẵn). File mới trong `src/nutrition` sạch.

**Ngoài GitHub** (kiểm 2026-12-13 00:07 UTC):
- **Render (chỉ GET):** avatar `bad-id` → 400; `GET /api/v1/nutrition/dishes` → 404, tức Render chạy BE `main` `2b5757f`, chưa có N3a.
- **Sao lưu MongoDB:** lần chạy cuối 2026-12-12 10:00 UTC, **fail** (chưa có secret).

**Worktree:**
- `wt-be-nutrition-n3a`:
  - nhánh `feat/ai-nutrition-n3a-proxy` (head `76facf0`), sạch, đã push;
  - `node_modules` là symlink tới clone BE (bị ignore);
  - kit E2E ở `.temp/n3a-e2e/` (bị ignore, không commit).
- `wt-ai-nutrition-n2b` (`f449388`): đã merge, giữ để chạy `nutrition_main.py` local.
- `wt-ai-nutrition-n0`, `-n1`, `-n2a`, `-n2b`: nhánh đã merge, chỉ dọn khi được đồng ý (Q144).
- `wt-docs-m13-3`: nhánh Docs #5.
- `wt-fe-card-redesign`, `wt-fe-honest-detail`: chỉ có symlink `node_modules` chưa track (đã biết).

## 4. N3a: BE proxy

### 4.1 Quyết định của người dùng (phiên 41)

| Câu | Quyết định |
|---|---|
| **Q155** | Contract AI N2b là nguồn chuẩn. Giữ nguyên trường và ý nghĩa (`official`, `data_quality`, `blockers`, `reference_notice`). Không tính lại, không đổi `null` thành `0`, không tạo `available`. |
| **Q157** | App nutrition dùng **key riêng**, không dùng chung key production. **Chưa deploy Modal.** Chỉ cấu hình local để E2E; không sửa biến Render/production. Tên biến rõ ràng, nhất quán giữa BE và AI. |
| **Q160** | Tách endpoint ảnh khỏi N3a. N3a chỉ có 4 endpoint text. Không sửa `restaurants.service.ts`, `search-by-image`, nghiệp vụ nhận diện ảnh. |
| **Truy cập** | Guest dùng được, không bắt buộc JWT. **Bắt buộc rate limit** theo cơ chế sẵn có. Kiểm input, giới hạn kích thước request, không cho client ghi đè metadata/provenance. Key BE↔AI chỉ dùng nội bộ. |

### 4.2 File (BE PR #63)

| File | Vai trò |
|---|---|
| `apps/core-service/src/nutrition/nutrition.module.ts` | `HttpModule` + provider cấu hình `NUTRITION_AI_CONFIG` (đọc `process.env`). |
| `nutrition.controller.ts` | 4 route, rate limit, pipe kiểm input. |
| `nutrition.service.ts` | Gọi AI (axios qua `HttpService`), kiểm hình dạng response, ánh xạ lỗi. Trả **chính object** AI gửi. |
| `nutrition-ai.config.ts` | Đọc và kiểm biến môi trường; key phải khác `INTERNAL_AI_KEY`. |
| `nutrition-request.guards.ts` | `NutritionIdPipe`, `ReferenceValuesFlagPipe`, `NutritionBodyLimitGuard` (1024 byte), `NutritionRateLimitGuard` (kế thừa `AuthRateLimitGuard`). |
| `dto/nutrition-portion-request.dto.ts` | DTO khẩu phần, cùng quy tắc với `PortionRequest` của AI. |
| `nutrition-ai.config.spec.ts`, `nutrition.service.spec.ts`, `nutrition.http.spec.ts` | 129 test. |
| `app.module.ts` | Thêm `NutritionModule` (+2 dòng). |
| `.env.example`, `apps/core-service/.env.example` | Biến mới (giá trị mẫu). |
| `docs/AI-NUTRITION-N3A-PROXY.md` | Thiết kế, contract, lỗi, kiểm thử, giới hạn. |

**Không đổi:**
- `git diff main` = 0 dòng trên `apps/core-service/src/{restaurants,auth}`, `main.ts`, `http-body-limit.ts`, `apps/planning-service`, `libs`, `package*.json`, `.github`, `docker-compose.yml`.
- **Không thêm dependency.**

### 4.3 Biến môi trường (BE ↔ AI)

| Core | Giá trị | Phía AI nutrition |
|---|---|---|
| `NUTRITION_AI_SERVICE_URL` | URL gốc app nutrition (local `http://127.0.0.1:5001`). Chỉ `http(s)`; không user/password, query hay fragment. | `nutrition_main.py` / Modal `gastrowise-ai-nutrition` |
| `NUTRITION_INTERNAL_AI_KEY` | Key riêng, gửi trong header `X-Internal-AI-Key`. **Phải khác `INTERNAL_AI_KEY`**, nếu trùng thì proxy tắt. | `INTERNAL_AI_KEY` trong secret riêng `gastrowise-ai-nutrition-secrets` |
| `NUTRITION_AI_TIMEOUT_MS` (tuỳ chọn) | Mặc định 10000; kẹp trong 1000–25000. | |

- Thiếu hoặc sai biến → Core vẫn khởi động; log cảnh báo tên biến (không in giá trị); route nutrition trả **503**.
- **Không bao giờ** dùng `AI_SERVICE_URL` hoặc `INTERNAL_AI_KEY` thay thế.
- Phía AI vẫn đọc `INTERNAL_AI_KEY` trong secret riêng của app nutrition: không sửa repo AI trong N3a. Muốn đổi tên phía AI cho trùng hẳn thì xem Q165.

### 4.4 Endpoint

Prefix `/api/v1`. Không cần JWT. Client không gửi và không nhận key nội bộ.

| Method | Path Core | Gọi AI | Rate limit (mỗi IP, mỗi route) |
|---|---|---|---|
| GET | `/nutrition/dishes` | `/nutrition/dishes` | 60/phút |
| GET | `/nutrition/dishes/:dishKey?include_reference_values=true\|false` | `/nutrition/dishes/{key}` | 60/phút |
| POST | `/nutrition/dishes/:dishKey/portion` | `/nutrition/dishes/{key}/portion` | 30/phút |
| GET | `/nutrition/ingredients/:ingredientId` | `/nutrition/ingredients/{id}` | 60/phút |

**Kiểm input:**
- `dishKey`, `ingredientId`: `^[a-z0-9_]{1,64}$`, sai → 400.
- `include_reference_values`: chỉ nhận `true` hoặc `false` (không có = `false`). Query khác bị bỏ, không chuyển sang AI.
- **Body khẩu phần:**
  - `grams`: 0 < amount ≤ 5000, không `size`;
  - `size`: `S`, `M` hoặc `L`, không `amount`;
  - `count`: số nguyên 1–50, không `size`;
  - `amount` phải là số JSON;
  - **trường lạ → 400** (`official`, `data_quality`, `recipe`, `license`, `verification`, `per_100g`, ...);
  - Core gửi sang AI một object mới chỉ gồm `unit`, `amount`, `size`.
- Body > 1024 byte → 413. JSON hỏng, `NaN`, `Infinity` → 400.

**Ánh xạ lỗi:**

| Tình huống | Core trả |
|---|---|
| AI 404 kèm `"<loại> <id>: not in dataset"` | 404 |
| AI 404 khác (sai URL, route không có) | 503 |
| AI 400/413/415/422 | 400 |
| AI 401/403, 3xx (không theo redirect), 429, 5xx, timeout, mất kết nối | 503 |
| AI 200 nhưng sai hình dạng N2b | 503 |
| Chưa cấu hình | 503 |

- Body 503 chung, không lộ URL, key hay chi tiết upstream.

**Bảo mật:**
- Header `X-Internal-AI-Key`, `Authorization`, `Cookie` của client không bao giờ được chuyển tiếp.
- `maxRedirects: 0`; response AI giới hạn 1 MiB.
- Log chỉ ghi method, path, status, mã lỗi.

## 5. Kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| Baseline `npm run test:microservices` trên `main` `2b5757f` (đo trước khi sửa) | 65 suite / **701** pass |
| `npm run test:microservices` trên nhánh | 68 suite / **830** pass (+129) |
| `npx tsc -p tsconfig.build.json --noEmit` | 0 lỗi (baseline 0) |
| ESLint + Prettier trên `src/nutrition` | sạch. Lỗi có sẵn: `app.module.ts:23` `require-await`, `tsc -p tsconfig.json` 10 lỗi spec cũ. Đều không thuộc N3a. |
| Mutation (17 đột biến, khôi phục và kiểm sha256) | **17/17 bị bắt** |
| E2E local | **125/125 PASS** |

**Mutation:** mỗi đột biến dưới đây làm test fail.
- `null` → `0`; ép `official=true`; thêm nhãn `available`;
- chuyển query lạ; cho trường body lạ; nhận key production;
- theo redirect; coi mọi 404 là "not found"; fallback giả khi chưa cấu hình;
- bỏ giới hạn body; bỏ rate limit; cho `count` lẻ; cờ tham chiếu lỏng;
- bỏ kiểm contract; bỏ timeout; chuyển header client; id cho phép `-`.

**E2E** (kit `wt-be-nutrition-n3a/.temp/n3a-e2e/run-e2e.sh`, log `e2e-result.log`):
- **Môi trường:**
  - Core build từ nhánh (`dist`), cổng 3971;
  - AI `nutrition_main.py` thật từ `wt-ai-nutrition-n2b` (cây = AI `main`), cổng 5091;
  - Mongo container riêng `gw-n3a-e2e-mongo` (`mongo:7.0`, 127.0.0.1:27123), đã xoá cùng volume sau khi chạy;
  - key ngẫu nhiên, file 0600, không in, xoá khi kết thúc.
  - Container `gastrowise-*` (không phải của Claude) không bị đụng.
- **BE == gọi AI trực tiếp** (so JSON):
  - danh sách món;
  - 5 món, có và không có giá trị tham chiếu;
  - 8 khẩu phần (`pho_bo`, `bot_chien` × grams 350 / M / S / count 2);
  - 5 nguyên liệu: `onion_raw` exact, `fish_sauce` close có note, `chili_red_raw` close thiếu note, `cooking_oil` proxy, `perilla_raw` unmapped.
- **Giá trị khớp dataset thật:**
  - `pho_bo`, `goi_cuon` là `reference_proxy`; 3 món còn lại `no_data`; mọi món `official=false`, `per_100g=null`;
  - khẩu phần: `nutrients=null`;
  - `onion_raw` `official=true` có số; nguyên liệu proxy/unmapped/close-thiếu-note: mọi chỉ số `null`.
- **Lỗi:** 404 / 400 / 413; `NaN` → 400; key của client bị bỏ qua.
- **Rate limit:** GET 60×200 rồi 429 kèm `Retry-After`; POST portion 30×200 rồi 429; mỗi route có bucket riêng.
- **Cấu hình sai đều trả 503:** sai key; key trùng `INTERNAL_AI_KEY` (có log cảnh báo); thiếu biến (Core vẫn khởi động, `/health` 200); AI tắt; URL không tới được.
- Không key nào xuất hiện trong response hay log; không có nhãn `"available"`.

**Chạy lại:**
```bash
cd /Users/thin/Developer/Gastrowise/wt-be-nutrition-n3a
npx jest apps/core-service/src/nutrition        # 129
npm run test:microservices                      # 830
npx tsc -p tsconfig.build.json --noEmit
npx nest build core-service && .temp/n3a-e2e/run-e2e.sh   # cần Docker + cổng 27123/3971/5091 trống
```

## 6. Đã làm, chưa làm, giới hạn

**Đã làm (phiên 41):**
- xác nhận AI #11 merge;
- N3a BE proxy, 129 test, mutation, E2E;
- BE PR #63;
- bàn giao này.

**Chưa làm:**
- deploy Modal `gastrowise-ai-nutrition` + secret; đặt `NUTRITION_*` trên Render (Q163);
- endpoint ảnh (Q160);
- N4 FE `/ai-nutri` (Q164), Mobile;
- dữ liệu: Q152b/Q154b, cân công thức (Q148/Q149), Q151/Q156;
- hardening A (Q143/Q158);
- dọn worktree (Q144).

**Giới hạn:**
- Chưa món nào có số chính thức. Route chủ yếu trả `blockers`, và số FNDDS tham khảo khi `include_reference_values=true`.
- **Rate limit:** dùng chung cơ chế in-memory của `AuthRateLimitGuard`, nên giới hạn tính riêng cho từng instance.
  - Core **không bật Express `trust proxy`**. Sau proxy Render, `req.ip` có thể là IP proxy, nên giới hạn có thể thành chung cho mọi client.
  - Giới hạn này có sẵn, cũng áp cho auth. Chưa xác minh trên Render (Q161).
- `docker-compose.yml` không truyền `NUTRITION_*`, nên trong stack compose các route nutrition trả 503. Có chủ ý: compose không có app nutrition.

## 7. Trạng thái câu hỏi

| Câu | Trạng thái |
|---|---|
| Q155 / Q155b | **Đã trả lời (phiên 41):** contract N2b là nguồn chuẩn; BE chuyển nguyên. |
| Q157 | **Đã trả lời (phiên 41):** key riêng; chưa deploy Modal; chỉ cấu hình local. |
| Q160 | **Đã trả lời cho N3a (phiên 41):** tách endpoint ảnh; luồng ảnh vẫn chưa lên lịch. |
| **Q161 (mới)** | Có bật `trust proxy` cho Core trên Render (ví dụ `app.set('trust proxy', 1)`) trong PR riêng, để rate limit theo IP thật của client không? Ảnh hưởng cả limiter của auth; cần xác minh header của Render. |
| **Q162 (mới)** | Mức rate limit 60/phút (GET) và 30/phút (POST portion), theo IP và route, có phù hợp không? |
| **Q163 (mới)** | Thứ tự deploy sau khi merge #63? Đề xuất: (1) người dùng tạo secret `gastrowise-ai-nutrition-secrets` với key mới và chạy `modal deploy modal_nutrition_app.py`; (2) đặt `NUTRITION_AI_SERVICE_URL` và `NUTRITION_INTERNAL_AI_KEY` trên Render cho Core; (3) Claude probe chỉ đọc. Claude không tự deploy hay đặt biến. |
| **Q164 (mới)** | N4 FE `/ai-nutri` (User Web): khi chưa có số chính thức thì hiển thị gì? Đề xuất: `blockers` dạng "chưa có dữ liệu chính thức", số FNDDS chỉ khi người dùng bấm "xem tham khảo" và kèm `reference_notice`. Làm N4 trước hay chờ có ít nhất một món `recipe_derived`? |
| **Q165 (mới, tuỳ chọn)** | Có đổi tên biến phía app AI nutrition thành `NUTRITION_INTERNAL_AI_KEY` cho trùng tên với BE không? Cần một PR AI nhỏ; hiện app dùng `INTERNAL_AI_KEY` trong secret riêng, ánh xạ đã ghi rõ. |
| Còn mở | Q143, Q144 (giờ thêm `wt-ai-nutrition-n2b`, `wt-be-nutrition-n3a` sau khi #63 merge), Q145, Q147–Q151, Q152b, Q154b, Q158, Q159; ngoài AI: Q125–Q135. |

## 8. Điều kiện trước N4 / deploy

1. BE #63 được review và merge.
2. Q163: Modal nutrition deploy và biến Render, do người dùng làm hoặc duyệt từng lệnh. Nếu chưa có thì N4 chỉ test được với Core local + `nutrition_main.py` local.
3. Q164: cách hiển thị khi không có số chính thức.
4. FE phải giữ nguyên ý nghĩa `official`, `data_quality`, `blockers`, `reference_notice`. Không hiển thị số FNDDS như số chính thức. Không tự tính hay tự điền.
5. Muốn demo số chính thức thì cần ít nhất một món `recipe_derived` thật: Q152b/Q154b, cân công thức (Q148/Q149, đề xuất `bot_chien`), Q151/Q156.

## 9. Deployment

- **Không có gì được deploy trong phiên 41.** Render chạy BE `main` `2b5757f`. Modal `gastrowise-ai-nutrition` chưa deploy, secret chưa tạo.
- **Khi được duyệt (Q163):**
  ```
  # AI (người dùng, trong worktree AI main):
  modal secret create gastrowise-ai-nutrition-secrets INTERNAL_AI_KEY=<key mới, khác key production>
  modal deploy modal_nutrition_app.py
  # Render Core (người dùng): NUTRITION_AI_SERVICE_URL=<URL Modal nutrition>, NUTRITION_INTERNAL_AI_KEY=<cùng key mới>
  ```
- Production DB/Atlas: không đụng.

## 10. Giới hạn bắt buộc

- **Không làm ảnh hưởng nghiệp vụ A:**
  - không đổi `/predict-food`, `best.pt`, `main.py`, `modal_app.py`;
  - không đổi `restaurants.service.ts`, `search-by-image`.
- **Không tạo dữ liệu dinh dưỡng giả:**
  - BE không tính, không điền, không đổi `null` thành `0`, không tạo `available`;
  - AI: chỉ `fdc_extract --fill`; không điền gram khi chưa cân; không đổi `team_weighed_recipes` sang `verified` khi chưa có Q151/Q156.
- **Không merge PR, không deploy** (Modal/Render/Vercel/EAS). Không đặt biến Render. Không đụng production DB/Atlas.
- **Không in** secret, URL remote có credential hay mật khẩu demo. Key E2E luôn ngẫu nhiên, không in.
- **Git:** add từng file; không dùng `git stash` trần; không commit `node_modules`, `.temp`, dump FDC.
- **Code:**
  - AI: tương thích Python 3.9 (`List`/`Optional`).
  - BE: không thêm dependency khi chưa duyệt; dùng `express`/`body-parser` gián tiếp cũng không được.
- Không đụng container `gastrowise-*`.

## 11. Cách khôi phục phiên 42

1. **Đọc file này**, rồi đọc:
   - BE `docs/AI-NUTRITION-N3A-PROXY.md` và `apps/core-service/src/nutrition/*` trên nhánh PR #63 (hoặc `main` nếu đã merge);
   - AI `docs/ai/NUTRITION_N2B_API.md`.
2. **Kiểm GitHub** (GitHub thắng file này):
   ```
   cd /Users/thin/Developer/Gastrowise
   for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   gh pr view 63 -R maanxx/KLTN-123-GastroWise-BE --json state,mergedAt,headRefOid,mergeStateStatus,reviews,comments
   gh pr checks 63 -R maanxx/KLTN-123-GastroWise-BE
   gh pr list -R thienthiencute/KLTN-123-GastroWise-AI --state open
   gh issue view 60 -R maanxx/KLTN-123-GastroWise-BE --json state
   gh run list -R maanxx/KLTN-123-GastroWise-BE --limit 30 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]'
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/media/avatars/bad-id   # 400
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes      # 404 = Render chưa có N3a; 503 = có N3a nhưng chưa đặt biến
   ```
3. **`git status` mọi `wt-*`.** Ngoài 2 symlink `node_modules` đã biết, có gì lạ thì báo, không xoá.
4. **Test local:**
   ```
   cd /Users/thin/Developer/Gastrowise/wt-be-nutrition-n3a && npm run test:microservices    # 830
   cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2b
   export MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k YOLO_AUTOINSTALL=False
   PY=/Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI/.venv/bin/python
   $PY -m unittest discover -s tests -p 'test_*.py'             # 171 OK
   $PY -m unittest discover -s evaluation/tests -p 'test_*.py'  # 36 OK
   ```
5. **Báo cáo khôi phục**, rồi **chờ người dùng xác nhận.** Không code, không tạo branch, không commit trước khi được duyệt.
6. **Không làm lại:** các audit phiên 32/35; N0, N1, N2a, N2b, N3a; F1.
7. **Cuối phiên:** cập nhật Docs PR #5:
   - đầu `HANDOFF_SESSION.md`, mục 5.x / 6 / 18;
   - log phiên;
   - file `HANDOFF_SESSION_<n>.md` mới.
   - Commit `[docs]: thien ...` lên `docs/m13-3-session-handoff`; không tạo PR Docs mới.

**Prompt khôi phục ngắn** (dán cho Claude Code hoặc ChatGPT):
> GASTROWISE — SESSION RECOVERY. Đọc `docs/development/handoffs/HANDOFF_SESSION_41.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`), rồi kiểm GitHub thực tế của 6 repo, đặc biệt BE PR #63 (N3a Nutrition proxy) và AI `main` `c0d8124`. Đối chiếu branch, commit, PR, CI, working tree. Chỉ khôi phục và lập kế hoạch; không sửa code, tạo branch, commit, push, merge hay deploy cho tới khi tôi xác nhận. Không in secret, URL remote hay mật khẩu demo.
