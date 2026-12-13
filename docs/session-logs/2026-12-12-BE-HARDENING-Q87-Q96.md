# Phiên 28 (2026-12-12): BE hardening, Q87 + Q96

Trạng thái: **PASS**. Hai PR đã mở, không merge. Chỉ làm trong repo BE.

## 1. Khôi phục
- BE `main` vẫn là `d14aa27`, CI đỏ.
- PR #56 và #57 mở, không đụng tới.
- Nhánh `fix/q87-owner-reviews-ci` và `fix/q96-prevent-email-enumeration` chưa có trên GitHub.
- Mọi worktree BE sạch.

## 2. Q87: `owner-reviews.spec.ts` (PR #58)

- **Nguyên nhân gốc:** spec của #55 (`9679133`) được viết trên nhánh tách trước #54, khi admin nào cũng kiểm duyệt được review.
  - Từ #54 (`1b3c9f4`), `PATCH`/`DELETE /reviews/:id` trên review của người khác cần `hasPermission(user, 'reviews.moderate')`, và admin không có quyền mặc định.
  - `JwtStrategy` đọc `permissions` từ DB ở mỗi request; fixture `admin` không có quyền nào, nên bị 403.
  - Hành vi production đúng, fixture cũ.
- **Cách sửa (chỉ test):**
  - fixture `admin` được cấp `reviews.moderate`; test cũ giữ nguyên tên và assertion;
  - thêm fixture `adminNoModerate` (chỉ có `reviews.read`) và test mới: PATCH/DELETE trả 403, service không được gọi, review vẫn `active`.
