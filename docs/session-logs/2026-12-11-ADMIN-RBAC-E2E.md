# Nhật ký phiên: E2E Admin FE Granular RBAC + Owner Reviews (2026-12-11, phiên 24)

Phiên trước: `docs/session-logs/2026-12-11-OWNER-REVIEWS-REAL-ANALYTICS.md` (phiên 23).

Tóm tắt:
- Phiên gồm 3 phần: khôi phục (chỉ đọc), hoàn tất E2E cho Admin FE theo yêu cầu người dùng, rồi bàn giao.
- **Không sửa dòng code nào của Admin FE**, vì code đã xong ở phiên 22–23. Việc duy nhất là kiểm thử thật cho đến khi đạt.
- Kết quả:
  - E2E API: pha rỗng 5/5, pha đầy đủ 46/46;
  - E2E giao diện Microsoft Edge headless: pha rỗng 51/51, pha đầy đủ 63/63;
  - tsc 0, unit 169/169, lint 0 lỗi/10 cảnh báo, build OK.
- Code Admin FE **vẫn chưa commit, chưa push, chưa có PR**. Đang chờ người dùng xác nhận Q82.
- **Phần 2 (mục 10):** sau khi người dùng merge BE #54 + #55, đã xác nhận tương thích (tree BE `main` trùng bản gộp E2E), gộp thành `510ac8e`, push và mở Admin FE PR #7 (CI xanh, chưa merge). BE `main` CI đỏ vì spec cũ của #55.

## 1. Khôi phục (chỉ đọc)

- **GitHub:** giống hệt bàn giao `653620c`. Không có merge, review hay comment mới.
  - `main`: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
  - BE #54 (`1b3c9f4`) và #55 (`9679133`): MERGEABLE/CLEAN, CI 4/4 SUCCESS, 0 review, 0 comment.
  - Docs #4–#8 mở, 0 comment. AI #6 draft.
  - Nhánh Admin `feat/granular-admin-permissions` trên GitHub: 404 (chưa push).
- **`wt-admin-rbac`:** HEAD `d2241ba` + 17 mục chưa commit (7 `M`, 10 `??`).
  - `git diff` trùng từng byte với `.temp/rbac-wip/s23/tracked.patch`.
  - Mọi file `??` trùng với `.temp/rbac-wip/s23/untracked.tgz` (so bằng `cmp`).
  - `npx tsc --noEmit` 0 lỗi, `npm test` 169/169.
- **Repo khác:** 5 clone chính và các worktree khác đều sạch. `wt-fe-card-redesign` chỉ có symlink `node_modules`, đã biết từ trước.
- **Container:** các container `gastrowise-*` đang chạy. Không phải do Claude bật, và Claude không đụng tới.
- **Backup MongoDB theo lịch của BE:** lần chạy gần nhất (2026-12-10 08:04 UTC) vẫn thất bại.

## 2. Người dùng giao task

Tiếp tục "Granular Admin RBAC" trong `wt-admin-rbac`. Q70–Q73 nhắc lại đúng như đã chốt ở phiên 22. Kiểm thử bắt buộc: tsc, unit, ESLint, build, E2E 4 vai với #54 + #55, Edge headless.

Đối chiếu từng đầu việc 1–7 của yêu cầu với code: cả 7 đã có từ phiên 22–23, nên không làm lại. Riêng contract #55 được xác nhận bằng chạy thật (mục 4), không chỉ đọc code.

## 3. Cách chạy E2E (đã thực hiện)

Toàn bộ chạy trong `wt-admin-rbac/.temp/owner-reviews-e2e/` (gitignored):

