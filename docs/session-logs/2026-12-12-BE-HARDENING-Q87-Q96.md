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
