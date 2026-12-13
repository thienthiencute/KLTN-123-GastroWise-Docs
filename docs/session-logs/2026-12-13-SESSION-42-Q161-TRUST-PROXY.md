# Nhật ký phiên 42 (2026-12-13): Q161 IP client cho rate limit sau proxy Render, bàn giao

- **Các bước trong phiên:**
  1. người dùng giao task Q161, kèm quyền tạo branch, commit `[fix]: thien ...`, push và mở PR (không merge, không deploy, không đổi biến Render);
  2. đọc handoff, kiểm GitHub, xác định topology Render;
  3. code, test, mutation, E2E;
  4. người dùng ngắt giữa chừng (lúc đang viết tài liệu BE) và yêu cầu bàn giao theo MASTER SESSION HANDOFF PROTOCOL;
  5. hoàn tất commit/push/PR theo quyền của task Q161, chờ CI xanh, rồi bàn giao.
- **Kết quả:**
  - BE PR #63 (N3a) đã merge (phát hiện đầu phiên);
  - Q161 code xong: [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64) `8f0b74c`, CI xanh, chờ review;
  - **không deploy**.
  - Phân loại: **PASS WITH CONDITIONS**, vì chưa xác minh trên Render thật.
- **Điểm vào cho phiên sau:** [`docs/development/handoffs/HANDOFF_SESSION_42.md`](../development/handoffs/HANDOFF_SESSION_42.md).
- **Không làm:**
  - merge;
  - deploy, đặt biến Render;
  - đụng production/Atlas;
  - thử rate limit trên production;
  - thêm dependency;
  - sửa nghiệp vụ Nutrition, API contract, `main.ts`, `auth.controller.ts`;
  - sửa AI/FE/Admin/Mobile.

## 1. Kiểm trạng thái đầu phiên

- **Lệch so với handoff `ec36ed5`:** BE PR #63 được `thienthiencute` merge lúc 2026-12-13 00:19:42 UTC.
  - BE `main` = `ec50f56`, cây `6462d57` == cây `76facf0`. CI `main` success.
