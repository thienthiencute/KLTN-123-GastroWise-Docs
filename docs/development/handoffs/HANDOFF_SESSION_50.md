# GastroWise — Bàn giao phiên 50 (điểm vào khôi phục)

- **Thời điểm:** phiên 50 chạy 2026-12-14 ≈ 07:20–08:15 UTC (14:20–15:15 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_50.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 51. File này đọc độc lập được.
  - **Báo cáo triển khai:** [`docs/session-logs/2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md`](../../session-logs/2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md) (nguyên nhân, bảng trước/sau, 45 kiểm tra E2E).
  - Phiên 49 (Taste DNA Web): [`HANDOFF_SESSION_49.md`](HANDOFF_SESSION_49.md). Lịch sử: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này.

## 0. Tóm tắt

**Người dùng giao task: hoàn thiện giao diện đăng nhập Web Admin. Đã làm xong trong 1 PR, CI đạt, chưa merge, chưa deploy.**

- **Admin FE PR #9:** `maanxx/KLTN-123-GastroWise-Admin-FE`, nhánh `feat/admin-login-ui-polish`, commit **`3331b7a`**, tạo từ `main` `edd6714`.
  - Tiêu đề: `[feat]: thien polish admin login form and validation`.
  - URL: https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/9
  - CI **4/4 đạt** (Lint, Typecheck, Test & Build: cả `push` và `pull_request`; Vercel Preview; Vercel Preview Comments); `OPEN CLEAN`; 0 review.
- **Đã sửa:**
  - **A:** ô mật khẩu có 2 con mắt. Nguyên nhân: icon hiện mật khẩu native của Microsoft Edge (`::-ms-reveal`); trang chỉ render 1 nút. Ẩn icon native chỉ cho ô mật khẩu đăng nhập.
  - **B:** xoá dòng `Gateway: <url>`; cấu hình API không đổi.
  - **C:** bỏ `(Super Admin / Admin / Owner)` khỏi mô tả dưới `GastroAdmin`.
  - **Validation:** lỗi theo từng ô (email trống, email sai định dạng, mật khẩu trống, < 6 ký tự = `LoginDto` của Core), `noValidate`, chặn submit nhiều lần bằng `useRef`, giữ loading sau khi đăng nhập thành công, thông báo lỗi mạng/429 bằng tiếng Việt cố định.
- **Kiểm thử:**
  - `npm test` **213/213** (`main` 201); `tsc` 0 lỗi; lint 0 lỗi / 10 cảnh báo (bằng `main`); build OK;
  - **E2E Edge 45/45 × 2** (Admin build → Core local `9b494df` → Mongo tạm, không phải Atlas).
- Không đụng BE, AI, User FE, Mobile, DB, Atlas, biến môi trường. Không gọi API production.

## 1. Trạng thái thực tế (08:10 UTC ngày 14)

| Repo | `main` | Ghi chú |
|---|---|---|
| BE | `9b494df` | không đổi |
| AI | `c0d8124` | không đổi |
| FE | **`9f326d4`** | **FE PR #20 đã được người dùng merge** lúc 01:14:43 UTC (sau khi phiên 49 bàn giao) |
| Admin | `edd6714` | **PR #9 mở** (`3331b7a`, CI 4/4, CLEAN) |
| Mobile | `5019d76` | không đổi |
| Docs | `78bd74b` | PR #9 mở (bàn giao phiên 47–50) |

- Phiên này **chưa** GET-kiểm Production `/profile/taste-dna` sau merge #20; việc đó vẫn còn ở mục 3.
- **Worktree:**
  - `/Users/thin/Developer/Gastrowise/wt-admin-login-ui`: nhánh PR #9, sạch. `node_modules` là symlink tới `KLTN-123-GastroWise-Admin-FE/node_modules` (cùng `package-lock.json`); `.gitignore` đã bỏ qua, đừng add;
  - `wt-docs-s47` (Docs PR #9).
- **Đã dọn:** worktree BE tạm trong scratchpad đã `git worktree remove`; container `gwlogin-e2e-mongo` đã dừng (`--rm`); Core 3961 và Admin 3962 đã tắt.
- Clone `KLTN-123-GastroWise-Admin-FE` vẫn đứng trên nhánh cũ `feat/phase-2-2-rbac-alignment` (đã merge). Không dùng clone để làm task mới; tạo worktree từ `main` mới fetch.
- Sao lưu MongoDB vẫn fail, issue #60 mở. Production **NOT READY**.

## 2. Quyết định

| Câu | Quyết định |
|---|---|
| Phạm vi phiên 50 | Chỉ Web Admin `/login` (người dùng yêu cầu) |
| Độ dài mật khẩu tối thiểu ở client | 6, khớp `LoginDto` (`@MinLength(6)`) trên BE `main` `9b494df`. Không đổi hợp đồng API |
| Ẩn icon native | Chỉ class `.login-password-input`, không áp toàn cục |
| Padding form | Giữ `p-8` như `main` (không đổi responsive) |
| Q182 | B, đã merge (#20) |
| Q183, tuỳ chọn C, Q180/Q181 | giữ nguyên như phiên 49 |

## 3. Việc còn lại (thứ tự đề xuất)

1. **Người dùng review Admin PR #9.** Nếu có góp ý: sửa trên `feat/admin-login-ui-polish` bằng commit `[fix]: thien ...` (không force push), chạy lại test/tsc/lint/build/E2E (mục 6.3).
2. **Người dùng merge #9.** Merge vào Admin `main` sẽ tự deploy Vercel Production. Sau đó:
   - Claude GET-kiểm: Production `/login` 200, chunk login không còn `Gateway:` và có `-ms-reveal` trong CSS;
   - người dùng mở `/login` trên **Edge**: chỉ 1 con mắt; đăng nhập bằng **tài khoản demo admin**. Không thử rate limit trên production (khoá 15 phút).
3. Từ phiên 49: GET-kiểm Production `/profile/taste-dna` (FE #20 đã merge); người dùng thử bằng tài khoản demo.
4. Q183 (BE, task riêng), tuỳ chọn C (`AiTasteDnaCard`), D5 giao diện Nutrition → D4 → audit Smart Food Planning.
5. Mở từ trước: Q167, Q6, Q143–Q168 …; sao lưu, #60.

## 4. Rủi ro và lưu ý

- `::-ms-reveal` phải đứng **riêng một rule**. Nếu gộp với `::-ms-clear`, minifier tạo một danh sách selector, Edge bỏ cả rule, và lỗi 2 con mắt quay lại.
- Kiểm `::-ms-reveal` bằng `getComputedStyle(el, '::-ms-reveal')` luôn trả chuỗi rỗng trong Chromium; phải kiểm CSSOM (`document.styleSheets`) hoặc chụp ảnh.
- Core giới hạn 10 lần đăng nhập / 15 phút / IP, tính cả lần thành công. E2E chạy lại → khởi động lại Core local.
- Placeholder mật khẩu bị cắt ở 360 px (có từ trước, chưa sửa).
- Chưa kiểm Safari/Firefox thật. Hai trình duyệt này không có icon native cho `type=password`.

## 5. Tuyệt đối không

- Không merge PR; không deploy; không đổi biến môi trường; không đụng Atlas hay dữ liệu production.
- Không sửa BE, AI, FE, Mobile trong Admin PR #9. Không đổi `src/shared/lib/axios.ts`, `getApiGatewayBaseUrl`, `NEXT_PUBLIC_API_URL`, `isAllowedPortalRole`.
- Không in key, secret, URL remote hay mật khẩu demo. Không force push. Không dùng `git stash` trần. Không add symlink `node_modules`.

## 6. Khôi phục phiên 51

### 6.1 Lệnh kiểm (chỉ đọc)

```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
gh pr view 9 -R maanxx/KLTN-123-GastroWise-Admin-FE --json state,headRefOid,mergedAt,mergeStateStatus,reviews,comments
gh pr checks 9 -R maanxx/KLTN-123-GastroWise-Admin-FE
gh pr list -R thienthiencute/KLTN-123-GastroWise-Docs --state all --limit 3
git -C wt-admin-login-ui status -sb
```

**Mong đợi:** Admin #9 head `3331b7a`, CI đạt; các `main` như mục 1, trừ khi người dùng đã merge.

**Nếu #9 đã merge:**
- Admin `main` đổi; `gh api "repos/maanxx/KLTN-123-GastroWise-Admin-FE/deployments?environment=Production" --jq '.[0].sha'` đúng SHA merge;
- lấy domain Production từ deployment đó (không đoán), rồi `curl` `/login` → 200.

### 6.2 Kiểm local nhanh

```
cd /Users/thin/Developer/Gastrowise/wt-admin-login-ui
npx tsc --noEmit -p tsconfig.json && npm test 2>&1 | grep -E "^ℹ (tests|pass|fail)" && npx next lint && npm run build
```

Mong đợi: tsc 0, 213/213, lint 0 lỗi / 10 cảnh báo, build OK.

### 6.3 Chạy lại E2E (nếu cần sửa PR)

Công thức (bộ test cũ nằm trong scratchpad phiên 50, có thể đã mất):
1. `docker run -d --rm --name gwlogin-e2e-mongo -p 127.0.0.1:27128:27017 mongo:7.0`.
2. Worktree BE tách rời từ `main` trong scratchpad + symlink `node_modules` từ `wt-be-nutrition-n3a` (cùng lock) → `npx nest build core-service` → `node -r tsconfig-paths/register dist/apps/core-service/apps/core-service/src/main.js`.
   - Env: `JWT_SECRET`, `JWT_REFRESH_SECRET`, `AUTH_ENCRYPTION_KEY` (64 hex), `INTERNAL_AI_KEY`, `GOOGLE_CLIENT_ID` (giả cũng được), `CORE_MONGODB_URI`, `CORS_ALLOWED_ORIGINS=http://127.0.0.1:3962`, `CORE_SERVICE_PORT=3961`;
   - DB thật là `gastro_core`, không phải tên trong URI.
3. `POST /api/v1/auth/register` 2 tài khoản; `mongosh gastro_core` đặt `role: "admin"` cho 1 tài khoản.
4. Admin: `NEXT_PUBLIC_API_URL=http://127.0.0.1:3961/api/v1 npm run build` → `npx next start -p 3962 -H 127.0.0.1`.
5. `playwright-core` + Edge (`/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge`), headless. Kịch bản: 45 kiểm tra liệt kê trong log phiên 50 mục 5.2.
6. Xong: tắt Core/Admin, dừng container, `git worktree remove` worktree BE, build lại Admin không có env E2E.

### 6.4 Prompt khôi phục phiên 51

> **GASTROWISE — SESSION 51: RECOVER FROM SESSION 50**
>
> **Đọc trước:**
> - `docs/development/handoffs/HANDOFF_SESSION_50.md`;
> - `docs/session-logs/2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md`.
>
> Cả hai ở Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff` (PR #9; nếu đã merge thì đọc trên `main`).
>
> **Kiểm thực tế** theo mục 6.1 (chỉ GET).
>
> **Đã xong, không làm lại:**
> - Admin login UI (Admin PR #9 `3331b7a`, CI 4/4, E2E Edge 45/45 × 2): 1 con mắt (ẩn `::-ms-reveal` có phạm vi), bỏ dòng Gateway, bỏ danh sách role ở mô tả, validation theo ô, chặn submit nhiều lần;
> - trang `/profile/taste-dna` (FE #20, đã merge).
>
> **Kết quả review của tôi cho Admin PR #9:** <đồng ý / cần sửa: ...>; đã merge: <có / chưa>.
>
> **Quyết định khác:** Q183: <...>; tuỳ chọn C: <...>; D5 Nutrition: <...>.
>
> **Việc:** làm theo mục 3. Báo cáo trước khi thay đổi; không merge, không deploy, không đổi env, không đụng Atlas.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_51.md` và log, push Docs (không force; nếu PR #9 đã merge thì tạo nhánh và PR Docs mới từ `main`).
