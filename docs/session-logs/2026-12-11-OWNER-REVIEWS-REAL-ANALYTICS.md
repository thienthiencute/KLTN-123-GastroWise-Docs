# Nhật ký phiên: Owner Reviews, Real Analytics và E2E cho Admin FE (2026-12-11, phiên 23)

Phiên 23 có các bước sau:
1. Khôi phục ngữ cảnh (chỉ đọc).
2. Người dùng giao lại task "Granular Admin RBAC: Owner Reviews + Real Analytics + E2E" (nối tiếp phiên 22, Q70–Q73 đã chốt).
3. Claude viết code Admin FE và unit test, chạy tsc, lint, build, rồi dựng stack E2E local với BE #54 + #55 gộp ở local.
4. Người dùng dừng phiên **giữa lúc chạy E2E** để bàn giao.

| Task | Trạng thái | Ghi chú |
|---|---|---|
| Code Admin FE (Owner Reviews, Q71, Q73) | **XONG, chưa commit** | trên `d2241ba` trong `wt-admin-rbac` |
| tsc / unit / lint / build | **PASS** | 0 lỗi / 169/169 / 0 lỗi, 10 cảnh báo / OK (17 trang) |
| E2E API, pha "rỗng" | **PASS 5/5** | xác nhận BE bịa số khi chưa có dữ liệu |
| E2E API, pha "đầy đủ" (owner scope, 4 vai) | **CHƯA CHẠY** | script đã viết (`run_api.py full`), chưa chạy |
| E2E giao diện Edge headless | **CHƯA VIẾT XONG / CHƯA CHẠY** | mới chốt danh sách kiểm tra (mục 6.3) |
| Tổng thể task | **PARTIAL** | không được push/PR cho tới khi E2E + Edge đạt |

## 1. Khôi phục (chỉ đọc)

- GitHub giống hệt bàn giao phiên 22 (`59179be`): không có merge, review hay comment mới.
- `main`: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- BE #54 (`1b3c9f4`) và #55 (`9679133`): CLEAN, CI xanh, 0 review.
- Nhánh Admin `feat/granular-admin-permissions` vẫn 404 trên GitHub.
- `wt-admin-rbac`: HEAD `d2241ba` + 9 mục chưa commit, đúng như bàn giao. tsc 0, test 124/127 (3 test luật route đỏ).
- Workflow backup MongoDB theo lịch của BE vẫn thất bại (lần gần nhất 2026-12-10 08:04 UTC).
- Q74–Q78 chưa được trả lời. Claude dùng các phương án đã đề xuất (mục 4) và ghi lại để người dùng xem.

## 2. Contract #55 (đọc lại trực tiếp ở `wt-be-owner-reviews` `9679133`, trùng head trên GitHub)

- `GET /admin/owner/reviews`: `@Roles('owner')`. Query `page`, `limit`, `search`, `status` (`all|active|hidden|pending`), `restaurantId`. **Có trả review `hidden`**, nên Q72 (owner đọc review bị ẩn) được BE đáp ứng ở phần đọc.
- `PATCH /admin/owner/reviews/:id`: chỉ `isFeatured` và `pinnedAt`. Key khác (kể cả `status`) trả 400. Quán không thuộc owner trả 403.
- Owner được xác định từ token (`Restaurant.ownerId`). Query `ownerId` bị bỏ qua.

## 3. Code đã viết (Admin FE, chưa commit)

Sao lưu: `wt-admin-rbac/.temp/rbac-wip/s23/` (`tracked.patch` + `untracked.tgz`), và bản đầu phiên ở `.temp/rbac-wip/s23-start/`.

