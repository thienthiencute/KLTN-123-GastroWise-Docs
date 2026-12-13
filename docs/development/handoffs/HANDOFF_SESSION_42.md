# GastroWise — Bàn giao phiên 42 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13 khoảng 07:50 giờ Việt Nam (≈ 00:50 UTC), cuối phiên 42.
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_42.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_42.md`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 43. File này tự đủ.
  - Lịch sử phiên 5–42: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md). Bàn giao trước: [`HANDOFF_SESSION_41.md`](HANDOFF_SESSION_41.md) (chi tiết N3a).
  - Nhật ký phiên 42: [`docs/session-logs/2026-12-13-SESSION-42-Q161-TRUST-PROXY.md`](../../session-logs/2026-12-13-SESSION-42-Q161-TRUST-PROXY.md).
- **Quy tắc:** GitHub luôn thắng file này; kiểm lại bằng `gh` trước khi làm. ChatGPT không truy cập được máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.
- **Giờ:** máy local theo giờ Việt Nam (UTC+7); mốc GitHub ghi theo UTC.

## 0. Tóm tắt

**Cập nhật sau bàn giao (2026-12-13 ≈ 01:05 UTC, chỉ tài liệu): BE PR #64 (Q161) ĐÃ MERGE. Q161 = HOÀN THÀNH (code trên `main`); chỉ còn xác minh trên Render sau khi deploy.**
- `thienthiencute` merge [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64) lúc 2026-12-13 00:59:45 UTC.
  - BE `main` = **`9b494df`** (`9b494df3e7f3f1f3a2031d89de05380cbf7521d5`, merge commit, cha `ec50f56` + `8f0b74c`). Cây trùng hẳn head `8f0b74c` (0 file khác).
  - CI `main` run 49048647340 (push): 2 job success.
- Đã kiểm nội dung `main` `9b494df`:
  - N3a (#63, head `76facf0` là tổ tiên của `main`): `apps/core-service/src/nutrition/*` có đủ; `nutrition-request.guards.ts` giữ `limit: 60` (GET) và `limit: 30` (POST portion), cửa sổ 60 s.
  - Q161 (#64): `auth/guards/client-ip.ts`, `client-ip.spec.ts`, `auth-rate-limit.guard.ts` dùng resolver, `docs/CORE-TRUST-PROXY.md`.
- Render lúc 01:01 UTC: avatar `bad-id` → 400, `GET /api/v1/nutrition/dishes` → **404**: Render **vẫn chưa chạy** N3a, nên cũng chưa có Q161 (Q167).
- Quyết định Q162, Q164, Q165 giữ nguyên (mục 7).
- Các mục bên dưới ghi trạng thái lúc bàn giao (00:50 UTC); khi khác với khối này thì khối này đúng hơn, và GitHub đúng nhất.

**BE PR #63 (N3a) đã merge. Q161 (IP client cho rate limit sau proxy Render) đã code xong: [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64), CI xanh, chờ review.**

- **BE PR #63** được `thienthiencute` merge lúc 2026-12-13 00:19:42 UTC.
  - BE `main` = **`ec50f56`** (merge commit; cây trùng `76facf0`). CI `main` success.
  - Lúc 00:44 UTC Render **chưa chạy** bản này: `GET /api/v1/nutrition/dishes` vẫn 404.
- **BE PR #64** `fix/q161-core-trust-proxy`, 1 commit **`8f0b74c`** `[fix]: thien harden core client ip behind render proxy`, cha `ec50f56`.
  - CI xanh (run 49047182283 push, 49047220512 pull_request; 71 suite / 912 test). PR `CLEAN`, 0 review.
  - **Chưa merge, chưa deploy, không đổi biến Render.**
- **Lỗi đã sửa:**
  - Trên Render, mọi request tới Core từ proxy của Render. Rate limit theo IP (login, đăng ký, OTP, 2FA, nutrition) vì vậy dùng **chung một bucket cho mọi client**.
  - Guard còn có nhánh dự phòng đọc phần tử đầu `X-Forwarded-For` (client tự ghi được).
- **Cách sửa:** resolver riêng cho guard, không dùng `app.set('trust proxy')` (lý do ở mục 4.3).
  - Trên Render (`RENDER=true`, Render tự đặt): tin hop nội bộ và tối đa một hop Cloudflare. Địa chỉ kế tiếp là client.
  - Ngoài Render: chỉ dùng TCP peer, như cũ.
- **Không đổi:** mức giới hạn (auth 5 hoặc 10 / 15 phút; nutrition 60 GET / 30 POST mỗi phút), thông báo 429, API contract, nghiệp vụ Nutrition, `main.ts`, dependency.
- **Phân loại Q161: PASS WITH CONDITIONS.**
  - Đã có: unit, HTTP, mutation, E2E local, CI.
  - Điều kiện: chưa xác minh trên Render thật (cần merge và deploy, ngoài phạm vi); PR chờ review.

**Quyết định ghi nhận sau bàn giao (2026-12-13, người dùng):** Q162, Q164, Q165 đã quyết định (chi tiết mục 7).
- Q162: giữ 60/phút GET, 30/phút POST serving.
- Q164: UI Nutrition hiển thị "chưa có dữ liệu chính thức", không tự tạo số kcal/macros.
- Q165: giữ `INTERNAL_AI_KEY` phía AI; Core dùng `NUTRITION_INTERNAL_AI_KEY`.

**Việc tiếp theo** (mọi bước đều phải được duyệt; cập nhật sau khi #64 merge):
- ~~người dùng review/merge BE #64~~ (đã merge 00:59:45 UTC, `main` `9b494df`);
- người dùng deploy BE `main` `9b494df` trên Render (Render chưa tự deploy cả #63 lẫn #64; Q167);
- sau khi deploy, đọc log Render để xác minh chuỗi (mục 8);
- trả lời Q163, Q166–Q168 (Q162, Q164, Q165 đã quyết định);
- sau đó Q163 (deploy nutrition) và N4.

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
- **A. Image-based Food Recommendation:** AI `POST /predict-food` → Core `/restaurants/search-by-image`. **Giữ nguyên.**
- **B. AI Nutrition:** app AI riêng `nutrition_main.py` (chưa deploy) + Core `/api/v1/nutrition/*` (N3a, đã merge, chưa chạy trên Render).

**Lộ trình AI Nutrition:** N0 ✅ → N1 ✅ → N2a ✅ → N2b ✅ → **N3a ✅ (merge #63)** → N4 (FE `/ai-nutri`) → Mobile.
- Q161 là hardening chung của Core, chạy song song với lộ trình này.

## 2. Kiến trúc repository

| Thành phần | Repo | Công nghệ | Deploy |
|---|---|---|---|
| Core API + Planning API | `maanxx/KLTN-123-GastroWise-BE` | NestJS 11 (Express 5) + Mongoose | Render (free) |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | Vercel |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15 | Vercel |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo | EAS |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, YOLO11m | Modal: `gastrowise-ai` (production) và `gastrowise-ai-nutrition` (**chưa deploy**) |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | không CI |

- `/Users/thin/Developer/Gastrowise/` là thư mục cha, **không phải Git repo**.
  - Clone `KLTN-123-GastroWise-<Repo>` đang ở nhánh cũ, không dùng để code. Ref `main` local của clone BE cũng cũ (`7506550`): luôn so với `main` trên GitHub.
  - Mỗi task dùng một worktree `wt-<repo>-<task>`.
- Push qua URL sạch `https://github.com/<owner>/<repo>.git`, vì `origin` của các clone có nhúng credential. **Không in URL remote, secret hay mật khẩu demo.**

## 3. Trạng thái thực tế (kiểm cuối phiên 42, 2026-12-13 ≈ 00:45 UTC)

| Repo | `main` HEAD | PR mở | Ghi chú |
|---|---|---|---|
| BE | **`ec50f56`** (merge #63; CI success) → **`9b494df`** sau khi #64 merge 00:59:45 UTC (CI success) | #64 `8f0b74c` (Q161) → **đã merge**; không còn PR mở | #63 merge 00:19:42 UTC. Issue **#60** mở. |
| AI | `c0d8124` | không | không đổi so với phiên 41 |
| FE | `6459537` | không | không đổi |
| Admin-FE | `edd6714` | không | không đổi |
| Mobile | `5019d76` | không | không đổi |
| Docs | `74d7ea5` | #4, **#5 (handoff)**, #6, #7, #8 | không CI, 0 review |

**CI BE #64 (head `8f0b74c`):** xanh, PR `CLEAN`, 0 review, 0 comment.
- 2 job × 2 lần chạy đều pass: push run 49047182283, pull_request run 49047220512.
  - `Build, Typecheck, Lint & Test (NestJS Monorepo)`: Test Suites **71 passed**, Tests **912 passed** (giống local).
  - `Python Utility Scripts Syntax Check`.

**Ngoài GitHub:**
- **Render (chỉ GET, 00:44 UTC):**
  - avatar `bad-id` → 400;
  - `GET /api/v1/nutrition/dishes` → **404**: Render vẫn chạy bản trước #63, dù #63 đã merge 25 phút. Không rõ Render có tự deploy `main` hay không (Q167).
  - `GET /health`: header `server: cloudflare`, `cf-ray`, `rndr-id`, `x-render-origin-server: Render`.
- **Sao lưu MongoDB:** lần chạy cuối 2026-12-12 10:00 UTC, **fail** (chưa có secret).

**Worktree:**
- **`wt-be-q161-trust-proxy`** (mới):
  - nhánh `fix/q161-core-trust-proxy`, head `8f0b74c`, sạch, đã push;
  - `node_modules` là symlink tới clone BE (bị ignore);
  - kit E2E ở `.temp/q161-e2e/` (bị ignore, không commit). `dist/` là bản build local (bị ignore).
- `wt-be-nutrition-n3a`: nhánh `feat/ai-nutrition-n3a-proxy` đã merge (#63). Giữ lại vì có kit E2E N3a, chỉ dọn khi được đồng ý (Q144).
- `wt-ai-nutrition-n0`, `-n1`, `-n2a`, `-n2b`: đã merge, chỉ dọn khi được đồng ý (Q144).
- `wt-docs-m13-3`: nhánh Docs #5.
- Container `gastrowise-*` (không phải của Claude) đang chạy, không bị đụng. Container E2E `gw-q161-e2e-mongo` đã xoá cùng volume.

## 4. Q161: IP client sau proxy Render

### 4.1 Topology đã xác định

Render **không** công bố header hay số hop. Topology ghép từ các nguồn sau.

| Nguồn | Nội dung |
|---|---|
| Probe chỉ đọc `GET /health` của Core (2026-12-13) | `server: cloudflare`, `cf-ray: …-HKG`, `rndr-id`, `x-render-origin-server: Render` |
| render.com/docs: `web-services`, `ddos-protection`, `environment-variables`, `free`, `private-network` | LB Render kết thúc TLS rồi chuyển HTTP; Cloudflare đứng trước; `RENDER=true` luôn có; web service free **không nhận** traffic private network |
| Header đo trên web service Render khác (arcjet-js issue #3899; decemberraingomez/Thesis-Repository issue #36) | `X-Forwarded-For: <client>, <Cloudflare 172.71.x/162.158.x>, <Render 10.x>`; TCP peer `::1`/`127.0.0.1`; `trust proxy 1` cho ra `10.x` |
| Demo header johnbeynon/header-test (tác giả ghi "support @renderinc") | `X-Forwarded-For` client gửi **được giữ**, Render nối thêm bên phải |

```
client ──> Cloudflare edge ──> Render proxy (10.x) ──> [proxy cục bộ 127.0.0.1] ──> Core
X-Forwarded-For: <client tự ghi...>, <client>, <Cloudflare>, <10.x>      TCP peer: 127.0.0.1
```

**Chưa xác minh:** chuỗi trên chính service `gastrowise-core`. Lý do: không được deploy hay đặt biến. Cách xác minh ở mục 8.

### 4.2 Thiết kế

- Code: `apps/core-service/src/auth/guards/client-ip.ts`, gọi từ `AuthRateLimitGuard`.

| `CORE_TRUST_PROXY` | `RENDER` | Chế độ |
|---|---|---|
| không đặt | `true` | **`render`** (trên Render không cần đặt gì) |
| không đặt | khác | `none` |
| `render` | bất kỳ | `render` |
| `none` hoặc `false` | bất kỳ | `none` (công tắc tắt) |
| khác (`true`, `1`, `3`, …) | bất kỳ | `none` + cảnh báo khi khởi động |

- **`render`:** đi từ TCP peer ra phía client:
  1. tin loopback và private (`10/8`, `172.16/12`, `192.168/16`, `fc00::/7`);
  2. tin **tối đa một** IP Cloudflare (dải công bố, kiểm 2026-12-13);
  3. địa chỉ kế tiếp là client. Phần bên trái không bao giờ được đọc.
  - Hop tin cậy mà phía sau không có địa chỉ hợp lệ thì giữ chính hop đó làm key: chung bucket nhưng không giả mạo được.
- **`none`:** key = TCP peer (`req.socket.remoteAddress`), bỏ qua `X-Forwarded-For`. Bỏ hẳn nhánh dự phòng đọc `X-Forwarded-For`.
- **Log** (không bao giờ in địa chỉ):
  - `AuthModule` ghi chế độ lúc khởi động;
  - ở chế độ `render`, mỗi instance guard ghi một lần dạng chuỗi, ví dụ `loopback > private > cloudflare > [public] (+1 further left, ignored)`.

### 4.3 Vì sao không dùng `app.set('trust proxy', …)`

| Giá trị | Kết quả |
|---|---|
| `true` | lấy phần tử trái nhất: **giả mạo được** |
| `1` | lấy `10.x` của Render: vẫn chung bucket |
| `3` | đúng với instance free hiện tại; **giả mạo được** nếu Render bỏ hop proxy cục bộ (ví dụ đổi gói) |
| danh sách dải có Cloudflare | không giới hạn được số hop Cloudflare: request từ Cloudflare Workers làm phần tử giả bên trái được tin: **giả mạo được** |

Bật `trust proxy` toàn cục còn đổi `req.protocol`/`req.hostname` (đọc `X-Forwarded-Proto/Host`). Q161 không cần điều đó, nên Express giữ mặc định (tắt).

### 4.4 File (BE PR #64)

| File | Thay đổi |
|---|---|
| `apps/core-service/src/auth/guards/client-ip.ts` | **mới:** chọn chế độ, phân loại địa chỉ (`net.BlockList`), resolver, mô tả chuỗi |
| `apps/core-service/src/auth/guards/auth-rate-limit.guard.ts` | dùng resolver; bỏ dự phòng `X-Forwarded-For`; tham số tuỳ chọn thứ 3 `trustProxyMode`; log chuỗi một lần |
| `apps/core-service/src/auth/auth.module.ts` | log chế độ, hoặc cảnh báo giá trị sai, trong `onModuleInit` |
| `apps/core-service/src/auth/guards/client-ip.spec.ts` | **mới**, 52 test |
| `apps/core-service/src/auth/auth-rate-limit.client-ip.http.spec.ts` | **mới**, 26 test HTTP (7 route auth) |
| `apps/core-service/src/nutrition/nutrition.client-ip.http.spec.ts` | **mới**, 4 test HTTP (60/30) |
| `docs/CORE-TRUST-PROXY.md` | **mới:** topology, thiết kế, kiểm thử, cách xác minh |
| `docs/AI-NUTRITION-N3A-PROXY.md` | 1 dòng ở mục giới hạn, trỏ sang tài liệu mới |
| `.env.example`, `apps/core-service/.env.example` | ghi chú `CORE_TRUST_PROXY` (đều là comment) |

**Không đổi** (`git diff ec50f56`, 0 dòng):
- `nutrition.controller.ts`, `nutrition.service.ts`, `nutrition-request.guards.ts`, `nutrition.module.ts`, `dto`;
- `auth.controller.ts`, `auth.service.ts`, `main.ts`, `restaurants`, `apps/planning-service`, `libs`;
- `package*.json`, `.github`, `docker-compose.yml`, `nginx`.

### 4.5 Ảnh hưởng tới các limiter (trên Render)

| Route | Giới hạn (không đổi) | Key |
|---|---|---|
| `POST /auth/register` | 5 / 15 phút | IP + email |
| `POST /auth/login` | 10 / 15 phút | IP + email |
| `POST /auth/forgot-password` (gửi OTP) | 5 / 15 phút | IP + email |
| `POST /auth/reset-password` (kiểm OTP) | 5 / 15 phút | IP + email |
| `POST /auth/2fa/reset-password` | 5 / 15 phút | IP + email |
| `POST /auth/2fa/generate` | 10 / 15 phút | IP + userId |
| `POST /auth/2fa/enable` | 5 / 15 phút | IP + userId |
| `GET /nutrition/*` (3 route) | 60 / phút / route | IP |
| `POST /nutrition/dishes/:key/portion` | 30 / phút | IP |

- Phần IP trở thành theo từng client. Phần email và userId giữ nguyên, nên một tài khoản vẫn được bảo vệ trước nhiều IP.
- Ngoài Render: không đổi gì. Giới hạn vẫn in-memory theo instance.

## 5. Kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| Baseline `npm run test:microservices` trên `ec50f56` (đo trước khi sửa) | 68 suite / **830** pass |
| `npm run test:microservices` trên nhánh | 71 suite / **912** pass (+82) |
| `npx tsc -p tsconfig.build.json --noEmit` | 0 lỗi (baseline 0) |
| `npx tsc -p tsconfig.json --noEmit` | 10 lỗi, đều là spec cũ, giống hệt baseline |
| ESLint + Prettier trên 8 file mới/sửa | sạch. Thư mục `auth/` còn nợ lint có sẵn (`auth.service.ts`, `google.strategy.ts`, …), không thuộc Q161. |
| Mutation (19 đột biến, khôi phục và kiểm sha256) | **19/19 bị bắt** |
| E2E local | **21/21 PASS** |
| CI #64 | xanh, 912 test |

**Mutation:** mỗi đột biến dưới đây làm test fail.
- giữ nguyên cách lấy key cũ (16 test fail: test tái hiện đúng lỗi chung bucket);
- `trust proxy` = `true`, `1`, `3`;
- tin mọi hop Cloudflare; tin private sau Cloudflare; không tin loopback; không tin Cloudflare;
- bỏ tự nhận `RENDER`; nhận `CORE_TRUST_PROXY=true`; chế độ `none` đọc `X-Forwarded-For`;
- dự phòng `X-Forwarded-For` khi không có peer; `req.ip` trước socket;
- log có địa chỉ; nhảy qua phần tử rác;
- đổi giới hạn 60→61, 30→31, login 10→11, 2fa/enable 5→6.

**E2E** (kit `wt-be-q161-trust-proxy/.temp/q161-e2e/run-e2e.sh`, log `e2e-result.log` và `out/`):
- **Môi trường:**
  - Core build từ nhánh (`dist`), cổng 3972;
  - Mongo container riêng `gw-q161-e2e-mongo` (127.0.0.1:27124), đã xoá;
  - secret ngẫu nhiên trong file 0600, xoá khi kết thúc;
  - curl có TCP peer 127.0.0.1, đóng vai proxy cục bộ của Render; header mang chuỗi đo được.
- **A. `CORE_TRUST_PROXY=render`:**
  - 60 GET nutrition với tiền tố giả xoay vòng → 60×503 (AI chưa cấu hình, vẫn được đếm), lần 61 → 429; client khác → 503;
  - login 10×401 rồi 429 dù xoay tiền tố giả; client khác 401;
  - cùng email từ 10 client → lần 11 → 429;
  - log có chế độ và dạng chuỗi; không địa chỉ nào trong log.
- **B. Chỉ `RENDER=true`:** tự chọn `render`; 60 rồi 429; client khác 503.
- **C. Mặc định:** `X-Forwarded-For` bị bỏ qua; 60 client giả chung một bucket → lần 61 → 429.
- **D. `CORE_TRUST_PROXY=true` + `RENDER=true`:** có cảnh báo, hành xử như `none`.
- **Lần chạy đầu: 15 PASS / 6 FAIL**, do lỗi của kit: `CORE_PID` là PID subshell nên Core cũ không tắt (`EADDRINUSE`), và kịch bản B/C/D gọi nhầm Core cũ. Đã sửa kit (`exec` cả chuỗi, chờ cổng trống) rồi chạy lại: 21/21.

**Chạy lại:**
```bash
cd /Users/thin/Developer/Gastrowise/wt-be-q161-trust-proxy
npx jest apps/core-service/src/auth/guards/client-ip.spec.ts apps/core-service/src/auth/auth-rate-limit.client-ip.http.spec.ts apps/core-service/src/nutrition/nutrition.client-ip.http.spec.ts   # 82
npm run test:microservices                      # 912
npx tsc -p tsconfig.build.json --noEmit
npx nest build core-service && .temp/q161-e2e/run-e2e.sh   # cần Docker + cổng 27124/3972 trống
```

## 6. Đã làm, chưa làm, giới hạn

**Đã làm (phiên 42):**
- xác nhận #63 merge;
- xác định topology Render (mục 4.1);
- Q161: code, 82 test, mutation, E2E, BE PR #64 CI xanh;
- bàn giao này.

**Chưa làm:**
- xác minh chuỗi trên Render thật (#64 đã merge; còn cần deploy);
- deploy N3a + Q161: Render chưa chạy `ec50f56` hay `9b494df` (01:01 UTC nutrition 404); Modal nutrition chưa deploy (Q163);
- N4 FE `/ai-nutri` (cách hiển thị đã quyết định ở Q164; thời điểm làm N4 chưa quyết định), Mobile;
- dữ liệu dinh dưỡng (Q148–Q156);
- hardening A (Q143/Q158);
- dọn worktree (Q144).

**Giới hạn:**
- Dải IP Cloudflare ghi cứng. Nếu dải đổi, key rơi về IP edge: chung bucket theo edge, không giả mạo được.
- Nếu Render bỏ Cloudflare, request từ IP thuộc dải Cloudflare (Workers) có thể được tin thêm một hop.
- IPv6 tính theo địa chỉ đầy đủ (Q166). Vẫn in-memory theo instance.

## 7. Trạng thái câu hỏi

| Câu | Trạng thái |
|---|---|
| **Q161** | **HOÀN THÀNH:** BE #64 đã merge 2026-12-13 00:59:45 UTC (`main` `9b494df`, CI success). Không dùng `app.set('trust proxy')` mà dùng resolver riêng (mục 4.3). Còn lại: xác minh trên Render sau khi deploy (mục 8, Q167). |
| **Q162** | **Đã quyết định (người dùng, sau bàn giao phiên 42, 2026-12-13):** giữ nguyên 60 request/phút cho GET và 30 request/phút cho POST serving (`/nutrition/dishes/:key/portion`), theo IP và route. BE #64 đã giữ đúng các số này; không cần đổi code. Trên Render, giới hạn nay tính theo từng client (Q161). |
| Q163 | Còn mở, kèm thông tin mới: Render chưa chạy `ec50f56` (xem Q167). |
| **Q164** | **Đã quyết định (người dùng, sau bàn giao phiên 42, 2026-12-13):** UI Nutrition (N4) phải hiển thị trạng thái "chưa có dữ liệu chính thức" khi chưa có số chính thức; **không tự tạo số kcal/macros** (không tính lại, không đổi `null` thành `0`). Chưa quyết định: làm N4 ngay hay chờ món `recipe_derived` đầu tiên, và cách trình bày nút "xem tham khảo" FNDDS (vẫn phải kèm `reference_notice`). |
| **Q165** | **Đã quyết định (người dùng, sau bàn giao phiên 42, 2026-12-13):** giữ `INTERNAL_AI_KEY` phía app AI nutrition (trong secret riêng `gastrowise-ai-nutrition-secrets`); Core dùng `NUTRITION_INTERNAL_AI_KEY` (phải khác `INTERNAL_AI_KEY` của app production). Không đổi tên biến, không cần PR AI. Đây đúng là cách N3a đang làm. |
| **Q166 (mới)** | Gom IPv6 theo `/64` khi làm key rate limit (một thuê bao thường có cả dải `/64`, xoay địa chỉ được)? Đề xuất: PR nhỏ riêng nếu cần. |
| **Q167 (mới)** | Render có tự deploy BE `main` không? #63 merge 00:19 UTC, đến 00:44 UTC Render vẫn trả 404 cho nutrition. Sau khi merge #64 (và deploy), người dùng gửi giúp 2 dòng log Render: `Rate limit client IP: trust proxy mode …` và `Client IP chain …` (không chứa IP). |
| **Q168 (mới)** | Sau khi xác minh trên Render, giữ log dạng chuỗi (mỗi lần khởi động, mỗi guard một dòng, không có IP) hay bỏ? Có cần kiểm định kỳ dải IP Cloudflare không? |
| Còn mở | Q143, Q144 (thêm `wt-be-nutrition-n3a` và `wt-be-q161-trust-proxy`, cả hai đã merge), Q145, Q147–Q151, Q152b, Q154b, Q158, Q159; ngoài AI: Q125–Q135. |

## 8. Xác minh sau khi merge và deploy #64 (người dùng thực hiện, Claude chỉ GET)

1. **Log khởi động** trên Render: `Rate limit client IP: trust proxy mode "render" (RENDER=true (set by Render)).`
2. **Log chuỗi** sau request đầu tiên vào route có rate limit, mong đợi `loopback > private > cloudflare > [public]`.
   - Nếu `[...]` là `private` hoặc `cloudflare`: key đang là proxy, chung bucket nhưng **không** giả mạo được. Gửi dòng log để chỉnh.
3. **Hành vi** (Core phải có N3a; route 503 vẫn được đếm):
   ```bash
   for i in $(seq 1 61); do curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes; done | sort | uniq -c   # 60 lần 503 (hoặc 200), 1 lần 429
   curl -s -o /dev/null -w "%{http_code}\n" -H "X-Forwarded-For: 198.51.100.$RANDOM" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes   # vẫn 429
   # máy/mạng khác (ví dụ 4G) trong cùng phút: không phải 429
   ```
   - Lệnh trên chiếm bucket nutrition của IP người chạy trong 1 phút. Không thử trên route login: sẽ khoá login của chính IP đó 15 phút.
4. **Công tắc tắt:** `CORE_TRUST_PROXY=none` trên Render là quay về hành vi cũ, không cần deploy code.

## 9. Deployment

- **Không có gì được deploy trong phiên 42.** Không đặt biến Render nào. Không đụng production DB/Atlas.
- Render chạy bản trước `ec50f56` (nutrition 404; vẫn 404 lúc 01:01 UTC, sau khi #64 merge).
- Thứ tự đề xuất:
  1. ~~review/merge #64~~ (đã merge, `main` `9b494df`);
  2. người dùng deploy BE `main` trên Render nếu không tự deploy;
  3. kiểm mục 8;
  4. Q163 (Modal nutrition + biến `NUTRITION_*`).

## 10. Giới hạn bắt buộc

- **Không làm ảnh hưởng nghiệp vụ A:**
  - không đổi `/predict-food`, `best.pt`, `main.py`, `modal_app.py`;
  - không đổi `restaurants.service.ts`, `search-by-image`.
- **Không tạo dữ liệu dinh dưỡng giả:** BE chuyển nguyên payload AI; không đổi `null` thành `0`; không tạo `available`.
- **Không merge PR, không deploy** (Modal/Render/Vercel/EAS). Không đặt biến Render. Không đụng production DB/Atlas.
- **Không thử rate limit trên production:** chung bucket theo IP người chạy, và login khoá 15 phút.
- **Không in** secret, URL remote có credential, mật khẩu demo, hay IP thật của người dùng. Log Q161 cố ý không chứa địa chỉ.
- **Git:** add từng file; không dùng `git stash` trần; không commit `node_modules`, `.temp`, `dist`.
- **BE:** không thêm dependency khi chưa duyệt; dùng gián tiếp `proxy-addr`/`express` cũng không được (`client-ip.ts` chỉ dùng `node:net`).
- Không đụng container `gastrowise-*`.

## 11. Cách khôi phục phiên 43

1. **Đọc file này**, rồi đọc:
   - BE `docs/CORE-TRUST-PROXY.md` và `apps/core-service/src/auth/guards/client-ip.ts` trên `main` (#64 đã merge);
   - `HANDOFF_SESSION_41.md` nếu cần chi tiết N3a.
2. **Kiểm GitHub** (GitHub thắng file này):
   ```
   cd /Users/thin/Developer/Gastrowise
   for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   gh pr view 64 -R maanxx/KLTN-123-GastroWise-BE --json state,mergedAt,headRefOid,mergeStateStatus,reviews,comments
   gh pr checks 64 -R maanxx/KLTN-123-GastroWise-BE
   for r in BE FE Admin-FE Mobile; do echo "$r: $(gh pr list -R maanxx/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
   for r in AI Docs; do echo "$r: $(gh pr list -R thienthiencute/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
   gh issue view 60 -R maanxx/KLTN-123-GastroWise-BE --json state
   gh run list -R maanxx/KLTN-123-GastroWise-BE --limit 30 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]'
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/media/avatars/bad-id   # 400
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes      # 404 = Render chưa có N3a; 503 = có N3a, chưa đặt biến
   ```
3. **`git status` mọi `wt-*`.** Ngoài 2 symlink `node_modules` đã biết (`wt-fe-card-redesign`, `wt-fe-honest-detail`), có gì lạ thì báo, không xoá.
4. **Test local:**
   ```
   cd /Users/thin/Developer/Gastrowise/wt-be-q161-trust-proxy && npm run test:microservices   # 912 (cây trùng BE main 9b494df)
   ```
5. **Báo cáo khôi phục**, rồi **chờ người dùng xác nhận.** Không code, không tạo branch, không commit trước khi được duyệt.
6. **Không làm lại:** Q161 (BE #64), N0–N3a, F1, các audit phiên 32/35.
7. **Cuối phiên:** cập nhật Docs PR #5:
   - đầu `HANDOFF_SESSION.md`, mục 5.x / 6 / 18;
   - log phiên;
   - file `HANDOFF_SESSION_<n>.md` mới.
   - Commit lên `docs/m13-3-session-handoff`, không tạo PR Docs mới. Quy ước commit theo MASTER SESSION HANDOFF PROTOCOL của người dùng: `[feat]: thien ...` (phiên 42 dùng quy ước này; các phiên 38–41 dùng `[docs]: thien ...`).

**Prompt khôi phục** (dán cho Claude Code hoặc ChatGPT ở phiên 43):
> GASTROWISE — SESSION RECOVERY (sau phiên 42). Đọc `docs/development/handoffs/HANDOFF_SESSION_42.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`). Kiểm GitHub thực tế của 6 repo, đặc biệt:
> - BE PR #64 (Q161) đã merge 2026-12-13 00:59:45 UTC; BE `main` lúc cập nhật cuối = `9b494df` (kiểm có commit mới hơn không);
> - Q162, Q164, Q165 đã quyết định (mục 7), không hỏi lại;
> - Render đã chạy N3a chưa (`/api/v1/nutrition/dishes`: 404 hay 503).
>
> Đối chiếu branch, commit, PR, CI và working tree (worktree `wt-be-q161-trust-proxy`). Chỉ khôi phục và lập kế hoạch. Không sửa code, tạo branch, commit, push, merge hay deploy cho tới khi tôi xác nhận. Không in secret, URL remote hay mật khẩu demo.
