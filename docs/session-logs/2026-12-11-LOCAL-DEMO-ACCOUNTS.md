# Phiên 25 (2026-12-11): Local Demo Accounts & Full Role Validation

Trạng thái: **PARTIAL**. Code seed và bộ chạy local đã xong và chạy thật được trên DB local riêng. Kiểm thử API, giao diện và nghiệp vụ **chưa có kết quả**: người dùng dừng phiên ngay khi lần chạy API thứ hai bắt đầu. Chưa commit, chưa push, chưa có PR.

Không có secret nào trong tài liệu này. Mật khẩu demo nằm trong biến `GASTROWISE_DEMO_PASSWORD`.

## 1. Khôi phục (chỉ đọc)

- Người dùng merge [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) lúc 08:18:36 UTC, tức 20 giây **sau** commit bàn giao `2a501d0`. Handoff cũ vì thế vẫn ghi #7 "chưa merge".
  - Admin `main` = `003aee2`, CI success. Vercel Production deploy lúc 08:19 UTC.
- BE `main` `d14aa27`: CI vẫn đỏ (`owner-reviews.spec.ts`, Q87), chưa có PR sửa.
- `main` khác không đổi: FE `d9d6c90`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: AI #6 (draft), Docs #4–#8. Không có review hay comment mới.
- Trạng thái deploy BE trên Render: **chưa kiểm tra** (không có quyền probe). Admin Production đã gọi `/admin/*`. Nếu Render chưa chạy `d14aa27` thì các trang đó trả 404.

## 2. Task người dùng giao

"LOCAL DEMO ACCOUNTS & FULL ROLE VALIDATION":
- 8 tài khoản demo: `super_admin`, `admin_none`, `admin_analytics`, `admin_reviews`, `admin_full`, `owner_a`, `owner_b`, `user_demo`;
- mật khẩu lấy từ `GASTROWISE_DEMO_PASSWORD`;
- seed chạy lặp lại được; super_admin không tạo qua đăng ký công khai; chỉ dùng DB local riêng;
- kiểm thử auth, Admin FE theo từng vai, owner isolation, User FE, Mobile, các luồng AI;
- bàn giao kèm hướng dẫn chạy local;
- nếu sửa code: branch riêng, commit, PR, không merge;
- nếu cần đổi schema, auth hoặc cơ chế bootstrap: **dừng và báo trước**.

## 3. Những gì đã làm

### 3.1 Worktree (đều tạo từ `main` trên GitHub, fetch qua URL sạch)

| Worktree | Repo | HEAD | Ghi chú |
|---|---|---|---|
| `wt-be-demo-accounts` | BE | nhánh **`feat/local-demo-accounts`** từ `d14aa27` | 4 mục chưa commit (mục 3.3) |
| `wt-demo-admin` | Admin FE | detached `003aee2` | sạch; `.next` build với `NEXT_PUBLIC_API_URL=http://127.0.0.1:3940/api/v1` |
| `wt-demo-fe` | FE | detached `d9d6c90` | sạch; build với `NEXT_PUBLIC_API_GATEWAY_URL=http://127.0.0.1:3950/api/v1` |
| `wt-demo-mobile` | Mobile | detached `5019d76` | sạch; chỉ `npm ci`, chưa chạy gì |
| `wt-demo-ai` | AI | detached `9932854` | sạch; image chưa build xong |

- Sự cố: lệnh đầu `git -C <repo> worktree add <tên>` hiểu đường dẫn tương đối theo thư mục repo, nên 5 worktree nằm bên trong các clone. Đã sửa bằng `git worktree move` sang `/Users/thin/Developer/Gastrowise/<tên>`. Các clone vẫn sạch, không mất gì.
- Lockfile của `main` khác bản đã cài trong các clone, nên chạy `npm ci` riêng cho 4 worktree Node (đều exit 0). **Không** symlink `node_modules`.
- Build: BE `build:shared` + `build:all` OK; Admin `next build` OK; FE `next build` OK.
- Image AI `gw-demo-ai:9932854`:
  - Lần 1 chạy nhầm thư mục, lỗi ngay, không tạo gì.
  - Lần 2 đang tải wheel PyTorch/CUDA cho aarch64 (riêng cudnn 595 MB) thì bị dừng khi bàn giao. **Image chưa có.**

### 3.2 Khảo sát auth / RBAC / bootstrap trên BE `main`