| File | Loại | Nội dung |
|---|---|---|
| `src/app/owner-reviews/page.tsx` | mới | Trang owner:<br>- lọc trạng thái, quán (từ `/admin/restaurants`, BE giới hạn theo owner), tìm kiếm ≤ 100 ký tự, phân trang;<br>- badge "Đang hiển thị" / "Đã bị ẩn" / "Chờ duyệt", "Nổi bật", "Đã ghim";<br>- review `hidden`: không có nút, hiện "Quản trị viên đã ẩn đánh giá này. Bạn chỉ được xem.";<br>- Ghim/Bỏ ghim, Nổi bật/Bỏ nổi bật bằng `PATCH` một key;<br>- lỗi 403/404/400 qua `describeOwnerReviewError`;<br>- rỗng: phân biệt "chưa sở hữu quán", "không khớp bộ lọc", "chưa có đánh giá". |
| `src/shared/lib/insights.ts` | mới | Kiểu `Metric` (`loading/ok/empty/error/forbidden`).<br>Parser cho `/reviews/stats` (`totalReviews === 0` thì `empty`, bỏ 85/5/10% và 4.8 bịa) và `/favorites/top` (dãy `24, 21, 18…` thì `empty`, Q74).<br>`buildItineraryActivity` (đếm lộ trình theo ngày từ `created_at`, 7 ngày, Q75).<br>`parseListTotal` / `parseItineraryTotal` (không có tổng thì báo lỗi, không trả 0).<br>CSV: escape RFC 4180 + chặn công thức, `buildInsightsCsvRows` ghi trạng thái thay cho số. |
| `src/shared/components/ui/MetricState.tsx` | mới | `MetricValue` (giá trị hoặc "—"/skeleton) và `MetricNotice` (lý do: thiếu quyền, lỗi, rỗng). |
| `src/shared/lib/dashboard-access.ts` | sửa | Thêm `reviewStats` (= `analytics.read`, Q71) và `activity` (= `analytics.read` **và** `itineraries.read`). `reviews` chỉ còn cho danh sách review chi tiết. Bỏ `readListTotal` (từng trả 0 hoặc `data.length` khi phản hồi lỗi). |
| `src/app/page.tsx` (Dashboard) | viết lại | Mỗi số liệu là một `Metric`.<br>- Thẻ, hàng sentiment và biểu đồ tròn review theo `analytics.read`. Danh sách "Đánh giá gần đây" theo `reviews.read`, có ghi chú "nổi bật trước, sau đó mới nhất" vì BE sắp như vậy.<br>- Biểu đồ: chỉ còn "Lượt tạo Lộ trình AI (7 ngày qua)" từ `/itineraries/all`. Bỏ series đặt bàn. Thiếu `itineraries.read` thì báo "Cần quyền itineraries.read".<br>- Bỏ `activityChartData` cứng, `|| 1` của biểu đồ tròn, `picsum`, `diemTrungBinh || 5`, `'TP. Hồ Chí Minh'`, nhãn sai "reviews trong 5 gần nhất".<br>- Sửa `tenNguoiDung` thành `userName`. Review chưa có nhãn hiện "Chưa phân tích", không gán 😐.<br>- Có huỷ request khi unmount. |
| `src/app/ai-insights/page.tsx` | viết lại | Bỏ '+28.4%'/'+24.5%' GMV, '+12 quán mới', 'Lẩu Thái Tomyum…', thẻ cảnh báo ('12 đánh giá tiêu cực', '95%'), Smart Promo ('+18% GMV', '75%', '15%', nút "Kích hoạt chương trình ngay"), Weather ('40%').<br>Chỉ giữ số liệu thật: số quán (cần `restaurants.read`), tổng review và % tích cực, điểm trung bình, phân bố sentiment, số review nổi bật/bị ẩn, top quán được lưu.<br>CSV dùng `buildInsightsCsvRows`. Thêm nút "Tải lại". |
| `tsconfig.test.json` | sửa | Thêm `insights.ts` và `modules/owner-reviews/owner-reviews.ts`. |
| `src/shared/lib/__tests__/owner-reviews.test.ts` | mới | Query (không có `ownerId`, kẹp giá trị), parse chặt, quy tắc chỉ đọc, payload một key, thông báo lỗi. |
| `src/shared/lib/__tests__/insights.test.ts` | mới | Stats rỗng/bịa, favorites bịa, biểu đồ theo ngày local, tổng số, trạng thái, CSV (escape, không còn '89%', '15%', '85', '4.8', 'GMV', không có số 0 thay thế). |
| `src/shared/lib/__tests__/permissions.test.ts` | sửa | 3 test đỏ đã sửa (tách rule owner-only). Thêm 4 test cho `/owner-reviews`: chỉ owner; super_admin, admin đủ quyền và user đều bị chặn; owner không vào `/reviews`. |
| `src/shared/lib/__tests__/dashboard-access.test.ts` | sửa | Cập nhật theo `reviewStats` và `activity`. Thêm test "`analytics.read` không mở danh sách review" và "biểu đồ cần cả 2 quyền". |

Các file của phiên 22 (`permissions.ts`, `auth.ts`, `AdminLayout.tsx`, `modules/owner-reviews/owner-reviews.ts`, 4 file test helper) giữ nguyên, chỉ thêm test.

## 4. Quyết định Claude tạm chọn (Q74–Q78 chưa được trả lời)

