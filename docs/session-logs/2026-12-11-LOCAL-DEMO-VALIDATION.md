# Phiên 26 (2026-12-11): Local Demo Accounts & Full Role Validation, phần kiểm thử

Trạng thái: **PASS WITH CONDITIONS**.
- Đã kiểm thử đủ 7 mục của người dùng trên DB local riêng.
- Mở 3 PR, không merge.
- Còn các lỗi cần người dùng quyết định (mục 6).

Không có secret nào trong tài liệu này. Mật khẩu demo do người dùng đặt, chỉ nằm trong biến `GASTROWISE_DEMO_PASSWORD` (file `~/.config/gastrowise/demo-password.env`, 0600, ngoài mọi repo).

## 1. Khôi phục

- **GitHub không đổi** từ phiên 25: `main` BE `d14aa27` (CI đỏ, Q87), Admin `003aee2`, FE `d9d6c90`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. PR mở: AI #6 (draft), Docs #4–#8.
- **Handoff trên GitHub cũ.** Docs #5 trên GitHub là `2a501d0`. Commit `2f75249` (bàn giao phiên 25) chỉ có ở local, phiên này được push cùng.
- **WIP seed khớp sao lưu.** WIP trong `wt-be-demo-accounts` trùng từng byte với `.temp/demo-accounts-wip/s25`; jest seeding 21/21.
- **Các clone chính** đứng ở nhánh cũ, nhưng HEAD đều đã có trên GitHub: không có gì chưa push.

## 2. Mật khẩu demo

- **Ban đầu:** `GASTROWISE_DEMO_PASSWORD` chưa có trong shell. `.local-demo/env.sh` của phiên 25 chứa mật khẩu do Claude **tự sinh**, trái yêu cầu mới.
  - Đã xoá dòng đó khỏi `env.sh`.
  - `make-env.sh` không sinh mật khẩu nữa.
  - Script mới `demo-password.sh` đọc biến từ shell hoặc từ file riêng; thiếu thì dừng, không có giá trị dự phòng.
- **Người dùng đưa mật khẩu trong chat** (dài 12 ký tự). Claude lưu vào file 0600 nói trên, không in lại ở đâu.
  - Nên đổi sang mật khẩu khác nếu giá trị này từng dùng cho tài khoản thật, vì nó đã nằm trong lịch sử hội thoại.
- **Quét các worktree, bộ chạy và tài liệu:** không file nào chứa mật khẩu.

## 3. Kết quả kiểm thử (DB local `gastro_core_test` trên `127.0.0.1:27130`, không Atlas)

### 3.1 Seed tài khoản: PASS
- `seed.sh` lần 1: 11 tài khoản `update/rotate` (hash đổi sang mật khẩu của người dùng).
- Lần 2: 11 `unchanged/keep`, written 0.
- `seed.sh --reset` khôi phục đúng 5 quán, 12 món, 10 review demo.

### 3.2 API (`tests/api_test.py`), mỗi lần chạy xong đều `seed.sh --reset`

| Phần | `main` d14aa27 | BE PR #56 |
|---|---|---|
| auth: đăng nhập 8 vai, claim JWT (role, iss/aud, hạn 1 ngày), profile/permissions, token hỏng/hết hạn/sai secret/sai audience, role giả trong claim, refresh rotation/replay, logout, register có role, limiter | 82/83 | 82/83 |
| ma trận RBAC 10 endpoint × 8 vai + anon, cấp/thu quyền có hiệu lực ngay với cùng token, admin không tự nâng quyền | **103/103** | **103/103** |
| cô lập owner A/B (quán, món, review, `ownerId` giả, sửa/xoá chéo, pin/feature, key thừa) | 24/25 | 24/25 |
| moderation theo quyền | 5/6 | **6/6** |
| lộ dữ liệu | 1/2 | **2/2** |
| luồng user (danh sách, chi tiết, quán pending, favorites, `/favorites/top` số thật, viết/xoá/trùng review) | 11/14 | 13/14 |
| **Tổng** | **226/233** | **230/233** |