Không đổi code auth, schema hay bootstrap.
- `POST /auth/register` luôn ép `role: 'user'`.
- **Không có cơ chế bootstrap super_admin.** Hướng dẫn cũ (`docs/M12.2-LOCAL-DEMO-GUIDE.md`, mục 4) là đăng ký công khai rồi `$set role` bằng mongosh.
- Schema User chỉ nhận `role ∈ {user, owner, admin, super_admin}`. `restaurant_owner` có trong `UserRole` enum nhưng **không lưu được**, nên owner demo lưu là `owner`.
- JWT:
  - access token 1 ngày, refresh token 7 ngày, `iss=gastrowise-auth`, `aud=gastrowise-api`;
  - `JwtStrategy` đọc lại role, permissions và status từ DB ở **mỗi request**;
  - logout chỉ xoá hash refresh token.
- Limiter đăng nhập (`AuthRateLimitGuard`, in-memory): 10 lần/15 phút cho **mỗi IP và mỗi email**, đếm cả lần **thành công**.
- `scripts/seeding/seed-demo.ts` có sẵn: 30 quán, 120 món, 12 user, 120 review, favorites, taste DNA, interactions, 12 lộ trình. Nó **hardcode mật khẩu `GastroDemo@2026`** cho 12 user (mật khẩu này đã có trong lịch sử repo; vấn đề có từ trước). Script có chế độ `--env=atlas` cho DB staging.

### 3.3 Code BE (chưa commit, nhánh local `feat/local-demo-accounts`)

| File | Trạng thái | Nội dung |
|---|---|---|
| `libs/shared/src/seeding/demo-accounts.ts` | mới | spec 11 tài khoản (8 tài khoản theo yêu cầu + `reviewer_1..3` vai `user` làm tác giả review), dữ liệu owner, guard, hàm seed |
| `libs/shared/src/seeding/demo-accounts.spec.ts` | mới | 17 test (guard, mật khẩu, dataset, idempotent, reset, chống chiếm tài khoản, không lộ secret) |
| `scripts/seeding/seed-demo-accounts.ts` | mới | CLI: `--apply`, `--reset`, mặc định dry-run; không nạp `.env` |
| `package.json` | sửa | thêm script `seed:demo-accounts` |

Thiết kế:
- Email `<key với dấu ->@demo.gastrowise.test`, username `demo_<key>`, `_id` tất định.
- Quyền:
  - `admin_full` = toàn bộ 22 quyền trong `ADMIN_PERMISSIONS`;
  - `admin_analytics` = `analytics.read`;
  - `admin_reviews` = `reviews.read`;
  - `admin_none` = `[]`;
  - super_admin có mọi quyền ngầm định.
- Dữ liệu owner:
  - `owner_a`: A1 open, A2 open, A3 **pending**, 0 review (để test trạng thái rỗng);
  - `owner_b`: B1, B2;
  - 12 món; ảnh để trống, không dùng ảnh stock;
  - 10 review: A1 có active, hidden và pending; B1 có hidden;
  - điểm và `reviewsCount` tính từ review active;
  - `savedRestaurants` cho `/favorites/top` có số thật (A1=3, B1=2, A2=1);
  - review **không gán nhãn sentiment**, để quét bằng AI thật.
- Guard:
  - chỉ `mongodb://` trên loopback (`localhost`, `127.0.0.1`, `::1`);
  - DB đúng `gastro_core_test` / `gastro_planning_test`;
  - từ chối `mongodb+srv`, `*.mongodb.net`, danh sách nhiều host, host Docker như `mongo-test`, và `NODE_ENV=production`;
  - **không có chế độ Atlas**.
- Mật khẩu chỉ đọc từ env, tối thiểu 12 ký tự, không có khoảng trắng ở đầu/cuối, thông báo lỗi không lặp lại giá trị. Report không chứa hash hay mật khẩu.
- Idempotent:
  - user: role, permissions, status luôn được đưa về đúng spec; hash chỉ đổi khi không còn khớp env (khi đó xoá luôn `hashedRefreshToken`);
  - dữ liệu dùng `$setOnInsert`.
- Từ chối nếu một user không phải demo đã dùng email hoặc username demo.
- `--reset` chỉ xoá dữ liệu demo:
  - quán, món và review theo `_id` demo;
  - review trên quán demo hoặc do tài khoản demo viết;
  - favorites, interactions, taste DNA, lộ trình của tài khoản demo.

  Sau đó seed lại.

Kiểm chứng:
- `npx jest libs/shared/src/seeding`: **21/21** (17 mới + 4 cũ của `demo-seeder.spec`).
- `npx eslint` trên 3 file mới: **0 problems**. Spec dùng `eslint-disable` có phạm vi cho test double.
- `npx tsc --noEmit -p tsconfig.json`: không có lỗi trong file mới. Lỗi có sẵn trên `main` nằm ở 7 file spec cũ (contacts, restaurants.rbac, restaurants.service, users.uniqueness-favorites, mongo-readiness, food-dataset.pipeline, acquire-foody-public).
- Chưa chạy `npm run test:microservices` toàn bộ.