- **Còn lại khớp handoff:** AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`; Docs #4–#8 mở; issue #60 mở.
- **Render:** nutrition 404 (chưa chạy `ec50f56`).
- **Worktree mới** `wt-be-q161-trust-proxy` từ `ec50f56` (fetch qua URL sạch), nhánh `fix/q161-core-trust-proxy`, `node_modules` symlink tới clone BE.
- **Baseline:** `npm run test:microservices` 68 suite / 830 pass; `tsc -p tsconfig.build.json` 0 lỗi; `tsc -p tsconfig.json` 10 lỗi cũ; ESLint/Prettier các file sắp sửa sạch.

## 2. Xác định topology Render

- **Code:**
  - `main.ts` không đặt `trust proxy`, nên `req.ip` luôn là TCP peer.
  - `AuthRateLimitGuard` lấy `req.ip || X-Forwarded-For[0] || socket || 'unknown'`.
  - Cả auth (7 route) lẫn nutrition (kế thừa) dùng guard này.
  - Không chỗ nào khác dùng IP, `req.protocol` hay `req.hostname`. `google.strategy.ts` dùng `callbackURL` tuyệt đối.
- **Tài liệu Render** (subagent web-fetch):
  - không có trang nào về header hay số hop; `/docs/network-headers` và `/docs/request-headers` đều 404;
  - có: LB kết thúc TLS; Cloudflare chống DDoS; `RENDER=true` luôn có; web service free không nhận traffic private network.
- **Probe chỉ đọc** `GET /health` của Core: `server: cloudflare`, `cf-ray …-HKG`, `rndr-id`, `x-render-origin-server: Render`. DNS `216.24.57.x`.
- **Header đo trên service Render khác** (GitHub, đọc qua subagent):
  - `X-Forwarded-For: <client>, <Cloudflare 172.71.x/162.158.x>, <Render 10.x>`;
  - TCP peer `::1`/`127.0.0.1`;
  - `trust proxy 1` → `10.x`;
  - `X-Forwarded-For` client gửi được giữ và nối thêm (theo demo của tác giả ghi "support @renderinc").
- **Dải IP Cloudflare:** lấy từ `cloudflare.com/ips-v4`, `ips-v6` và `api.cloudflare.com/client/v4/ips` (khớp nhau).
- **Kết luận:**
  - `trust proxy` `1` cho ra 10.x, vẫn chung bucket;
  - `true` giả mạo được;
  - `3` giả mạo được nếu mất một hop;
  - danh sách dải Cloudflare giả mạo được qua Workers.
  - Vì vậy viết resolver riêng: tin hop nội bộ + tối đa 1 hop Cloudflare, tự bật khi `RENDER=true`.

## 3. Thực hiện

- **`client-ip.ts`:**
  - chọn chế độ: `CORE_TRUST_PROXY` = `render` / `none` / `false`, mặc định theo `RENDER`; giá trị khác thì dùng `none` và cảnh báo;
  - phân loại địa chỉ bằng `node:net` `BlockList`; chuẩn hoá IPv4-mapped;
  - resolver đi từ TCP peer ra phía client;
  - mô tả chuỗi không kèm địa chỉ.
- **Guard:**
  - dùng resolver; peer = `req.socket.remoteAddress`, rồi mới tới `req.ip`;
  - bỏ dự phòng `X-Forwarded-For`;
  - tham số tuỳ chọn thứ 3 `trustProxyMode`;
  - log chuỗi một lần ở chế độ `render`.
  - Lỗi gặp: TS1272, vì kiểu trong chữ ký có decorator phải `import type`. Đã sửa.
- **`AuthModule.onModuleInit`:** log chế độ hoặc cảnh báo.
- **Test mới:**
  - `client-ip.spec.ts` (52);
  - `auth-rate-limit.client-ip.http.spec.ts` (26, `AuthController` thật, `AuthService` stub, `JwtAuthGuard` thay bằng guard test);
  - `nutrition.client-ip.http.spec.ts` (4).
- **Tài liệu BE:**
  - `docs/CORE-TRUST-PROXY.md`;
  - 1 dòng trong `docs/AI-NUTRITION-N3A-PROXY.md`;
  - ghi chú `CORE_TRUST_PROXY` (comment) trong 2 file `.env.example`.
- **Ghi chú lint:** có lần chạy ESLint cả thư mục `auth/`, ra 99 lỗi có sẵn ở file khác (`auth.service.ts`, `google.strategy.ts`, …). Đây không phải lỗi mới; chỉ lint file của Q161 thì sạch.

## 4. Kiểm thử

- **Toàn bộ:** 71 suite / 912 pass (baseline 830, +82).
- **Typecheck:** `tsc -p tsconfig.build.json` 0 lỗi; `tsc -p tsconfig.json` 10 lỗi cũ.
- **Lint:** sạch trên 8 file.
- **Mutation:** 19/19 bị bắt (script `scratchpad/q161/mutate.py`, khôi phục file và kiểm sha256).
  - Đột biến "giữ cách lấy key cũ" làm 16 test fail: test tái hiện đúng lỗi chung bucket.
- **E2E local** (`.temp/q161-e2e/run-e2e.sh`):
  - **lần 1: 15 PASS / 6 FAIL.** Kit lưu PID subshell thay vì PID node, nên Core của kịch bản A không tắt; B/C/D khởi động lỗi `EADDRINUSE` và gọi nhầm Core cũ. Đã dọn process (chỉ process của kit).
  - Sửa kit: `exec` cả chuỗi, kiểm cổng trống trước khi chạy, chờ cổng trống sau khi tắt.
  - **lần 2: 21/21 PASS.**
- **Dọn dẹp:** Container `gw-q161-e2e-mongo` đã xoá cùng volume. File env 0600 đã xoá. Log không chứa secret: các từ khoá chỉ khớp tên route (`reset-password`).

## 5. Commit, PR, CI

- **Commit** `8f0b74c` `[fix]: thien harden core client ip behind render proxy`, cha `ec50f56`.
  - 10 file, add từng file một.
  - `git diff ec50f56` = 0 dòng trên các file Nutrition nghiệp vụ, `auth.controller.ts`, `main.ts`, `restaurants`, package, CI, planning, libs.
- **Push** qua URL sạch.
- **[BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64)** mở trực tiếp (không draft).
- **CI:** push run 49047182283, pull_request run 49047220512, cả 2 job pass (71 / 912). PR `CLEAN`, 0 review.
- **Render 00:44 UTC:** nutrition vẫn 404. #63 đã merge 25 phút, nhưng Render chưa chạy bản đó (Q167).
- Sao lưu vẫn fail (lần cuối 12-12 10:00 UTC).

## 6. Quyết định chờ người dùng

- Review/merge **BE #64**. Sau khi deploy, gửi 2 dòng log Render (Q167).
- **Q166:** gom IPv6 theo `/64`?
- **Q167:** Render có tự deploy `main` không?
- **Q168:** giữ log dạng chuỗi sau khi xác minh không? Có kiểm định kỳ dải Cloudflare không?
- **Vẫn mở:** Q163, Q143, Q144, Q145, Q147–Q152b, Q154b, Q158, Q159, Q125–Q135.

## 7. Quyết định sau bàn giao (2026-12-13, chỉ tài liệu)

Sau khi bàn giao phiên 42 (`5040b85`), người dùng quyết định ba câu hỏi. Không có thay đổi code; BE #64 vẫn chờ review.

- **Q162:** giữ nguyên 60 request/phút cho GET và 30 request/phút cho POST serving (`/nutrition/dishes/:key/portion`), theo IP và route. BE #64 đã giữ đúng các số này; không cần đổi code.
- **Q164:** UI Nutrition (N4) phải hiển thị trạng thái "chưa có dữ liệu chính thức" khi chưa có số chính thức; **không tự tạo số kcal/macros** (không tính lại, không đổi `null` thành `0`). Chưa quyết định: làm N4 ngay hay chờ món `recipe_derived` đầu tiên, và cách trình bày nút "xem tham khảo" FNDDS (vẫn phải kèm `reference_notice`).
- **Q165:** giữ `INTERNAL_AI_KEY` phía app AI nutrition (trong secret riêng `gastrowise-ai-nutrition-secrets`); Core dùng `NUTRITION_INTERNAL_AI_KEY` (phải khác `INTERNAL_AI_KEY` của app production). Không đổi tên biến, không cần PR AI. Đây đúng là cách N3a đang làm.
- **Không đổi:** sao lưu MongoDB vẫn fail (lần cuối 12-12 10:00 UTC), issue #60 mở, quán demo công khai, Render chưa chạy N3a. Deploy vẫn **NOT READY**.

## 8. BE PR #64 merge (2026-12-13, chỉ tài liệu)

- `thienthiencute` merge BE PR #64 lúc 00:59:45 UTC. BE `main` = `9b494df` (`9b494df3e7f3f1f3a2031d89de05380cbf7521d5`, cha `ec50f56` + `8f0b74c`); cây trùng head `8f0b74c`.
- CI `main` run 49048647340 (push): `Build, Typecheck, Lint & Test (NestJS Monorepo)` và `Python Utility Scripts Syntax Check` success.
- Kiểm nội dung `main` qua GitHub API: N3a (`76facf0` là tổ tiên; `nutrition-request.guards.ts` 60/30 mỗi 60 s) và Q161 (`client-ip.ts`, `client-ip.spec.ts`, guard dùng resolver, `docs/CORE-TRUST-PROXY.md`) đều có.
- Render 01:01 UTC: avatar `bad-id` 400, nutrition 404 → chưa chạy N3a lẫn Q161.
- **Q161: HOÀN THÀNH** (code trên `main`). Còn xác minh trên Render sau khi người dùng deploy (Q167).
- Không đổi: Q162/Q164/Q165 đã quyết định; sao lưu fail (lần cuối 12-12 10:00 UTC); issue #60 mở; deploy **NOT READY**. Không sửa code repo nào.