Sửa script trước khi lấy số (lỗi của script, không phải của sản phẩm):
- **So sánh danh sách sai:** `check()` coi danh sách kỳ vọng là tập giá trị chấp nhận.
- **Số review owner_b sai:** kỳ vọng 3, thực tế 4 (B1 có 2 active + 1 hidden, B2 có 1).
- **Sai trường favorites:** `/favorites/toggle` nhận `restaurant_id` (Web/Mobile đều gửi thế).
- **Xoá nhầm dữ liệu seed:** kiểm thử "user không xoá được review người khác" chọn nhầm review do chính `user_demo` viết, nhận cả 200, và xoá mất một review seed.
  - Đã đổi sang chọn review của người khác, chỉ nhận 403.
  - Dữ liệu được khôi phục bằng `--reset`.

**Không nới kỳ vọng bảo mật nào.**

### 3.3 Ẩn danh (`tests/anon_test.py`)
- `main`: **13/20**.
- PR #56: **20/20**.

### 3.4 Admin FE (`tests/ui_admin.mjs`, Edge headless, Admin `main` 003aee2): 79/79

Phạm vi:
- đăng nhập qua form;
- 7 vai và anon: sidebar, chặn URL trực tiếp, widget theo quyền;
- không có chuỗi số liệu giả;
- owner A thấy 6 review, owner B thấy 4 (gồm cả hidden và pending), không thấy chéo;
- không có nút kiểm duyệt.

Lần 1 đạt 76/79; 3 FAIL đều do script:
- "Tomyum" là tên quán demo có thật trong DB;
- trang `/reviews` có dữ liệu, nhưng script chỉ đọc 200 ký tự đầu.

### 3.5 User FE (`tests/ui_user.mjs`, `user_demo`, đăng nhập qua form)
- **FE `main` + BE `main`: 17/21.**
  - Lỗi thật: review ẩn và chờ duyệt hiện trên trang quán A1; ảnh `picsum`/`unsplash` giả.
  - 2 FAIL do script: phân trang ở `/explore`; regex "500" khớp chữ "500k".
- **FE PR #18 + BE PR #56: 24/24.**

### 3.6 AI và Planning (`tests/ai_test.py`; image `gw-demo-ai:9932854` build từ AI `main`): 31/35

| Luồng | AI bật | AI tắt |
|---|---|---|
| Recommendation `/restaurants/recommended` | 200, 10 quán có thật, đều công khai | 200, `degraded: true`, `fallbackSource: "nearby"` (trung thực) |
| Weather `/restaurants/weather-recommend` (gọi Open-Meteo công khai) | 200, quán có thật | 503 |
| Copilot `/restaurants/chat` | 201, có `intent`/`entities`; **hỏi "phở" lại trả Bún Chả, Sushi, Tomyum, Bún Riêu** kèm câu "rất phù hợp" | 201 `degraded`, nhưng ghi **"chưa có dữ liệu về món…"** (che nguyên nhân thật) |
| Food Prediction + Nutrition `/restaurants/search-by-image` (ảnh có nhãn của repo AI) | Bánh Mì → "Bánh Mì" 0.78 ✓; **Phở → "Bun" 0.56 `isConfident: true`** ✗; có `nutrition` (bảng theo món) | 503 |
| Sentiment khi tạo review | AI nhận request, nhãn NEGATIVE ✓ | **nhãn NEGATIVE 0.2 từ luật từ khoá, lưu như nhãn AI** (F3) |
| Planning `/itineraries/generate` | 201, 2 điểm dừng có thật, `optimizedBy: Gastronomic Progression Heuristic` | 201, `optimizedBy: Gastronomic Greedy Fallback` |
| Favorites | (mục 3.2) toggle và `/favorites/top` số thật: PASS | |

- **"AI Nutrition" (Q95):** Web `/ai-nutri` dùng trường `nutrition` của `search-by-image`, nên không cần endpoint riêng. Mobile `ai-nutri.tsx` vẫn là danh sách viết cứng (Q41).
- **AI nạp cả quán pending:** AI nạp 35/35 quán, gồm cả A3 đang pending (`mongo.py` dùng `find({})`). Lần này A3 không xuất hiện trong kết quả nào, nhưng rủi ro vẫn còn.