- Worktree `wt-be-q87`, nhánh `fix/q87-owner-reviews-ci`, commit **`597e757`** `[test]: thien fix owner reviews moderation test`.
- [PR #58](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/58), **CI xanh**.
- **Test:**
  - spec 37/37;
  - `test:microservices` **639/639** (`main` 637/638);
  - `tsc -p tsconfig.build.json` OK; build OK;
  - e2e safety 9/9 + 10/10; `git diff --check` OK;
  - ESLint (chỉ tham khảo trong CI): spec 169 → 175 lỗi, đều `no-unsafe-*` trên fixture `any`, giống test cũ.

## 3. Q96: đăng nhập lộ email (PR #59)

- **Nguyên nhân:**
  1. `login()` không bắt `NotFoundException` của `UsersService.findOneByEmail`, nên trả `404 "User with email <email> not found"`;
  2. email không tồn tại trả về trước bước bcrypt, nên khác thời gian;
  3. tài khoản không có mật khẩu (chỉ Google) làm `bcrypt.compare` ném lỗi.
- **Cách sửa (chỉ `auth.service.ts`):**
  - helper `_findUserForLogin` đổi 404 thành `null`; lỗi DB khác vẫn ném ra;
  - luôn chạy đúng một `bcrypt.compare`, so với hash thật, hoặc với hash giả (giá trị ngẫu nhiên, cùng cost 10, tính một lần rồi dùng lại);
  - ba trường hợp (email không tồn tại, tài khoản không mật khẩu, sai mật khẩu) đều trả cùng `401 Invalid credentials`;
  - tài khoản bị khoá vẫn trả 403, nhưng chỉ khi mật khẩu đúng;
  - không đổi schema, `UsersService`, JWT, refresh, limiter, OTP, 2FA hay RBAC.
- Worktree `wt-be-q96`, nhánh `fix/q96-prevent-email-enumeration` (tách từ `main` `d14aa27`), commit **`9e0c6a6`** `[fix]: thien prevent email enumeration`.
- [PR #59](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/59). **CI đỏ chỉ vì test Q87** (648/649); sẽ xanh khi #58 đã merge và nhánh được cập nhật theo `main`.
- **Test:**
  - spec mới `auth.login-enumeration.spec.ts`: 11 test, bcrypt thật, gồm tầng service và HTTP:
    - email không tồn tại, sai mật khẩu và tài khoản không mật khẩu trả body 401 giống hệt nhau;
    - không lộ email trong response;
    - bcrypt chạy một lần với hash cost 10;
    - tài khoản bị khoá: sai mật khẩu 401, đúng mật khẩu 403;
    - lỗi DB vẫn ném ra; email được chuẩn hoá;
    - đăng nhập đúng trả 200 kèm token, refresh vẫn xoay vòng;
    - limiter trả giống nhau cho email có và không có;
  - chạy spec mới với `auth.service.ts` của `main`: **5/11 fail** (test bắt đúng lỗi);
  - auth 76/76; `test:microservices` 648/649 (fail duy nhất là Q87);
  - `tsc -p tsconfig.build.json` OK (`tsconfig.json` đầy đủ chỉ còn 2 lỗi có sẵn trên `main` ở `auth-hardening-phase21.spec.ts`);
  - build OK; e2e safety 9/9 + 10/10;
  - ESLint: `auth.service.ts` 78E/7W, bằng `main`; spec mới 0 lỗi.
- **Client:** Admin đã có nhánh xử lý 401; Web/Mobile hiện thông báo của server; không client nào dựa vào 404 khi đăng nhập.

## 4. Ngoài phạm vi, đã ghi issue
- [Issue #60](https://github.com/maanxx/KLTN-123-GastroWise-BE/issues/60): `register`, `forgot-password`, `reset-password`, `reset-password-2fa` vẫn lộ email đã đăng ký hoặc đang bị khoá.
  - Ví dụ: `400 Email không tồn tại trong hệ thống!`, `403 …bị khóa…`.
  - Trang quên mật khẩu của Web/Mobile hiển thị các thông báo này.
  - Sửa sẽ đổi UX OTP/reset, nên cần quyết định riêng.

## 5. Cần người dùng
Thứ tự review/merge đề xuất:
1. **#58** (CI xanh).
2. Cập nhật nhánh #56, #57, #59 theo `main` rồi chạy lại CI (cả ba đang đỏ chỉ vì Q87).
3. **#59**, **#56**, FE **#18**, **#57**.

Câu hỏi còn mở:
- Issue #60;
- Q91 (nhãn sentiment giả khi AI tắt), Q72 (owner ghim review ẩn), Q97–Q100.

## 6. Phiên 29 (song song): Q87 làm lại, PR #61 trùng #58
- Khởi đầu từ khôi phục lúc GitHub còn như phiên 26 (chưa có #58/#59). Người dùng giao Q87 cho phiên này.
- Nguyên nhân (giống mục 2): `JwtStrategy` lấy quyền bằng `effectivePermissions(role, user.permissions)`; fixture `admin` không có `permissions` nên sau #54 không có `reviews.moderate`, `PATCH/DELETE /reviews/:id` trả 403 là đúng.
- Sửa: chỉ `apps/core-service/src/owner-reviews/owner-reviews.spec.ts` (+4 dòng), map `grants = { admin: ['reviews.moderate'] }`, các user khác `permissions: []`. Không đổi code chạy thật, không bỏ/skip/nới assertion.
- Worktree `/Users/thin/Developer/Gastrowise/wt-be-fix-owner-reviews-spec`, nhánh `fix/owner-reviews-spec-permissions`, commit `3dc533c`, push qua URL sạch, [PR #61](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/61).
- Test thật:

| Lệnh | Kết quả |
|---|---|
| `npx jest apps/core-service/src/owner-reviews` trên `d14aa27` | 35/36 (403 thay vì 200) |
| như trên, sau khi sửa | 36/36 |
| `npm run test:microservices` | 638/638, 61 suite |
| `npx eslint` trên file sửa | 169 lỗi / 8 cảnh báo, trùng `main`; 0 trên dòng sửa |
| CI #61 (push + pull_request) | success, CLEAN |

- So với #58: #58 có cùng cách cấp quyền và thêm user `adminNoModerate` + case 403 (639/639). #58 tốt hơn → đề xuất merge #58, đóng #61 (Q102). Chưa đóng PR, chưa xoá nhánh/worktree.

## 7. Phiên 29: cập nhật #56, #57, #59 theo `main` sau khi #58 merge
- Người dùng đóng #61 (theo Q102): đã xác nhận #58 trước (head `597e757`, chỉ sửa spec, CI 639/639, CLEAN); đóng #61 kèm comment; xoá nhánh remote có lease `3dc533c`; xoá symlink `node_modules` rồi `git worktree remove` (không `--force`); `git branch -d` từ chối (chưa merge) → `-D` theo lệnh.
- Người dùng merge #58 → `main` `b0307fa`. Kiểm tra trước: 3 worktree sạch, head = head PR, không phiên khác đang sửa. `git merge-tree`: 0 conflict.
- Mỗi nhánh: `git merge --no-ff b0307fa` (1 file `owner-reviews.spec.ts`), test, `tsc -p tsconfig.build.json --noEmit` (giống CI), push fast-forward qua URL sạch:

| PR | Merge commit | Test liên quan | `test:microservices` | CI |
|---|---|---|---|---|
| #56 | `37b8c40` | reviews + owner-reviews 70/70 | 653/653 | success |
| #57 | `54604f0` | seeding 21/21 | 656/656 | success |
| #59 | `c1d2942` | auth 76/76 | 650/650 | success |

- Rà soát an toàn #57 và login #59: xem HANDOFF mục 5.26. Không sửa code.

## 8. Phiên 29: audit sau khi người dùng merge
- FE #18 `6459537` (04:25:29), BE #59 `62cf46b` (04:34:01), #56 `9d82550` (04:34:27), #57 `d8d3811` (04:34:40), merge bởi chủ repo.
- BE `main` `d8d3811` chứa cả 3 head; tree `141980c9e1` trùng đúng tree gộp local `b0307fa` + 3 head → không có thay đổi lạ. 11 file đúng phạm vi.
- CI `main`: `d8d3811` success 681/681 (64 suite); `9d82550` cancelled vì bị thay thế.
- Không còn PR code mở. Issue #60 mở, 0 comment.

## 9. Phiên 29: bàn giao
- Audit 6 repo + 31 worktree: tất cả sạch; chỉ `75760b9` (ảnh đại diện) và `f8400e2` (E2E tạm, không có code riêng) không có trên GitHub.
- 5 clone vẫn có token trong `origin` (Q6). Sao lưu MongoDB fail lần cuối 2026-12-11.
- Kết quả phân loại: Q87 PASS (#58), Q96 PASS (#59), #56 PASS, #57 PASS WITH CONDITIONS (chưa chạy lại trên Mongo thật sau merge, dựa vào phiên 25–26 + 21/21), cập nhật PR PASS, audit PASS; task tổng "chuẩn bị deploy" PARTIAL (issue #60, sao lưu, Render, Q99, Q100).
- Câu hỏi mới: Q103 (hướng sửa #60), Q104 (log sao lưu), Q105 (xoá nhánh đã merge).
