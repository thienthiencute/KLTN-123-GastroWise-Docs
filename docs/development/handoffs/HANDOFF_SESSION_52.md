# GastroWise — Bàn giao phiên 52 (điểm vào khôi phục)

- **Thời điểm:** phiên 52, 2026-12-14, ≈ 08:20–08:50 UTC (15:20–15:50 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_52.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở, không merge). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Đọc kèm:** báo cáo audit [`docs/audit/2026-12-14-restaurant-management-audit.md`](../../audit/2026-12-14-restaurant-management-audit.md); log phiên [`docs/session-logs/2026-12-14-SESSION-52-RESTAURANT-IMPLEMENTATION.md`](../../session-logs/2026-12-14-SESSION-52-RESTAURANT-IMPLEMENTATION.md); phiên 51 [`HANDOFF_SESSION_51.md`](HANDOFF_SESSION_51.md); lịch sử [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này.

## 1. Tổng quan phiên 52

Người dùng duyệt Q184–Q190, Q106, Q112 và giao 6 giai đoạn: **Mobile-1 → Web-1 → BE-1 → BE-2 → BE-3 → Admin-1**, mỗi giai đoạn một PR, không merge, không deploy, không ghi Atlas.

**Kết quả:** Mobile-1 (Mobile PR #8) và Web-1 (FE PR #21) đã tạo, có test. **Dừng ở cổng BE-1**:
- điều kiện "Mobile-1 và Web-1 có CI xanh" **chưa đạt**: Mobile PR #8 đỏ ở bước `expo-doctor`. Lỗi này có sẵn trên `main` (Expo SDK 58 ra bản vá mới sau 2026-12-06), PR không gây ra, và muốn sửa thì phải nâng phiên bản native: cần người dùng quyết định (**Q192**);
- phạm vi BE-4 / upload ảnh chưa được gán (**Q191**).

Chưa bắt đầu BE-1, BE-2, BE-3, Admin-1. Restaurant Management **chưa hoàn tất**; R08 chưa xử lý, nên chưa được bắt đầu Menu Management.

## 2. Trạng thái repositories (GitHub, cuối phiên)

| Repo | `main` | PR mở của phiên 52 | Ghi chú |
|---|---|---|---|
| BE `maanxx/KLTN-123-GastroWise-BE` | `9b494df` | không | chưa bắt đầu BE-1 |
| FE `maanxx/KLTN-123-GastroWise-FE` | `9f326d4` | **#21** `fix/web-restaurant-null-data` `3bcfe7b` | CI 4/4 xanh, `CLEAN` |
| Admin `maanxx/KLTN-123-GastroWise-Admin-FE` | `17b95ab` | không | |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` | **#8** `fix/mobile-restaurant-null-data` `018af92` | CI đỏ ở `expo-doctor` (Q192) |
| AI `thienthiencute/KLTN-123-GastroWise-AI` | `c0d8124` | không | không đụng |
| Docs `thienthiencute/KLTN-123-GastroWise-Docs` | `78bd74b` | #9 `docs/session-47-handoff` | bàn giao phiên 47–52 |

- Không PR nào được merge trong phiên 52. Không deploy nào.
- Worktree mới: `wt-mobile-null-data` (Mobile-1, `node_modules` là symlink tới `wt-demo-mobile`, không add), `wt-fe-null-data` (Web-1, `node_modules` là symlink tới `wt-fe-ai-nutrition-n4`, không add). Cả hai sạch, chỉ có symlink chưa track.

## 3. Quyết định nghiệp vụ (APPROVED đầu phiên 52)

| Câu | Quyết định | Giai đoạn |
|---|---|---|
| Q184 | Trường thiếu trả `null`; không tự điền SĐT, giá, giờ, địa chỉ | BE-1 (Mobile-1, Web-1 đã chịu được `null`) |
| Q185 | Owner gửi bản sửa chờ duyệt; bản công khai giữ nguyên tới khi admin duyệt; admin xem trước/sau; từ chối không đổi; lưu lịch sử | BE-3 |
| Q186 | Xoá mềm; không cascade review/món; ẩn khỏi API công khai; khôi phục chỉ khi đã chốt quy tắc | BE-3 |
| Q187 | Upload ảnh qua BE (tận dụng GridFS avatar F1); kiểm dung lượng, MIME thật, đuôi, kích thước; xử lý file mồ côi | Q191 (BE-4?) + Admin-1 |
| Q188 | Bỏ nút/luồng giả "AI Tự Động Tạo Tags & SEO"; giữ tags thủ công | Admin-1 |
| Q189 | Chặn duyệt: thiếu tên, địa chỉ, toạ độ hợp lệ, Demo. Chỉ cảnh báo: thiếu giá, giờ, ảnh, SĐT. BE quyết định cuối, cả duyệt đơn và hàng loạt | BE-2, Admin-1 |
| Q190 | Thứ tự Mobile-1 → Web-1 → BE-1 → BE tiếp theo → Admin-1 | |
| Q106 | BE ẩn quán Demo khỏi mọi API công khai; không xoá dữ liệu | BE-2 |
| Q112 | Quán hợp lệ thiếu giá/ảnh vẫn công khai với nhãn "Chưa có …" | Mobile-1, Web-1 (đã làm), BE-2 |

## 4. Kết quả từng giai đoạn

### 4.1 Mobile-1: Mobile PR #8 (OPEN, không merge)

- https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/8, nhánh `fix/mobile-restaurant-null-data`, commit `018af92` (từ `main` `5019d76`).
- **Xử lý:** R02, R20, phần Mobile của R01, nhãn Q112.
  - `src/lib/restaurant/display.ts` (helper thuần): `null`/`undefined`/`''`/khoảng trắng → `null`; SĐT 8–15 chữ số, `tel:` chỉ từ số hợp lệ; chỉ đường bằng toạ độ thật (bỏ `[0,0]`), nếu không có thì bằng địa chỉ thật, thiếu cả hai thì ẩn nút; ảnh chỉ nhận URL `http(s)`; ẩn điểm mặc định của BE (`ratingScale: 'default'` / `ratingSource: 'none'`); `status: 'closed'` → "Đang tạm đóng cửa".
  - `RestaurantImage` (placeholder "Chưa có hình ảnh", cả khi ảnh tải lỗi), `PriceText`, `RatingInline`.
  - Chi tiết quán: bỏ `0912345678`, "Gò Vấp", Unsplash, `4.8`, giá `199.000đ - 399.000đ`, AI summary bịa, review 5★ mặc định; ẩn nút gọi/chỉ đường khi thiếu; thêm dòng giờ và SĐT; badge đóng cửa; màn hình lỗi khi không tải được quán.
  - Home, Explore, Favorites, AI Assistant, điểm dừng lộ trình: cùng quy tắc. Form hồ sơ không còn điền sẵn SĐT `0912345678`, tên, email giả.
- **Kiểm thử (phiên 52):**

| Tiêu chí | Kết quả |
|---|---|
| Đúng phạm vi | PASS |
| Unit tests | PASS 86/86 (`main` 56/56, +30) |
| Integration/API tests | NOT RUN (không đổi API) |
| Component tests | NOT RUN: repo không có hạ tầng render RN; logic trong helper đã test + test quét mã (đã xác nhận bắt được `main` cũ) |
| Typecheck | PASS |
| Lint | NOT RUN: repo Mobile không có lint |
| Build (`expo export` iOS + Android) | PASS (local) |
| E2E | PASS: CI `Mobile <-> Gateway <-> Backend Main E2E` |
| CI GitHub | **FAIL** ở bước `expo-doctor` (typecheck, test, export trong job đều đạt). Lỗi có sẵn trên `main` → Q192 |
| API compatibility | PASS (không đổi contract; chạy với response hiện tại: 1 GET công khai 100/100 quán không lỗi; và dạng `null`) |
| Production safety | PASS (chỉ 1 GET công khai không token) |
| Atlas safety | PASS |
| PR merge status | OPEN |
| Deployment | NOT DEPLOYED (cần EAS update, Q14) |

### 4.2 Web-1: FE PR #21 (OPEN, không merge)

- https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/21, nhánh `fix/web-restaurant-null-data`, commit `3bcfe7b` (từ `main` `9f326d4`).
- **Xử lý:** phần Web của R01, nhãn Q112, badge đóng cửa (đã có, kiểm bằng E2E).
  - `resolveRestaurantRating`: ẩn điểm 3.0 mặc định của Core;
  - chi tiết: dòng giá, giờ nguyên văn khi không đúng `HH:MM - HH:MM`, SĐT từ `contactPhone`/`phone`, `tel:` chỉ khi hợp lệ, nhãn khi thiếu tên/địa chỉ;
  - card: "Chưa có thông tin giá"; mục Yêu thích của khách không lưu địa chỉ/giá/điểm/tag giả;
  - store Yêu thích: bỏ 2 quán mẫu khởi tạo sẵn (Unsplash, 4.8/4.9), migrate bản lưu v0 → v1 bỏ đúng 2 mục đó;
  - giỏ hàng bỏ tên quán mặc định.
- **Kiểm thử (phiên 52):**

| Tiêu chí | Kết quả |
|---|---|
| Đúng phạm vi | PASS |
| Unit tests | PASS 241/241 (`main` 220/220, +21) |
| Integration/API tests | NOT RUN (không đổi API) |
| Typecheck | PASS |
| Lint | PASS: 0 lỗi, 474 cảnh báo (= `main`) |
| Build | PASS |
| E2E | PASS 30/30 × 2, Edge + `next start` + API giả lập cục bộ (response hiện tại và `null`) |
| CI GitHub | PASS 4/4, `CLEAN` (08:42 UTC) |
| API compatibility | PASS |
| Production safety | PASS (không gọi production) |
| Atlas safety | PASS |
| PR merge status | OPEN |
| Deployment | NOT DEPLOYED (merge `main` = tự deploy Vercel Production) |

### 4.3 BE-1, BE-2, BE-3, Admin-1

**Chưa bắt đầu.** Cổng BE-1 chưa đạt (Mobile CI, Q192).

**Kiểm tra trước BE-1 (chỉ đọc, đã làm):**
- **Admin `main` `17b95ab` chịu được `null`:** form sửa chuyển `null` → `''` (`page.tsx:240-245`), tìm kiếm có kiểm `null`, không thao tác chuỗi trên `null`. Sau BE-1, bấm "Lưu" ở form sửa sẽ ghi `''` thay cho chuỗi giả như hiện nay (bớt R01). Danh sách Admin vẫn tự hiện giá trị mặc định của chính nó cho tới Admin-1 (R13).
- **AI/Planning** đọc dữ liệu thô qua `/internal/restaurants` (`internal-restaurants.controller.ts:126-132`), không đi qua `mapRestaurantToDTO`, nên BE-1 không ảnh hưởng.
- Mapper được gọi ở 12 chỗ trong `restaurants.service.ts` (760, 784, 1021, 1145, 1213, 1771, 1784, 1847, 2114, 2530, 2827). BE-1 phải kiểm các chỗ dựng chuỗi từ DTO (chat/food-recs 2114, 2530) để không in ra `"null"`.
- **Phát hiện mới cho BE-1:** `normalizeRestaurantRating` trả `rating: 3.0` (`DEFAULT_NEUTRAL_RATING`) + `ratingScale: 'default'` khi quán không có điểm. Mobile-1/Web-1 đã ẩn số này; BE-1 nên trả `rating: null` (cần xác nhận phạm vi, liên quan Q184).

## 5. Trạng thái R01–R22

| Mã | Mức | Trạng thái cuối phiên 52 |
|---|---|---|
| R01 | P0 | **Một phần:** Mobile (PR #8) và Web (PR #21) chịu được `null`, không bịa; BE mapper (BE-1) và Admin (Admin-1) chưa làm |
| R02 | P0 | **Đã xử lý trong PR #8** (chưa merge) |
| R03 | P0 | Mở (BE-2, Q106) |
| R04 | P0 | Mở: BE chưa gán (Q191), Admin-1. Mobile/Web không còn hiện điểm mặc định |
| R05 | P0 | Mở (Admin-1, BE) |
| R06 | P1 | Mở (Admin-1) |
| R07 | P1 | Mở (BE-2 gate, Admin-1 UI) |
| R08 | P1 | Mở (BE-2). **Phải xong trước Menu Management** |
| R09 | P1 | Mở (BE-3 change request; kiểm URL: Q191) |
| R10 | P1 | Mở (BE-3 một phần) |
| R11 | P1 | Mở (BE-3) |
| R12 | P1 | Mở (Q191 + Admin-1) |
| R13 | P1 | Mở (Admin-1) |
| R14 | P1 | Mở (Q191) |
| R15 | P2 | Mở (BE-3) |
| R16, R17, R21, R22 | P2 | Mở (đề xuất sau Restaurant Management) |
| R18 | P2 | Mở (Admin-1) |
| R19 | P2 | Mở (BE-2 nếu cùng bộ lọc) |
| R20 | P2 | **Đã xử lý trong PR #8** (chưa merge); Web đã có badge |

## 6. Thay đổi API contract

Không có. Mobile-1 và Web-1 chỉ đổi cách hiển thị. Hợp đồng `null` (Q184) sẽ do BE-1 thực hiện.

## 7. Atlas / production

- Gọi production đúng **1 lần**: `GET https://gastrowise-core.onrender.com/api/v1/restaurants?page=1&limit=100` (không token, 200, 30 s do cold start) để kiểm Mobile helper với dữ liệu thật. Kết quả: `total` 134; trang 1 có 69/100 quán SĐT `0901 234 567` (BE tự điền), 30/100 tên "(Demo)".
- Không POST/PUT/PATCH/DELETE, không đăng nhập, không migration, không seed, không ghi Atlas. Không có dữ liệu nào bị thay đổi.
- E2E Web dùng API giả lập trên `127.0.0.1` (không DB). Server giả lập và `next start` đã tắt.

## 8. Blocker và câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q192** (mới) | Mobile CI đỏ ở `expo-doctor` vì Expo SDK 58 có bản vá mới (`expo-router` ~58.1.0, `react-native` 0.88.2, `react-native-screens` ~4.31.0, `expo` ~58.1.3, `expo-secure-store`, `expo-status-bar`). Lỗi có trên cả `main` sạch. A: PR Mobile riêng `chore/mobile-expo-sdk58-patch-align` chạy `npx expo install --fix` (đổi bản native → cần build mới, EAS update không áp được cho bản cài cũ nếu runtime version đổi); B: cho bước `expo-doctor` chỉ cảnh báo, không chặn (PR riêng sửa workflow); C: chấp nhận đỏ, coi Mobile-1 đạt vì các bước khác xanh | **B ngay** (không đổi runtime, mở khoá BE-1), A sau khi có kế hoạch build |
| **Q191** | R04 (BE), kiểm URL R09, endpoint upload Q187, R14 chưa thuộc giai đoạn nào | BE-4 `feat/restaurant-write-integrity-upload` trước Admin-1 |
| Q14 | EAS update cho Mobile-1 trước khi deploy BE-1 | người dùng |

## 9. Thứ tự công việc tiếp theo

1. Người dùng: review Mobile PR #8 và FE PR #21; trả lời **Q192** và **Q191**.
2. Q192 = B: PR Mobile riêng sửa workflow; = A: PR nâng phiên bản riêng. Sau đó chạy lại CI của PR #8 (không sửa code Mobile-1).
3. Khi Mobile-1 và Web-1 đều có CI xanh: **BE-1** `fix/restaurant-null-api-contract` (mapper trả `null`, cả `rating` khi không có điểm nếu được duyệt; kiểm 12 chỗ gọi mapper; contract test). Không deploy BE-1 trước khi bản Mobile có `null` tới người dùng.
4. BE-2 (Q106, R08, Q189 gate, Q112) → BE-3 (Q185, Q186, R15) → (BE-4 nếu Q191) → Admin-1.
5. Chỉ sau khi đạt 10 tiêu chí của báo cáo audit mục 9 mới sang Menu Management.

## Prompt khôi phục Session 53

> **GASTROWISE — SESSION 53: TIẾP TỤC RESTAURANT MANAGEMENT & DATA GOVERNANCE (TỪ CỔNG BE-1)**
>
> **Đọc trước** (Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff`, PR #9; nếu PR #9 đã merge thì đọc trên `main`):
> 1. `docs/development/handoffs/HANDOFF_SESSION.md` (phần đầu, mục 5.50, 18);
> 2. `docs/development/handoffs/HANDOFF_SESSION_52.md` (file này: mục 4 kết quả, mục 8 blocker, mục 9 thứ tự);
> 3. `docs/session-logs/2026-12-14-SESSION-52-RESTAURANT-IMPLEMENTATION.md`;
> 4. `docs/audit/2026-12-14-restaurant-management-audit.md` (mục 7: R01–R22; mục 9: checklist).
>
> **Kiểm thực tế trước khi làm gì** (chỉ GET; không suy đoán từ tài liệu):
> - `main` của 6 repo; `gh pr view 8 -R maanxx/KLTN-123-GastroWise-Mobile` và `gh pr view 21 -R maanxx/KLTN-123-GastroWise-FE` (state, merge, CI, review); Docs PR #9;
> - `git status` của `wt-mobile-null-data`, `wt-fe-null-data`, `wt-docs-s47`.
>
> **Đã xong, không làm lại:** audit (phiên 51); Mobile-1 = Mobile PR #8 `018af92`; Web-1 = FE PR #21 `3bcfe7b`. Có góp ý review → sửa trên đúng nhánh đó (`[fix]: thien ...`, không force push, không PR mới).
>
> **Việc đầu tiên của phiên 53:** lấy quyết định của tôi cho **Q192** (CI `expo-doctor` của Mobile) và **Q191** (BE-4). Thực hiện Q192 bằng PR riêng nếu cần, rồi xác nhận Mobile PR #8 và FE PR #21 đều có CI xanh. **Chỉ khi đó** mới bắt đầu **BE-1** `fix/restaurant-null-api-contract` trên BE (branch mới từ `main` vừa fetch): mapper trả `null` cho trường thiếu (Q184), kiểm 12 chỗ gọi `mapRestaurantToDTO`, contract test, test thành công/thất bại/biên, E2E chỉ trên MongoDB local tạm.
>
> **Sau BE-1:** BE-2 (Q106 ẩn Demo, R08 món của quán ẩn, Q189 quality gate cho duyệt đơn + hàng loạt, Q112) → BE-3 (Q185 bản sửa chờ duyệt, Q186 xoá mềm, R15) → BE-4 nếu Q191 = có → Admin-1. Mỗi giai đoạn một PR, bảng nghiệm thu 13 tiêu chí, cập nhật Docs sau mỗi PR.
>
> **Tuyệt đối không:** merge PR; deploy (Render, Vercel, Expo/EAS, Modal); ghi/sửa/xoá/migrate dữ liệu Atlas production; POST/PUT/PATCH/DELETE vào production; duyệt/từ chối quán production; tạo tài khoản production; force push; `git stash` trần; add symlink `node_modules`; in secret/URL remote/mật khẩu demo; tự điền dữ liệu giả.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_53.md` + log phiên 53, push lên Docs PR #9 (nếu đã merge: nhánh và PR Docs mới từ `main`).