Sao lưu: `wt-be-demo-accounts/.temp/demo-accounts-wip/s25/` (gitignored) gồm `tracked.patch`, `untracked.tgz`, `local-demo-kit.tgz` (không có `env.sh`).

### 3.4 Bộ chạy local (ngoài mọi repo)

Thư mục `/Users/thin/Developer/Gastrowise/.local-demo/`:

| File | Vai trò |
|---|---|
| `make-env.sh` | tạo `env.sh` (quyền 0600) với secret ngẫu nhiên: JWT, refresh, `AUTH_ENCRYPTION_KEY`, internal keys. `GASTROWISE_DEMO_PASSWORD` lấy từ shell nếu có, nếu không thì sinh ngẫu nhiên. Không in giá trị |
| `ports.sh` | Mongo 27130, AI 5940, Core 3941, Planning 3942, Admin 3943 (proxy **3940**), Web 3953 (proxy **3950**). DB `gastro_core_test`/`gastro_planning_test` |
| `up.sh` / `down.sh [--wipe]` / `status.sh` | bật/tắt stack. Mongo container `gw-demo-mongo` dùng volume `gw-demo-mongo-data`. AI container `gw-demo-ai` (bỏ qua nếu thiếu image). Core/Planning chạy node từ `dist`. 2 `next start` + 2 proxy |
| `start-node.sh core\|planning` | (re)start service; restart Core cũng reset limiter đăng nhập |
| `proxy.mjs` | thay Nginx: `/api/v1/itineraries*` → Planning, `/api/*` → Core, còn lại → Next (cùng origin, không cần CORS) |
| `seed.sh [--reset]` | `seed:demo --env=local --apply`, rồi `seed:demo-accounts --apply` |
| `tests/api_test.py` | kiểm thử API (mục 3.6) |

Không dùng port 8080, không đụng container `gastrowise-*`. Lưu ý: nếu không đặt `NEXT_PUBLIC_API_GATEWAY_URL`, Web User mặc định gọi `localhost:8080`, tức stack `gastrowise-*` của người dùng.

### 3.5 Chạy thật

- `up.sh`: Core 200, Planning 200, Admin qua proxy 200, Web qua proxy 200; AI **không chạy** (chưa có image).
- Dry-run seed accounts: 11 tài khoản `create`, dự kiến 5 quán / 12 món / 10 review.
- `seed.sh` lần 1:
  - `seed:demo` chèn đủ 30 quán, 120 món, 12 user, 120 review, 24 favorites, 12 taste DNA, 60 interactions, 12 lộ trình (`verified_unchanged`);
  - accounts: 11 `create/set`, 5/12/10 written.
- `seed.sh` lần 2: `seed:demo` bỏ qua tất cả; accounts 11 `unchanged/keep`, written 0. **Idempotent: PASS**.
- `seed:demo` in `◇ injected env (0) from .env` ra stdout: dotenv không tìm thấy `.env` trong worktree, 0 biến được nạp. `seed.sh` đã lọc dòng này.

### 3.6 Kiểm thử API (dở)

`tests/api_test.py` gồm các phần:
- auth: đăng nhập 8 tài khoản; claim JWT; profile và permissions; sai mật khẩu; email không tồn tại; token hỏng, hết hạn, sai secret, sai audience; role giả trong claim; refresh rotation và replay; logout; register có `role` trong body; limiter;
- ma trận RBAC: 10 endpoint × 8 vai + anon;
- cấp/thu quyền có hiệu lực ngay; admin không tự cấp quyền hay tự nâng vai;
- owner isolation: quán, món, review, `ownerId` giả, sửa/xoá chéo, pin/feature, key thừa, review ẩn;
- moderation theo quyền; lộ dữ liệu qua `/reviews/all`;
- luồng user: danh sách, chi tiết, quán pending, favorites, `/favorites/top`, viết, xoá và review trùng.

Lần chạy:
1. Dừng ở bước đăng nhập thứ 11 với **429**: limiter đếm theo IP, kể cả lần thành công.
2. Đã sửa script để restart Core (`reset_limiter`) giữa các nhóm đăng nhập. Lần chạy này **bị người dùng dừng**, không có file `logs/api-results.json`.

**Chưa có kết quả nào của bộ test này được dùng làm bằng chứng.**

## 4. Phát hiện