### 3.7 Mobile
- **Tương thích PR #56:** lệnh gọi review và món đều có `.catch(() => ({ data: [] }))`.
- **Đăng nhập:** hợp đồng `accessToken` + `user` khớp BE.
- **Test:** `npm test` 56/56.
- Chưa chạy trên thiết bị hay Expo (không cần cho thay đổi API này).

## 4. PR đã mở (không merge)

| PR | Nhánh / commit | Nội dung | Kiểm chứng | CI |
|---|---|---|---|---|
| [BE #56](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/56) | `fix/public-review-visibility` `000701c` (worktree `wt-be-review-visibility`) | endpoint review công khai chỉ trả review không hidden/pending, bỏ qua `status` của client; `/reviews/all` bỏ review của quán ẩn và giới hạn `limit` 100; `/reviews/restaurant/:id` trả 404 cho quán không tồn tại/chưa xác minh và `[]` khi chưa có review; **xoá `generateFallbackReviews`**; `/admin/reviews` giữ mọi status. Không đổi guard, auth, schema | 14 test mới; `test:microservices` 651/652; ẩn danh 20/20; API 230/233 | đỏ, chỉ do spec Q87 |
| [BE #57](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/57) | `feat/local-demo-accounts` `03c0a93` | seed tài khoản demo + `docs/LOCAL-DEMO-ACCOUNTS.md`. Mật khẩu trong spec sinh ngẫu nhiên khi chạy | seeding 21/21; `test:microservices` 654/655 | đỏ, chỉ do spec Q87 |
| [FE #18](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/18) | `fix/honest-restaurant-detail` `e30cbae` (worktree `wt-fe-honest-detail`) | xem chi tiết bên dưới bảng | 18 test mới, `npm test` 68/68, tsc 0, lint 0E/23W (`main` 25W), build OK; UI 24/24 | **xanh** + Vercel |

Nội dung FE #18: trang chi tiết quán và thẻ quán không còn bịa dữ liệu.
- **Đã bỏ:** ảnh `picsum`/Unsplash; điểm `5.0`; giờ `08:00–22:00`; dòng "Đang mở cửa" viết cứng; 5 sao và ngày hôm nay cho review thiếu dữ liệu.
- **Đã sửa:** "(0 đánh giá)" do không truyền `reviewCount`.
- **Khung "AI tổng hợp":** bỏ phần ưu điểm/lưu ý viết cứng; chỉ tính từ `aiSentimentLabel` thật.
- **Đổi nhãn:** "AI đề xuất" thành "Nổi bật".
- Helper mới `src/lib/utils/restaurantDetail.ts`.

Thứ tự merge đề xuất:
1. PR sửa spec Q87 (chưa có), để CI BE xanh.
2. BE #56.
3. FE #18 (cần #56 để ẩn review hidden/pending).
4. BE #57.

## 5. Bộ chạy local

Thư mục: `/Users/thin/Developer/Gastrowise/.local-demo/` (có `README.md`).

Thay đổi phiên này:
- **Mật khẩu:** thêm `demo-password.sh`; `env.sh` không còn mật khẩu.
- **Chọn bản build:** `ports.sh` nhận `BE_OVERRIDE` để chạy Core từ worktree khác.
- **Script kiểm thử mới:** `tests/anon_test.py`, `tests/ui_admin.mjs`, `tests/ui_user.mjs`, `tests/ai_test.py`.
- **Kết quả:** nằm trong `logs/`, gồm `*-results*.json`, ảnh chụp `ui-admin/`, `ui-user/`, `ui-user-fix-branches/`, và `ai-raw.json`.
- **Sao lưu** (không có `env.sh`): `wt-be-demo-accounts/.temp/demo-accounts-wip/s26/local-demo-kit.tgz`.

Trạng thái để lại:
- **Stack:** đã tắt (`down.sh`, không `--wipe`).
- **Còn giữ:** volume `gw-demo-mongo-data` và image `gw-demo-ai:9932854`.
- **Dữ liệu thử:** DB local còn vài tài khoản `probe-register-*@probe.gastrowise.test` do kiểm thử register tạo ra.
- **Không đụng** container `gastrowise-*`.

Lệnh:
```sh
cd /Users/thin/Developer/Gastrowise/.local-demo
./up.sh && ./seed.sh && ./status.sh        # Admin http://127.0.0.1:3940/login, Web http://127.0.0.1:3950
zsh -c 'source ./ports.sh; source ./env.sh; source ./demo-password.sh && python3 -I tests/api_test.py'
./seed.sh --reset; ./down.sh
```

## 6. Lỗi tồn tại

| # | Lỗi | Bằng chứng | Mức | Cần |
|---|---|---|---|---|
| B1 | **Đăng nhập lộ email nào đã đăng ký:** email không tồn tại trả `404 "User with email … not found"`, sai mật khẩu trả `401` | chạy thật (`api_test`, curl) | **blocker bảo mật trước deploy** | đổi auth: Q96 |
| B2 | Review công khai lộ hidden/pending + review bịa | chạy thật | blocker (đã sửa) | merge BE #56 |
| B3 | Trang quán Web bịa ảnh/điểm/giờ/tóm tắt AI | chạy thật | blocker dữ liệu trung thực (đã sửa) | merge FE #18 |
| B4 | CI BE `main` đỏ (`owner-reviews.spec.ts`) | CI | blocker quy trình | Q87 |
| N1 | Owner gắn nổi bật/ghim được review đang ẩn | chạy thật (200) | non-blocker | Q72 |
| N2 | AI tắt: nhãn sentiment theo từ khoá (điểm cố định 0.9/0.5/0.2) lưu như nhãn AI | chạy thật | non-blocker, sai sự thật | Q91 |
| N3 | Copilot trả quán không liên quan ("phở" → sushi) với câu "rất phù hợp" | chạy thật | non-blocker (chất lượng AI) | Q97 |
| N4 | Copilot khi AI tắt trả "chưa có dữ liệu về món…" | chạy thật | non-blocker | Q97 |
| N5 | Model ảnh nhận phở thành "Bun" (0.56) mà vẫn `isConfident: true` | chạy thật, 1 ảnh có nhãn | non-blocker | Q98 |
| N6 | AI nạp cả quán pending (`find({})`) | log AI 35/35 | rủi ro | đã biết |
| N7 | Mobile: Unsplash fallback, điểm mặc định 4.8, **số điện thoại giả `0912345678`** khi quán không có số, AI Nutri viết cứng | đọc code | non-blocker (số điện thoại giả nên sửa trước demo) | Q99 |
| N8 | Limiter đăng nhập tính cả lần thành công theo IP | chạy thật | non-blocker demo | Q92 |
| N9 | Footer Web hiện khóa i18n thô `footer.contact` | ảnh chụp | nhỏ | |
| N10 | `seed:demo` cho 30 quán catalog cùng ảnh Unsplash, cùng 4.5 (4) | DB | dữ liệu demo có ghi "(Demo)" | |
| N11 | BE mapper vẫn tự điền giá/giờ/điện thoại | đọc code (phiên 17) | đã biết | |

## 7. Kết luận deploy

Chưa nên deploy online cho tới khi:
1. merge BE #56 và FE #18;
2. sửa B1;
3. CI BE xanh (Q87).

Phân quyền (RBAC, cô lập owner, route guard Admin) đã có bằng chứng đầy đủ và đạt.

Bước chuyển sang deploy:
1. merge theo thứ tự ở mục 4;
2. xác minh Render chạy đúng commit BE `main` mới (cần quyền probe);
3. tạo super_admin production bằng cơ chế bootstrap an toàn: **hiện chưa có**, cần quyết định (Q100);
4. kiểm tra env production (`JWT_*`, `AUTH_ENCRYPTION_KEY`, `INTERNAL_*`, `AI_SERVICE_URL`);
5. chạy lại `anon_test.py` (chỉ đọc) trên staging.