- **Q74:** dò chữ ký `count = max(1, 24 − 3i)`. Khớp thì hiện "Chưa có lượt lưu quán nào". FE gọi `limit=5` để giảm khả năng trùng ngẫu nhiên với dữ liệu thật.
- **Q75:** giữ biểu đồ, chỉ đếm lộ trình theo `created_at`, cần thêm `itineraries.read`, bỏ hẳn series đặt bàn.
- **Q77:** FE không tự sắp xếp lại; chỉ hiện badge "Đã ghim".
- **Q78:** review bị ẩn hoàn toàn chỉ đọc (kể cả không bỏ ghim/bỏ nổi bật).

## 5. Kiểm chứng (đã chạy lại lúc bàn giao, trên trạng thái cuối)

| Lệnh (trong `wt-admin-rbac`) | Kết quả |
|---|---|
| `npx tsc --noEmit` | 0 lỗi |
| `npm test` | **169/169** (đầu phiên 124/127) |
| `npm run lint` | 0 lỗi, **10** cảnh báo (trước 12; còn lại là `<img>` và `exhaustive-deps` ở menu/restaurants/reviews/users, có từ trước) |
| `npm run build` | OK, 17 trang (có `/owner-reviews`). Build lúc bàn giao không đặt `NEXT_PUBLIC_API_URL`. |

BE trên bản gộp local #54 + #55 (worktree tạm `wt-be-e2e-rbac-owner`, detached, merge commit local `f8400e2`, không push):
- `npm run build:shared && npm run build:all`: OK.
- `npm run test:microservices`: **637/638**. 1 test fail: `owner-reviews.spec.ts:671`, "admin keeps using the existing review moderation API" (mong 200, nhận 403).
  - Nguyên nhân: test của #55 viết trước #54, giả định role `admin` được `PATCH`/`DELETE /reviews/:id`. Sau #54, admin cần `reviews.moderate`, nên 403 là **đúng**.
  - Đây là test cần sửa (cấp `reviews.moderate` cho admin trong spec), không phải lỗi code. PR nào merge sau thì phải sửa. Không sửa BE trong task này.

## 6. E2E (dở dang)

Bộ E2E lưu ở `wt-admin-rbac/.temp/owner-reviews-e2e/` (gitignored; không có secret, `env.sh` đã xoá). Gồm `make-env.sh`, `up.sh`, `down.sh`, `restart-core.sh`, `proxy.mjs`, `run_api.py`, `results-api.json`.

### 6.1 Cách dựng

- Mongo Docker riêng `gw-owner-e2e-mongo` (127.0.0.1:27121, DB `gw_e2e_core` / `gw_e2e_planning`), Core :3931, Planning :3932 từ `wt-be-e2e-rbac-owner/dist`, Admin FE `next start` :3933.
- `proxy.mjs` :3930 thay Nginx: `/api/v1/itineraries*` → Planning, `/api/v1/*` khác → Core, còn lại → FE. Cùng origin nên không vướng CORS; proxy bỏ header `Origin`.
- Admin FE phải build với `NEXT_PUBLIC_API_URL=http://127.0.0.1:3930/api/v1`. Build xong thì nhớ build lại bình thường.
- Core giới hạn đăng nhập 10 lần/15 phút/IP (bộ nhớ trong) và token sống 15 phút. Giữa các pha chạy `zsh restart-core.sh` (chỉ restart Core của E2E, dữ liệu giữ nguyên).
- Thứ tự: `zsh make-env.sh && zsh up.sh` → `python3 -I run_api.py seed` → `empty` → `fill` → `zsh restart-core.sh` → `full` → (UI) → `zsh down.sh && rm -f env.sh seed.json`.
- Dữ liệu seed chỉ nằm trong container tạm, là fixture kiểm thử chứ không phải dữ liệu sản phẩm:
  - 8 tài khoản: super, adminNone, adminAnalytics (`analytics.read`), adminReviews (`reviews.read`), adminFull (22 quyền, cấp qua `PATCH /users/:id/permissions`), ownerA, ownerB, userA;
  - 3 quán (A, A2 của ownerA; B của ownerB);
  - 6 review (active/hidden/pending), lượt lưu thật (A = 2, B = 1), 4 lộ trình.

### 6.2 Kết quả đã có

- Pha `seed`: OK (22 quyền trong catalog).
- Pha `empty`: **5/5 PASS**.
  - `/reviews/stats` với 0 review **trả `positivePercent: 85`, `avgRating: 4.8`** (BE bịa số, đúng như phiên 22 đọc code).
  - `/favorites/top` khi chưa ai lưu quán **trả `count` 24, 21, 18**.
  - `GET /admin/owner/reviews` khi chưa có review: 200, `total: 0`, `data: []` (không có review giả).