| # | Phát hiện | Bằng chứng | Mức |
|---|---|---|---|
| F1 | Limiter đăng nhập 10 lần/15 phút **mỗi IP**, tính cả lần thành công. Demo đổi qua lại 8 vai trên một máy sẽ bị 429 ở lần thứ 11 | **chạy thật** (429), code `auth-rate-limit.guard.ts` | non-blocker (demo); cách xử lý: restart Core local |
| F2 | `GET /reviews/all` **không có guard**, nhận `?status=hidden`, có thể trả review bị ẩn cho người chưa đăng nhập | chỉ đọc code (`reviews.controller.ts`, `getAllReviews`) | **cần xác minh**, có thể là lỗi bảo mật |
| F3 | Tạo review khi AI lỗi: gán `aiSentimentLabel: 'NEUTRAL'`, `score 0.5` (nhãn giả) | chỉ đọc code (`reviews.service.ts` ~dòng 180) | cần xác minh khi AI tắt/bật |
| F4 | `generateFallbackReviews` vẫn còn trên `main` (review giả khi quán chưa có review) | chỉ đọc code (`reviews.service.ts:291,315`) | đã biết (Q30) |
| F5 | Không có bootstrap super_admin; schema không nhận `restaurant_owner` | đọc code | thông tin; seed mới đã xử lý cho local |
| F6 | `seed-demo.ts` hardcode mật khẩu cho 12 user demo, có chế độ Atlas staging | đọc code | non-blocker cho local; rủi ro nếu seed lên staging |
| F7 | Logout không vô hiệu access token (hết hạn sau 1 ngày) | đọc code; test viết sẵn nhưng chưa chạy | thông tin / rủi ro thấp |
| F8 | Image AI kéo các wheel NVIDIA CUDA trên linux/aarch64 (vài GB), build lâu | log `docker build` | non-blocker; có thể ghim torch CPU (task AI riêng) |
| F9 | Web User mặc định gọi `localhost:8080` khi thiếu env | `src/lib/api/config.ts` | thông tin (bẫy khi chạy song song 2 stack) |

## 5. Chưa làm

1. Chạy lại `tests/api_test.py` và sửa kỳ vọng nếu cần. Nhiều kỳ vọng đặt theo code, chưa qua chạy thật: ví dụ shape response của `/admin/owner/reviews` và `/favorites/top`; `/admin/menu-items` của owner_a trả 7 món.
2. Kiểm thử giao diện Admin FE theo 7 vai (sidebar, route guard, Dashboard, AI Insights, Reviews, Owner Reviews). Có thể tận dụng `wt-admin-rbac/.temp/owner-reviews-e2e/ui_e2e.mjs` (Edge CDP).
3. Kiểm thử giao diện User FE với `user_demo`.
4. Mobile: kiểm tra đăng nhập và tương thích API (chưa làm gì ngoài `npm ci`).
5. Build xong image AI, rồi kiểm thử Recommendation, Food Prediction (`/restaurants/search-by-image`), Weather (`/restaurants/weather-recommend`, gọi Open-Meteo công khai), Copilot (`/restaurants/chat`), quét sentiment, lộ trình (`POST /itineraries/generate`). "AI Nutrition": chưa xác định endpoint (Mobile "AI Nutri" là mô phỏng, Q41).
6. Viết tài liệu hướng dẫn chạy local và tài khoản demo trong repo BE (không ghi mật khẩu); commit `[feat]: thien add local demo accounts seeding`; push; PR (không merge).
7. Báo cáo cuối kèm danh sách lỗi blocker/non-blocker và kết luận có đủ điều kiện deploy hay không.

## 6. Trạng thái để lại

- Stack demo **đã tắt** (`down.sh`, không `--wipe`). Volume `gw-demo-mongo-data` **còn**, chứa dữ liệu đã seed. Không còn container `gw-demo-*`, không còn tiến trình node/next/proxy của stack demo. Build AI đã dừng.
- Container `gastrowise-*` của người dùng không bị đụng (vẫn chạy, không phải do Claude bật).
- `.local-demo/env.sh` (0600) và `logs/` có trên máy. `logs/core.log` là log ứng dụng, không chứa mật khẩu.
- Nhánh BE `feat/local-demo-accounts` chỉ có ở local, **chưa commit** (GitHub 404).
- Thư mục `run/` (pid) đã dọn.

## 7. Phân loại

- Seed tài khoản demo (code + unit + chạy thật idempotent): **PASS WITH CONDITIONS**. Chưa commit/PR; chưa có tài liệu trong repo.
- Kiểm thử đăng nhập và phân quyền (API/UI), User FE, Mobile, AI: **PARTIAL / chưa có bằng chứng**.
- Toàn task: **PARTIAL**. Chưa đủ điều kiện kết luận có thể deploy online.