1. `NEXT_PUBLIC_API_URL=http://127.0.0.1:3930/api/v1 npm run build` (Admin FE, 17 trang).
2. `zsh make-env.sh && zsh up.sh`.
   - Secret sinh ngẫu nhiên vào `env.sh` (quyền 600).
   - Mongo Docker riêng `gw-owner-e2e-mongo` :27121.
   - Core :3931 và Planning :3932 chạy từ `wt-be-e2e-rbac-owner/dist` (bản gộp local #54 + #55, `f8400e2`). FE :3933, proxy :3930.
3. `python3 -I run_api.py seed`, sau đó `restart-core.sh` và `empty` (5/5).
4. `restart-core.sh` rồi `node ui_e2e.mjs empty`.
   - Lần đầu 49/50. Lỗi duy nhất: kỳ vọng sidebar của adminNone có `/settings`.
   - Đối chiếu `AdminLayout.tsx`: `/settings` **chưa bao giờ** là mục sidebar, kể cả trên `main` `2ae18ed`; trang chỉ mở qua URL. Vậy kỳ vọng ghi ở log phiên 23, mục 6.3 bị sai, code không lỗi.
   - Đã sửa kỳ vọng trong script và thêm kiểm tra "mở `/settings` qua URL". Chạy lại được 51/51.
5. `run_api.py fill`, sau đó `restart-core.sh` và `full` (46/46).
6. `restart-core.sh` rồi `node ui_e2e.mjs full` (63/63).
7. `zsh down.sh`, xoá `env.sh`, `seed.json` và `*.log`.
   - Kiểm tra lại: không còn container `gw-owner-*`, cổng 3930–3934 trống.
   - Trước khi xoá, log chỉ khớp chữ "password" ở tên route (`reset-password`); không có token hay secret.
8. `npm run build` lại không đặt `NEXT_PUBLIC_API_URL`. Kiểm tra `.next/static` không còn chuỗi `127.0.0.1:3930`.

`restart-core.sh` được chạy trước mỗi pha vì Core giới hạn 10 lần đăng nhập/15 phút/IP.

Script mới `ui_e2e.mjs`:
- Node 26, không thêm thư viện. Mở Edge bằng `--headless=new --remote-debugging-port=9334` với profile tạm trong scratchpad, xoá sau khi chạy.
- Mỗi vai có `BrowserContext` riêng. Đăng nhập qua API rồi ghi `gastrowise_admin_access_token` và `gastrowise_admin_user` vào localStorage. Layout tự gọi lại `/auth/profile`.
- CSV được lấy bằng cách bọc `URL.createObjectURL` để đọc Blob; download bị chặn.
- Ảnh chụp và CSV lưu trong `ui-empty/` và `ui-full/` (30 ảnh, 2 CSV mỗi pha, `results-ui.json`).

Fixture (8 tài khoản, 3 quán, 6 review, lượt lưu, 4 lộ trình) chỉ nằm trong container tạm, là dữ liệu kiểm thử chứ không phải dữ liệu sản phẩm. Container đã xoá.

## 4. Kết quả API (pha đầy đủ 46/46, pha rỗng 5/5)

| Vai | Kết quả | Nội dung chính |
|---|---|---|
| ownerA | 23/23 | Thấy đúng 4 review của A và A2, gồm `hidden` và `pending`, không lộ review của B. `status=hidden` chỉ trả review ẩn của mình. `restaurantId` của B bị 403. `ownerId` giả bị bỏ qua. Ghim/bỏ ghim, nổi bật/bỏ nổi bật đều 200. `status`, key lạ hoặc body rỗng đều 400. Review của B bị 403, review không tồn tại 404. `PATCH /reviews/:id` (bỏ ẩn) 403, `DELETE` 403, `/admin/reviews` 403. Review ẩn vẫn `hidden` sau mọi thao tác. |
| ownerB | 1/1 | Chỉ thấy 2 review của B |
| super, adminFull, adminNone, userA | 2/2, 3/3, 7/7, 2/2 | GET và PATCH endpoint owner đều 403. adminNone bị 403 ở `/admin/reviews`, `/admin/restaurants`, `/users`, `/itineraries/all`, `/contacts`. adminFull lấy được 4 lộ trình. |
| ẩn danh | 1/1 | 401 |
| adminAnalytics | 5/5 (+4/4 pha rỗng) | `/admin/reviews`, `/itineraries/all`, `/admin/restaurants` đều 403. `/reviews/stats` thật: 6 review, 2 ẩn. `/favorites/top` thật: A = 2, B = 1. |
| adminReviews | 2/2 | `/admin/reviews` 200 (6 review). Kiểm duyệt bị 403. |

Hai dòng "BE gap" đã biết vẫn đúng như mô tả (kiểm thử ghi nhận, không tính là lỗi FE):
- `/reviews/stats` và `/favorites/top` trả số bịa khi chưa có dữ liệu;
- #55 nhận "nổi bật" cho review bị ẩn (200).

## 5. Kết quả giao diện Edge headless

| Vai | Pha rỗng | Pha đầy đủ | Nội dung chính |
|---|---|---|---|
| super_admin | 12/12 | 12/12 | Sidebar có `/reviews`, `/users`, không có `/owner-reviews`. Mở `/owner-reviews` thấy "Truy Cập Bị Từ Chối", câu "chỉ dành cho Chủ nhà hàng". `/reviews` mở được. Dashboard và AI Insights không có chuỗi giả. Biểu đồ lộ trình thật. CSV: rỗng ghi "Chưa có đánh giá nào" (không có 85 hay 4.8), đầy đủ ghi `Tổng số đánh giá,6` và `"1. E2E Quán A, Q1",2`. |
| ownerA | 7/7 | 16/16 | Sidebar có `/owner-reviews`, `/restaurants`, `/menu`, không có `/reviews`, `/users`. Mở `/reviews`, `/users` bằng URL bị chặn. `/owner-reviews` có 4 dòng (pha rỗng: trạng thái rỗng). Dòng ẩn có `owner-review-readonly` và 0 nút. Không dòng nào có nút Ẩn/Xoá/Duyệt. Nổi bật, bỏ nổi bật, ghim, bỏ ghim bấm được và trạng thái cập nhật. Lọc "Đã bị ẩn" còn 1 dòng. Bộ lọc quán chỉ có A, A2. Không thấy chữ nào của quán B. |
| ownerB | 1/1 | 1/1 | Chỉ 2 review của B (pha rỗng: 0) |
| admin + `analytics.read` | 12/12 | 13/13 | Có hàng sentiment và biểu đồ tròn, không có danh sách review hay tên người viết. Biểu đồ lộ trình báo "Cần quyền itineraries.read". AI Insights: số quán "Cần quyền restaurants.read" (cả trong CSV), tổng review 6. `/reviews`, `/owner-reviews` bị chặn. |
| admin + `reviews.read` | 6/6 | 8/8 | Không có hàng sentiment. Danh sách "Đánh giá gần nhất" có tên thật (Khách A1). AI Insights hiện banner `ai-insights-no-access`. `/reviews` mở được, không có nút kiểm duyệt. `/owner-reviews` bị chặn. |
| admin không quyền | 10/10 | 10/10 | Sidebar chỉ `/` và `/ai-insights`. Banner `dashboard-no-widgets`. `/settings` mở được qua URL. `/reviews`, `/users`, `/restaurants`, `/itineraries`, `/owner-reviews`, `/data-quality` đều bị chặn. |
| user | 3/3 | 3/3 | Màn chặn theo vai trò ở `/`, `/owner-reviews`, `/reviews` |

Chuỗi giả được kiểm tra trên Dashboard, AI Insights và CSV, không chuỗi nào còn xuất hiện:
- `+28.4%`, `+24.5%`, `89%`, `95%`, `75%`, `40%`, `+18%`, `GMV`, `+12 quán mới`;
- `Lẩu Thái`, `Tomyum`, `Lượt đặt bàn`, `picsum`, `TP. Hồ Chí Minh`, `12 đánh giá tiêu cực`, `Đang tăng trưởng ổn định`;
- riêng pha rỗng thêm `85%`, `4.8`, `24/21/18 lượt`.

CSV pha đầy đủ khớp fixture: 6 review (3 tích cực / 1 trung tính / 2 tiêu cực), 50% / 33%, điểm trung bình 3.2 (19/6), nổi bật 0, ẩn 2.

Đã xem bằng mắt ảnh `ownerA-owner-reviews.png` và `super-dashboard.png`:
- biểu đồ lộ trình có 2 lượt ngày 11/12 và 1 lượt ngày 08/12; lượt 30 ngày trước nằm ngoài khung 7 ngày nên không hiện;
- biểu đồ tròn đúng tỉ lệ 3/1/2;
- review ẩn chỉ hiện "Quản trị viên đã ẩn đánh giá này. Bạn chỉ được xem."

## 6. Kiểm chứng tĩnh (sau khi build lại bình thường)

| Lệnh (trong `wt-admin-rbac`) | Kết quả |
|---|---|
| `npx tsc --noEmit` | 0 lỗi |
| `npm test` | 169/169 |
| `npm run lint` | 0 lỗi, 10 cảnh báo (có từ trước: `<img>`, `exhaustive-deps`) |
| `npm run build` | OK, 17 trang |

## 7. Phân loại

- Admin FE Granular RBAC + Owner Reviews + Real Analytics: **PASS WITH CONDITIONS**. Các điều kiện còn lại:
  - chưa commit, push hay mở PR (chờ Q82);
  - phụ thuộc BE #54 và #55, cả hai chưa merge;
  - các điểm BE ở log phiên 23, mục 7 vẫn còn;
  - chưa kiểm thử trên môi trường deploy hay dữ liệu thật;
  - Q74–Q78 vẫn đang dùng phương án Claude tạm chọn.

## 8. Sao lưu và trạng thái để lại

- `wt-admin-rbac`: HEAD `d2241ba`, 17 mục chưa commit, nội dung không đổi so với phiên 23.
- Sao lưu mới `wt-admin-rbac/.temp/rbac-wip/s24/`, gồm:
  - `tracked.patch` (trùng s23);
  - `untracked.tgz`;
  - `owner-reviews-e2e-kit.tgz` (bộ E2E kèm `ui_e2e.mjs`, ảnh chụp, CSV, kết quả; không có `env.sh` hay `seed.json`).
- `wt-be-e2e-rbac-owner` (detached `f8400e2`, đã build) được giữ lại để chạy lại E2E. Việc xoá chờ Q83.
- Bộ E2E chỉ có ở local trong `.temp`: mất worktree là mất script. Q85 hỏi có đưa vào repo không.

## 9. Việc tiếp theo

Xem mục 17 của `HANDOFF_SESSION.md` (bắt đầu nhanh phiên 25).

## 10. Phần 2: sau khi BE #54, #55 merge, Admin FE push và mở PR #7

Người dùng merge BE #54 (merge commit `4f0dd6a`, 08:08:30 UTC) và #55 (`d14aa27`, 08:08:47 UTC), rồi giao: xác nhận merge, đối chiếu contract với BE `main`, kiểm tra lại, gộp commit, push, mở PR (không merge, không force push, không đổi repo khác, không đưa `.temp`, secret hay fixture vào commit; nếu contract không tương thích thì dừng).

### 10.1 Tương thích với BE `main`

- Head được merge đúng là head đã chạy E2E: #54 `1b3c9f4`, #55 `9679133`.
- Tree của BE `main` `d14aa27` là `10474a6…`, **trùng** tree của bản gộp local `f8400e2` (so qua `gh api …/git/commits`, không fetch). Vậy E2E của phần 1 (API 46/46, Edge 63/63) đã chạy đúng trên code backend hiện ở `main`.
- Đối chiếu tĩnh từng endpoint Admin FE gọi với decorator route trên tree đó, tất cả đều có:
  - `/admin/{restaurants,menu-items,reviews,permissions}`, `GET/PATCH /admin/owner/reviews[/:id]`;
  - `PATCH /users/:id/permissions`, `GET/PATCH/DELETE /users/:id`;
  - `POST /restaurants/data-quality/validate`, `GET /restaurants/admin/review-queue`, `PATCH /restaurants/:id/review`, `GET /restaurants/:id/review-history`;
  - `/reviews/stats`, `/favorites/top`, `/itineraries/all`, `/auth/profile`, cùng các CRUD cũ.

  Kết luận: không có chỗ không tương thích, không sửa code.
- **CI của BE `main` `d14aa27`: failure** (run 48742238596): 637/638. Test fail là `owner-reviews.spec.ts` "admin keeps using the existing review moderation API", đúng như phiên 23 dự đoán. Đây là lỗi của test: sau #54, admin cần `reviews.moderate`, nên 403 là đúng. Không sửa (người dùng cấm đổi repo khác). Merge commit trước đó, `4f0dd6a` (#54), CI success.

### 10.2 Gộp commit và PR

- Kiểm tra trước: `git diff` trùng `.temp/rbac-wip/s24/tracked.patch`; tsc 0; test 169/169; lint 0E/10W; `npm run build` OK; `.next/static` không có `127.0.0.1:3930`.
- `git reset --soft 2ae18ed`, rồi `git add` đúng 17 mục (không `git add .`). Index gồm 30 file (2 commit WIP cộng 17 mục); không có `.temp`, `node_modules`, env hay fixture; quét diff không thấy secret.
  - Trước khi reset, tạm tạo nhánh local `backup-wip-s24-d2241ba` để giữ `d2241ba`. Đã xoá sau khi xác minh (`d2241ba` vẫn còn trong reflog và `.temp/rbac-wip/patches/`).
- Commit **`510ac8e`** `[feat]: thien implement granular admin permissions`, cha là `2ae18ed`.
  - Xác minh: 7 file sửa trùng patch s24, 10 file mới trùng từng byte bản sao lưu.
  - Chạy lại trên commit: tsc 0, test 169/169.
- Push nhánh lần đầu qua `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git` (không force). Remote head `510ac8e`.
- **Admin FE PR #7:** https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7
  - Mở dạng Ready, vì BE đã merge (Q86 coi như đã giải quyết).
  - Nội dung PR: tóm tắt, bảng kiểm thử, các điểm BE còn thiếu, thứ tự deploy.
  - CI: "Lint, Typecheck, Test & Build" success (push và pull_request), Vercel success, Vercel Preview Comments success. `mergeStateStatus` CLEAN, 0 review. Comment duy nhất là của bot Vercel.
  - **Chưa merge.**

### 10.3 Phân loại sau phần 2

- Admin FE Granular RBAC + Owner Reviews + Real Analytics: **PASS WITH CONDITIONS** (PR #7 mở, CI xanh). Điều kiện:
  - chờ người dùng review và merge;
  - chưa kiểm thử trên bản deploy (Vercel Preview build đạt nhưng chưa chạy luồng thật với BE deploy);
  - Super Admin phải tự cấp quyền sau khi deploy (không có quyền mặc định);
  - Q74–Q78 dùng phương án tạm.
- BE `main`: **CI đỏ** vì spec của #55 (cần PR BE riêng, Q80/Q87).

### 10.4 Trạng thái để lại

- `wt-admin-rbac`: nhánh `feat/granular-admin-permissions` = `510ac8e`, sạch, đã push.
- `.temp/rbac-wip/{s22,s23,s24,patches}` và bộ E2E vẫn còn (gitignored).
- `wt-be-e2e-rbac-owner` (detached `f8400e2`, tree trùng BE `main`) vẫn giữ lại, chờ Q83.
