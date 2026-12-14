# Phiên 52 (2026-12-14): triển khai Restaurant Management & Data Governance

Bàn giao: `docs/development/handoffs/HANDOFF_SESSION_52.md`. Báo cáo audit: `docs/audit/2026-12-14-restaurant-management-audit.md`.

## 1. Khôi phục (08:20–08:30 UTC)

- Đọc `HANDOFF_SESSION.md` (đầu file, mục 5.49, 6, 17, 18), `HANDOFF_SESSION_51.md`, báo cáo audit (đủ 11 mục), log phiên 51.
- `gh api repos/<repo>/commits/main` + `gh pr list` cho 6 repo: mọi `main` như phiên 51 (BE `9b494df`, FE `9f326d4`, Admin `17b95ab`, Mobile `5019d76`, AI `c0d8124`, Docs `78bd74b`); chỉ Docs PR #9 mở (`5716e42`, `CLEAN`).
- `git status` toàn bộ clone + `wt-*`: sạch.
- `git fetch origin main` cho BE/FE/Admin/Mobile, kiểm lại bằng chứng R01, R02, R03, R04, R06, R13 bằng `git show origin/main:<file> | grep`: còn nguyên.
- Fallback mới: Mobile `ai-assistant.tsx:434` (Unsplash), `profile/edit.tsx:25` (SĐT người dùng mặc định `0912345678`).

## 2. Quyết định của người dùng

Q184–Q190, Q106, Q112: **APPROVED** (chi tiết `HANDOFF_SESSION_52.md` mục 2). Q185 = bản sửa chờ duyệt (không ghi đè công khai); Q186 = xoá mềm; Q187 = upload ảnh qua BE; Q188 = bỏ AI Tags & SEO giả; Q189 = chặn: tên/địa chỉ/toạ độ/Demo, cảnh báo: giá/giờ/ảnh/SĐT.

## 3. Kế hoạch

Mobile-1 → Web-1 → BE-1 → BE-2 → BE-3 → Admin-1 (bảng ở bàn giao mục 3). Câu hỏi mới Q191 (gán R04 BE, kiểm URL R09, upload Q187, R14 vào BE-4).

## 4. Nhật ký triển khai

### 4.1 Docs đầu phiên (08:30 UTC)
- Commit `2641f4e` trên Docs PR #9: `HANDOFF_SESSION_52.md` (bản đầu), log này, `HANDOFF_SESSION.md` (con trỏ, 5.50, 6, 17, Q106/Q112/Q184–Q191).

### 4.2 Mobile-1 (08:30–08:40 UTC) → Mobile PR #8 `018af92`
- Worktree `wt-mobile-null-data` từ `origin/main` `5019d76`; `node_modules` symlink tới `wt-demo-mobile` (cùng lockfile).
- Đọc tài liệu Expo 57 (`Linking`) theo `AGENTS.md`: `openURL('tel:…')` vẫn hỗ trợ; `canOpenURL` cần `LSApplicationQueriesSchemes` nên không dùng, chỉ bắt lỗi `openURL`.
- Đọc BE `normalizeRestaurantRating`: khi không có điểm trả `3.0` + `ratingScale: 'default'` → Mobile/Web ẩn; ghi cho BE-1.
- Test: `npm test` 86/86 (`main` 56); `npm run type-check` 0; `expo export` iOS + Android OK; test quét mã bắt được 5/2/1 mẫu cấm trên bản `main` của 3 file.
- 1 GET production công khai (không token) `restaurants?page=1&limit=100`: 200 (30 s); helper chạy 100/100 quán không lỗi; 69 quán SĐT `0901 234 567`, 30 "(Demo)", 1 quán SĐT sai định dạng, 1 quán không ảnh.
- CI: E2E PASS; Quality FAIL ở `expo-doctor` (bản vá Expo SDK 58 mới). `npx expo-doctor` trên `main` `5019d76` sạch (`wt-demo-mobile`) cho cùng lỗi → không do PR. Ghi vào mô tả PR, tạo **Q192**.

### 4.3 Web-1 (08:35–08:45 UTC) → FE PR #21 `3bcfe7b`
- Worktree `wt-fe-null-data` từ `origin/main` `9f326d4`; `node_modules` symlink tới `wt-fe-ai-nutrition-n4`.
- Phát hiện: Web đã trung thực phần lớn (FE #18); còn sót điểm 3.0 mặc định của Core, mục Yêu thích của khách lưu giá trị giả, store Yêu thích khởi tạo 2 quán mẫu (Unsplash, 4.8/4.9), trang chi tiết không có giá, giờ không đúng dạng bị báo thiếu, `tel:` từ chuỗi thô, tên quán mặc định trong giỏ hàng.
- Test: `npm test` 241/241 (`main` 220 đo trên bản `git archive`); tsc 0; `next lint` 0 lỗi / 474 cảnh báo (= `main`, từng file sửa không tăng); `next build` OK.
- E2E: playwright-core 1.66.0 (cài trong scratchpad) + Edge headless; `next start` 127.0.0.1:3962; API giả lập 127.0.0.1:3950 (2 quán: dạng hiện tại và dạng `null` + `status: closed`). 30/30 × 2. Hotline `tel:0909943237` ở Footer/FloatingSidebar là của GastroWise, loại khỏi phép kiểm `tel:` của quán. Đã tắt cả hai server.
- Ngoài phạm vi (ghi nhận): Footer hiện khoá dịch `footer.contact`; widget giỏ hàng nổi che một phần dòng giá.
- CI 4/4 xanh, `CLEAN` (08:42 UTC).

### 4.4 Cổng BE-1 (08:45 UTC): DỪNG
- Điều kiện "Mobile-1 và Web-1 CI xanh" chưa đạt (Mobile `expo-doctor`, Q192). Không bắt đầu BE-1.
- Kiểm tra chỉ đọc trước BE-1: Admin `main` chịu được `null`; AI/Planning không dùng mapper (`/internal/restaurants` đọc dữ liệu thô); mapper có 12 chỗ gọi.

## 5. Production / Atlas
- Đúng 1 GET công khai không token. Không ghi gì. Không migration. Không đăng nhập.
