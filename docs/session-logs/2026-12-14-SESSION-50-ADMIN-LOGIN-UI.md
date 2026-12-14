# Phiên 50 — Hoàn thiện giao diện đăng nhập Web Admin (2026-12-14)

- **Thời gian:** 2026-12-14 ≈ 07:20–08:10 UTC (14:20–15:10 giờ VN).
- **Repo:** `maanxx/KLTN-123-GastroWise-Admin-FE`.
- **PR:** [Admin FE PR #9](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/9), nhánh `feat/admin-login-ui-polish`, commit `3331b7a`, tạo từ `main` `edd6714`.
- **Phạm vi:** chỉ trang `/login` của Web Admin. Không đụng BE, AI, Mobile, User FE, MongoDB/Atlas, biến môi trường hay `src/shared/lib/axios.ts`.
- **Trạng thái:** PR mở, chưa merge, chưa deploy (Vercel Preview do Vercel tự tạo khi có PR).

## 1. Khôi phục đầu phiên

- Đọc `HANDOFF_SESSION_49.md` (Docs PR #9, `9a42a5a`).
- GitHub lúc bắt đầu:
  - FE PR #20 **đã được người dùng merge** lúc 2026-12-14 01:14:43 UTC (sau khi phiên 49 bàn giao), FE `main` = `9f326d4`;
  - Admin `main` `edd6714` (không có PR mở);
  - Docs PR #9 vẫn mở, `docs/session-47-handoff` = `9a42a5a`.
- Clone Admin local đứng trên nhánh cũ `feat/phase-2-2-rbac-alignment` (đã merge), nên phiên này **không** dùng clone mà tạo worktree mới `wt-admin-login-ui` từ `main` mới fetch qua URL sạch.

## 2. Vấn đề và nguyên nhân

| # | Vấn đề | Nguyên nhân thật | Cách xử lý |
|---|---|---|---|
| A | Ô mật khẩu có 2 con mắt | React chỉ render **1** nút (`page.tsx`, nút `Eye`/`EyeOff`). Con mắt thứ hai là nút hiện mật khẩu có sẵn của **Microsoft Edge** (`::-ms-reveal`), hiện khi ô `type=password` có giá trị. Đã tái hiện bằng ảnh chụp: một `input[type=password]` thường trong Edge có con mắt native | `globals.css`: `.login-password-input::-ms-reveal { display: none; }`, **chỉ** cho ô mật khẩu đăng nhập. Ô mật khẩu ở `/settings` không có nút riêng nên giữ con mắt native |
| B | Dòng `Gateway: https://...` cuối form | Footer gọi `getApiGatewayBaseUrl()` | Xoá footer. `getApiGatewayBaseUrl()`, `apiClient`, `NEXT_PUBLIC_API_URL` không đổi |
| C | `(Super Admin / Admin / Owner)` dưới tiêu đề | Text cứng | Xoá; giữ `GastroAdmin` và "Cổng Quản Trị & Đối Tác Nhà Hàng" (`mt-2`, icon `shrink-0`). Thông báo từ chối role ở lỗi đăng nhập vẫn giữ (đó là nội dung lỗi, không phải mô tả) |

**Bẫy đã gặp khi sửa A:** lúc đầu viết rule gồm `::-ms-reveal` và `::-ms-clear`. Bước minify CSS của Next/Tailwind gộp hai selector thành một danh sách. Trình duyệt không biết một trong hai pseudo-element thì **bỏ cả rule**, nên lỗi có thể vẫn còn. Đã bỏ `::-ms-clear` (chỉ dùng cho ô text của IE/Edge cũ) và ghi chú trong CSS. E2E kiểm rằng CSSOM của Edge giữ rule `.login-password-input::-ms-reveal{display:none}`.

## 3. Validation và trạng thái (trước → sau)

| Mục | Trước (`main`) | Sau |
|---|---|---|
| Email trống | 1 câu chung "Vui lòng nhập đầy đủ email và mật khẩu."; còn có `required` native nên trình duyệt hiện bong bóng riêng | Lỗi dưới ô "Vui lòng nhập email."; email chỉ có khoảng trắng tính là trống |
| Email sai định dạng | Chỉ có bong bóng native của `type=email` (khác giao diện); không kiểm bằng JS | "Email không đúng định dạng (ví dụ: ten@gastrowise.vn)." Không gửi request |
| Mật khẩu trống / < 6 ký tự | Câu chung / bong bóng native `minLength` | "Vui lòng nhập mật khẩu." / "Mật khẩu phải có ít nhất 6 ký tự." (khớp `LoginDto` Core: `@IsEmail`, `@MinLength(6)`) |
| Bong bóng native | Có | `noValidate`; lỗi hiển thị cùng một kiểu; `aria-invalid`, `aria-describedby`; focus vào ô lỗi đầu; lỗi tự cập nhật khi người dùng sửa |
| Gửi liên tục | Chỉ dựa vào `disabled` (state), nên nhiều lần submit trong cùng tick vẫn lọt | Thêm guard `useRef`; ô nhập bị khoá khi đang xác thực |
| Sau thành công | `finally` tắt loading ngay, nút bấm lại được trước khi chuyển trang | Giữ loading cho tới khi `/` thay trang |
| Lỗi mạng / timeout | Hiện message thô của axios ("Network Error", "timeout of 15000ms exceeded") | Câu tiếng Việt cố định |
| 429 | Hiện message server (tiếng Anh nếu có) | "Bạn đã thử đăng nhập quá nhiều lần…" |
| 401 | "Email hoặc mật khẩu không chính xác." | Giữ nguyên |
| Message khác từ server (ví dụ tài khoản bị khoá, 403) | Hiện | Vẫn hiện (chỉ lấy `response.data.message`) |

**Không đổi:** `POST /auth/login` (body `{email, password}`, email đã trim), `setAuthSession(token, user)`, kiểm `isAllowedPortalRole`, `router.replace('/')`, kiểm phiên cũ qua `GET /auth/profile`, interceptor 401.

## 4. File

| File | Thay đổi |
|---|---|
| `src/app/login/page.tsx` | UI A/B/C, lỗi theo ô, guard submit, loading |
| `src/app/globals.css` | +1 rule có phạm vi `.login-password-input::-ms-reveal` |
| `src/modules/auth/login-form.ts` | Mới: `validateLoginForm`, `validateLoginEmail`, `validateLoginPassword`, `normalizeLoginEmail`, `getLoginErrorMessage`, hằng thông báo |
| `src/shared/lib/__tests__/login-form.test.ts` | Mới, 12 test |
| `tsconfig.test.json` | Thêm `src/modules/auth/login-form.ts` vào `include` |

Tổng: 5 file, +334/−39.

## 5. Kiểm thử

### 5.1 Lệnh

| Lệnh | `main` `edd6714` | `3331b7a` |
|---|---|---|
| `npm test` | 201/201 | **213/213** |
| `npx tsc --noEmit -p tsconfig.json` | 0 lỗi | 0 lỗi |
| `npx next lint` | 0 lỗi / 10 cảnh báo | 0 lỗi / 10 cảnh báo |
| `npm run build` | OK | OK (`/login` 5.51 kB) |

### 5.2 E2E trình duyệt: 45/45 × 2 lần chạy (trên đúng bản build của commit)

- **Môi trường (chỉ local):**
  - Microsoft Edge headless + `playwright-core`;
  - Admin build với `NEXT_PUBLIC_API_URL=http://127.0.0.1:3961/api/v1`, `next start` cổng 3962;
  - Core từ BE `main` `9b494df` (worktree tạm trong scratchpad);
  - MongoDB `mongo:7.0` tạm (`--rm`, cổng 27128), **không phải Atlas**;
  - 2 tài khoản tạo riêng cho test (`e2e-admin@gastrowise.local` được nâng role admin trong DB tạm, `e2e-user@gastrowise.local`), mật khẩu ngẫu nhiên không lưu lại;
  - khởi động lại Core giữa các lần chạy vì giới hạn 10 lần đăng nhập / 15 phút.
- **Kết quả theo 9 mục bắt buộc:**

| # | Kịch bản | Kết quả |
|---|---|---|
| 1 | Email trống / chỉ khoảng trắng / cả hai ô trống | PASS: lỗi dưới ô, focus email, 0 request, lỗi biến mất khi sửa |
| 2 | Email sai định dạng (`admin`, `admin@gastrowise`, `admin@@gastrowise.vn`, `ad min@gastrowise.vn`) | PASS: lỗi định dạng, 0 request |
| 3 | Mật khẩu trống, mật khẩu 5 ký tự | PASS: 2 lỗi tương ứng, focus ô mật khẩu, 0 request |
| 4 | Sai mật khẩu; email không tồn tại; tài khoản role `user` | PASS: cùng thông báo chung cho 2 trường hợp đầu; thoát loading, ô nhập mở lại, thử lại được; không lưu gì vào localStorage; thông báo không chứa token, URL hay stack; role `user` bị từ chối và vẫn ở `/login` |
| 5 | Đăng nhập admin thành công | PASS: chuyển về `/`, lưu `gastrowise_admin_access_token` + `gastrowise_admin_user`, email gửi đi đã trim; vào lại `/login` → `GET /auth/profile` → về `/` |
| 6 | Bật/tắt mật khẩu | PASS: 1 nút, 2 icon (khoá + 1 mắt); `password ↔ text`, giữ giá trị; `aria-label` và `aria-pressed` đúng; Tab + Space dùng được; vòng focus `ring-primary-500/40`; CSSOM Edge giữ rule; ảnh chụp so với ô mật khẩu thường |
| 7 | Bấm liên tục khi loading | PASS: 3 `requestSubmit()` trong cùng tick + 2 click + Enter, phản hồi bị trì hoãn 1,5 s → **1 request**; nút disabled "Đang xác thực...", ô nhập bị khoá |
| 8 | Responsive 360×740, 390×844, 768×1024, 1440×900 | PASS: không tràn ngang, card nằm trong viewport, nút mắt nằm trong ô. Padding form giữ `p-8` như `main` (thử `p-6 sm:p-8` rồi bỏ, vì yêu cầu không đổi responsive) |
| 9 | Build + test | PASS (mục 5.1) |

- **Lỗi của chính bộ test đã sửa trong lúc chạy** (không phải lỗi sản phẩm):
  - `getComputedStyle(el, '::-ms-reveal')` luôn trả chuỗi rỗng trong Chromium → thay bằng kiểm CSSOM + ảnh chụp;
  - regex kiểm vòng focus chỉ hiểu `rgb()`, trong khi Tailwind v4 xuất màu `oklab()`.
- Bộ test và ảnh chụp chỉ nằm trong scratchpad của phiên (`/private/tmp/claude-501/s/932727363062/scratchpad/e2e/`), không commit; có thể mất khi khởi động lại máy.

### 5.3 CI

Admin PR #9 head `3331b7a` (≈ 08:05 UTC): **4/4 đạt**. Gồm `Lint, Typecheck, Test & Build (Next.js Web Admin)` ở run `push` 49239593700 và run `pull_request` 49239650856, `Vercel` (Preview, Vercel tự deploy khi có PR), `Vercel Preview Comments`. `mergeStateStatus` = `CLEAN`, 0 review.

## 6. Dọn dẹp

- Đã tắt Core (3961) và Admin `next start` (3962); container `gwlogin-e2e-mongo` đã dừng (`--rm`).
- Worktree BE tạm `scratchpad/be-main` đã `git worktree remove` (symlink `node_modules` gỡ trước).
- Còn giữ: worktree `/Users/thin/Developer/Gastrowise/wt-admin-login-ui` (nhánh PR #9; `node_modules` là symlink tới clone Admin, đã bị `.gitignore` bỏ qua, đừng add).

## 7. Còn lại / cần kiểm thêm

1. Người dùng review Admin PR #9. Merge vào Admin `main` sẽ tự deploy Vercel Production.
2. Sau merge: mở Production `/login` trên **Edge** để xác nhận chỉ còn 1 con mắt, đăng nhập bằng tài khoản demo admin.
3. Chưa kiểm trên Safari/Firefox thật (không có trên máy). Hai trình duyệt này không có nút hiện mật khẩu native cho `type=password`, nên không bị lỗi A.
4. Ở 360 px, placeholder "Nhập mật khẩu (tối thiểu 6 ký tự)" bị cắt; lỗi này có từ trước, không sửa vì phạm vi. Có thể rút gọn nếu người dùng muốn.
5. Ô mật khẩu ở `/settings` (chỉ là UI tĩnh) vẫn có con mắt native của Edge; ngoài phạm vi.
