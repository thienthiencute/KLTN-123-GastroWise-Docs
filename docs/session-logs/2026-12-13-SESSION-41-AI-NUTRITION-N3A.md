# Nhật ký phiên 41 (2026-12-13): khôi phục, AI Nutrition N3a (BE proxy), bàn giao

- **Các bước trong phiên:**
  1. khôi phục (chỉ lập kế hoạch);
  2. người dùng duyệt N3a cùng các quyết định Q155/Q157/Q160 và quyền truy cập;
  3. code, test, PR;
  4. bàn giao.
- **Kết quả:**
  - AI PR #11 đã merge (phát hiện khi khôi phục);
  - N3a code xong: [BE PR #63](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/63) `76facf0`, CI xanh, chờ review;
  - **không deploy**.
- **Điểm vào cho phiên sau:** [`docs/development/handoffs/HANDOFF_SESSION_41.md`](../development/handoffs/HANDOFF_SESSION_41.md).
- **Không làm:**
  - merge;
  - deploy (Modal/Render/Vercel/EAS), đặt biến Render;
  - đụng production/Atlas;
  - thêm dependency;
  - sửa AI/FE/Admin/Mobile;
  - sửa `restaurants.service.ts`, `search-by-image`, `auth/`, `main.ts`.

## 1. Khôi phục (lượt 1, chỉ đọc)

- **Lệch so với handoff `3b079a4`:** AI PR #11 được `thienthiencute` merge lúc 2026-12-12 17:29:15 UTC. Thời điểm này chỉ 39 giây sau khi push handoff phiên 40.
  - AI `main` = `c0d8124` (merge commit), cây `9ce090a` == cây `f449388`.
  - CI `main` run 49004037883: success.
- **Còn lại khớp handoff:**
  - BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`;
  - Docs #4–#8 mở, 0 review; AI #6 nháp; issue #60 mở;
  - sao lưu fail lần cuối 12-12 10:00 UTC;
  - Render: avatar `bad-id` → 400.
- **Worktree:** sạch, trừ 2 symlink `node_modules` đã biết.
- **Test AI local trên `wt-ai-nutrition-n2b`:** 171 / 36 / 24 OK.

## 2. Quyết định của người dùng (lượt 2)

- **Q155:** contract AI N2b là nguồn chuẩn. Giữ nguyên `official`, `data_quality`, `blockers`, `reference_notice`. Không tính lại, không đổi `null` thành `0`, không tạo `available`.
- **Q157:** key riêng cho app nutrition. Chưa deploy Modal. Chỉ cấu hình local. Không sửa biến Render/production. Tên biến rõ ràng, nhất quán BE↔AI.
- **Q160:** tách endpoint ảnh; N3a chỉ có 4 endpoint text; không sửa `restaurants.service.ts`, `search-by-image`.
- **Truy cập:**
  - guest dùng được (không JWT);
  - bắt buộc rate limit theo cơ chế sẵn có;
  - kiểm input, giới hạn kích thước request;
  - không cho client ghi đè metadata/provenance;
  - key chỉ dùng nội bộ.
- **Phạm vi:**
  - worktree `wt-be-nutrition-n3a`, nhánh `feat/ai-nutrition-n3a-proxy` từ BE `main` `2b5757f`;
  - đo baseline trước;
  - unit/integration/E2E/mutation;
  - commit `[feat]: thien ...`, push URL sạch, mở PR;
  - không merge, không deploy;
  - gặp vấn đề contract/bảo mật/kiến trúc thì dừng và báo.

## 3. Thực hiện

**Kiểm lại trước khi làm:**
- BE `main` vẫn `2b5757f`;
- không có PR hay nhánh nutrition nào khác.

**Worktree:** `/Users/thin/Developer/Gastrowise/wt-be-nutrition-n3a`.
- `node_modules` là symlink tới clone BE; `package*.json` giống `main`.

**Baseline trên `main`, trước khi sửa:**
- `npm run test:microservices`: 65 suite / **701** pass;
- `tsc -p tsconfig.build.json`: 0 lỗi.

**Khảo sát:**
- Core không có `@nestjs/throttler`. Cơ chế rate limit có sẵn là `AuthRateLimitGuard`: in-memory, đếm theo IP + route, cấu hình bằng `@AuthRateLimit`.
- Không có guard JWT toàn cục, nên route mặc định cho guest.
- Global `ValidationPipe` chỉ `whitelist` (lặng lẽ bỏ trường lạ). Mẫu chặn trường lạ của #55: body khai báo là object, rồi `ValidationPipe` ở tham số với `forbidNonWhitelisted`.
- Gọi AI dùng `HttpService` + `firstValueFrom`. Có sẵn các hàm `describeAiError` / `toAiClientException` (400 / 503).
- `express` và `body-parser` không khai báo trong `package.json`. Vì vậy **không** dùng chúng để đặt parser riêng; giới hạn body làm bằng guard (Content-Length, hoặc kích thước body đã parse).
- Core không bật `trust proxy` (đã grep toàn repo).

**Thiết kế (chi tiết ở `HANDOFF_SESSION_41.md` mục 4):**
- **Biến môi trường:** `NUTRITION_AI_SERVICE_URL`, `NUTRITION_INTERNAL_AI_KEY` (phải khác `INTERNAL_AI_KEY`), `NUTRITION_AI_TIMEOUT_MS`.
  - Thiếu hoặc sai → 503, Core vẫn chạy.
  - Không bao giờ dùng biến production thay thế.
- **Kiểm input:**
  - id `^[a-z0-9_]{1,64}$`;
  - cờ `include_reference_values` chỉ nhận `true` hoặc `false`;
  - DTO khẩu phần cùng quy tắc với `PortionRequest`; trường lạ → 400; body > 1024 B → 413.
- **Rate limit:** `NutritionRateLimitGuard` kế thừa `AuthRateLimitGuard` (không sửa `auth/`). Mức: 60/phút GET, 30/phút POST portion.
- **Chuyển nguyên payload:** trả chính object AI gửi, chỉ kiểm hình dạng tối thiểu (`official` boolean + object chính, hoặc `dishes` là mảng).
- **Ánh xạ lỗi:**
  - 404 chỉ khi AI báo `"...: not in dataset"`; 404 khác → 503;
  - 400/413/415/422 → 400;
  - còn lại → 503.
- `maxRedirects: 0`; response tối đa 1 MiB; không chuyển header của client.

**Sửa trong lúc làm:**
- `tsc` TS1272: kiểu dùng trong constructor có decorator phải `import type`.
- Prettier; so sánh enum (`no-unsafe-enum-comparison`).
- Spec dùng `any` (`no-unsafe-*`): thêm helper `at()` và mock `jest.fn<Return, Args>()` có kiểu.
- Cảnh báo "worker failed to exit": do timer trễ của stub AI; dọn timer khi `stop()`.

## 4. Kiểm thử

- **Spec nutrition:** 129 test (config, service, HTTP với app Nest thật + axios thật tới AI giả lập).
- **Toàn bộ:** 68 suite / **830** pass (701 + 129).
- **Tĩnh:** `tsc` build 0; ESLint + Prettier sạch trên `src/nutrition`.
- **Mutation:** 17/17 bị bắt; sau đó khôi phục file và kiểm sha256.
  - Danh sách: `null`→0, `official`=true, `available`, query lạ, trường body lạ, key production, redirect, 404 sai, fallback giả, bỏ giới hạn body, bỏ rate limit, `count` lẻ, cờ lỏng, bỏ kiểm contract, bỏ timeout, header client, id có `-`.
- **E2E local: 125/125 PASS.** Kit ở `wt-be-nutrition-n3a/.temp/n3a-e2e/`, không commit.
  - **Môi trường:** Core build nhánh, cổng 3971; AI `nutrition_main.py` thật, cổng 5091; Mongo container riêng, cổng 27123, đã xoá sau khi chạy. Key ngẫu nhiên, không in.
  - BE == AI trực tiếp cho: danh sách món, 5 món × 2 chế độ tham chiếu, 8 khẩu phần, 5 nguyên liệu.
  - Lỗi; rate limit 60 rồi 429, 30 rồi 429.
  - Sai cấu hình (sai key, trùng key, thiếu biến, AI tắt, URL chết) đều trả 503.
  - Không lộ key; không có `"available"`.
  - 5 container `gastrowise-*` không bị đụng.
- **Kiểm phạm vi:** `git diff 2b5757f` = 0 dòng trên `restaurants`, `auth`, `main.ts`, `http-body-limit.ts`, Planning, `libs`, `package*.json`, `.github`, `docker-compose.yml`.

## 5. Commit, PR, CI

- **Commit:** `76facf0` `[feat]: thien integrate nutrition proxy api` (13 file, +1914). Add từng file.
- **Push:** qua URL sạch.
- **PR:** [BE PR #63](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/63) `feat/ai-nutrition-n3a-proxy` → `main`.
- **CI:** xanh.
  - Run 49043429108 (push) và 49043489598 (pull_request): 4/4 job pass, 830 test.
  - PR `CLEAN`, 0 review.

**Kiểm cuối phiên (2026-12-13 00:07 UTC):**
- `main` không đổi: AI `c0d8124`, BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`.
- BE #63 `OPEN` `CLEAN`.
- **AI #6** (draft cũ M13.3) bị `thienthiencute` đóng, không merge, lúc 00:05:06 UTC; nhánh vẫn còn.
- Không có PR FE/Admin/Mobile mở. Issue #60 mở. Sao lưu fail lần cuối 12-12 10:00 UTC.
- Render: avatar `bad-id` → 400; `/api/v1/nutrition/dishes` → 404 (chưa có N3a).

## 6. Quyết định chờ người dùng

- **Review/merge BE #63.**
- **Mới:**
  - Q161 `trust proxy` cho rate limit trên Render;
  - Q162 mức rate limit;
  - Q163 thứ tự deploy (Modal secret + deploy, rồi biến Render);
  - Q164 phạm vi và cách hiển thị N4;
  - Q165 (tuỳ chọn) đổi tên biến key phía AI.
- **Còn mở:** Q143, Q144, Q145, Q147–Q151, Q152b, Q154b, Q158, Q159; ngoài AI: Q125–Q135.
- **Đã trả lời trong phiên:** Q155, Q157, Q160 (cho N3a), quyền truy cập guest + rate limit.