- Lần chạy đầu của pha `empty` gặp 429 (giới hạn đăng nhập), nên có thêm `restart-core.sh`.
- Stack đã tắt lúc bàn giao (không còn container hay cổng 3930–3933).

### 6.3 Chưa chạy

1. `run_api.py full` (khoảng 45 kiểm tra):
   - owner chỉ thấy review quán mình, kể cả hidden/pending; `restaurantId` của quán khác trả 403; `ownerId` giả bị bỏ qua;
   - pin/feature 200; `status` hay key lạ trả 400; review quán khác 403; review không tồn tại 404;
   - owner không bỏ ẩn được qua `PATCH /reviews/:id` (403), không xoá được (403), không xem được `/admin/reviews` (403);
   - super_admin, adminFull, adminNone, userA gọi endpoint owner đều 403; ẩn danh 401;
   - `analytics.read` không mở `/admin/reviews`, `/itineraries/all`, `/admin/restaurants`; `reviews.read` không kiểm duyệt được;
   - ghi nhận lỗ hổng BE: feature review bị ẩn vẫn trả 200.
2. E2E giao diện bằng Microsoft Edge headless qua CDP (Node 26 có `WebSocket` sẵn; không cài thư viện mới). Chưa viết script. Cách làm dự kiến: đăng nhập qua API, ghi `gastrowise_admin_access_token` và `gastrowise_admin_user` vào localStorage của origin :3930, rồi mở trang. Kiểm tra:
   - super: sidebar có `/reviews`, không có `/owner-reviews`; mở `/owner-reviews` thì thấy "Truy Cập Bị Từ Chối!" kèm câu "chỉ dành cho Chủ nhà hàng"; Dashboard có biểu đồ lộ trình thật; không có chuỗi giả nào ('+28.4%', '89%', 'Lượt đặt bàn', 'picsum', 'TP. Hồ Chí Minh', 'Lẩu Thái Tomyum', '+12 quán mới', 'GMV').
   - ownerA: sidebar có `/owner-reviews`, `/restaurants`, `/menu`, không có `/reviews`; mở `/reviews` bị chặn; `/owner-reviews` có 4 dòng, dòng `hidden` có `owner-review-readonly` và không có nút; bấm "Đánh dấu nổi bật" thì hiện badge; lọc "Đã bị ẩn" còn 1 dòng; không thấy chữ "BÍ MẬT CỦA QUÁN B".
   - ownerB: chỉ thấy 2 review quán B.
   - adminAnalytics: có hàng sentiment và biểu đồ tròn, không có danh sách review; biểu đồ lộ trình báo "Cần quyền itineraries.read"; AI Insights hiện "Cần quyền restaurants.read" cho số quán; `/reviews` bị chặn.
   - adminReviews: danh sách review có tên thật ("Khách A1…"), không có hàng sentiment; AI Insights hiện banner `ai-insights-no-access`.
   - adminNone: banner `dashboard-no-widgets`; sidebar chỉ còn `/`, `/ai-insights`, `/settings`.
   - userA: màn chặn theo vai trò.
   - CSV (dùng `Browser.setDownloadBehavior`): pha đầy đủ có `Tổng số đánh giá,6` và `"1. E2E Quán A, Q1",2`; pha rỗng có "Chưa có đánh giá nào" và không có 85.
   - Chụp ảnh màn hình làm bằng chứng.

## 7. Điểm BE chưa đáp ứng (đề xuất task BE riêng, chưa sửa)

1. `GET /reviews/stats` (`reviews.service.ts`, `getReviewStats`):
   - 0 review thì trả 85/5/10% và 4.8 (đã xác nhận bằng E2E);
   - `avgRating || 4.8`;
   - review không có điểm bị tính là 5 (`$ifNull … 5`), làm lệch số tích cực.
2. `GET /favorites/top` (`favorites.service.ts`): chưa ai lưu quán thì bịa `count = max(1, 24 − 3i)` (đã xác nhận bằng E2E).
3. #55 `PATCH /admin/owner/reviews/:id` không chặn review `hidden` (Q72/Q76). FE đã ẩn nút, nhưng BE vẫn nhận nếu gọi thẳng API.
4. #55 không sắp xếp theo `pinnedAt` (Q77).
5. `owner-reviews.spec.ts` của #55 cần cập nhật khi gộp với #54 (mục 5).
6. `GET /admin/reviews` (`getAllReviews`) đưa `query.search` thẳng vào `$regex`, không escape (có từ trước, đã có `reviews.read` chặn).
7. Không có dữ liệu đặt bàn (booking) ở BE.

## 8. Việc tiếp theo

Xem mục 17 của `HANDOFF_SESSION.md` (bắt đầu nhanh phiên 24).
