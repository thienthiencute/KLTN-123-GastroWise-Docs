# Phiên 34 (2026-12-12): F1 avatar GridFS, E2E và PR

Tiếp nối phiên 33 phần 2 (`docs/session-logs/2026-12-12-FREE-FIRST-AUDIT-COMPLETE.md` mục 5). Kết quả:
- E2E với MongoDB thật **68/68 PASS**.
- Regression, tsc và build đạt.
- Đã mở **[BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62)** (`b53f057`); CI **xanh** (Build, Typecheck, Lint & Test + Python Syntax Check, cả run push và pull_request), MERGEABLE/CLEAN.
- Chưa merge, chưa deploy. Không đụng production và Atlas.

## 1. Khôi phục

GitHub khớp hoàn toàn bàn giao `aae82c1`:
- `main`: BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- Không có PR code mở.
- Issue #60 vẫn mở, 0 comment.
- Sao lưu: lần chạy cuối fail 12-12 10:00 UTC.

Worktree `wt-be-avatar-storage`:
- HEAD `d8d3811`, merge-base với `origin/main` là `d8d3811`.
- Đúng 8 file (5 sửa, 3 mới), trùng từng byte với bản sao lưu `.temp/avatar-gridfs-wip/s33/` (`cmp` patch và 3 file mới).

## 2. Cấu hình E2E

Script mới: `wt-be-avatar-storage/.temp/avatar-gridfs-wip/s34/run-e2e.sh`. Bản `s33` giữ nguyên; `.temp` bị gitignore.

**Biến môi trường:**
- Chỉ thêm `GOOGLE_CLIENT_ID=e2e-dummy-client-id.invalid`. `GoogleStrategy` được dựng lúc khởi động, và `passport-oauth2/lib/strategy.js:87` ném `OAuth2Strategy requires a clientID option` khi giá trị rỗng. Không test nào gọi `/auth/google`.
- **Không** thêm `GOOGLE_CLIENT_SECRET` (passport không kiểm) và `BACKEND_URL` (code đã có mặc định). Phiên 33 mục 17 định thêm cả 3, nhưng chỉ cần 1.
- Các secret khác (JWT, mã hoá, khoá nội bộ) sinh ngẫu nhiên bằng `openssl rand` vào `core.env` quyền 0600, xoá khi script thoát.

**Môi trường chạy:**
- Container `gw-avatar-gridfs-e2e-mongo` (`mongo:7.0`, nhãn `gw.e2e=avatar-gridfs`), cổng `127.0.0.1:27119`, DB `gw_avatar_e2e`.
- Core chạy từ `dist` (build lại từ code hiện tại) ở cổng 3961.
- Script kiểm 2 cổng còn trống trước khi chạy.

**Sửa so với `s33`:**
- Thêm ảnh JPEG thật (`sips`, kiểm magic `FF D8 FF`).
- Kiểm đủ 5 header bảo mật.
- Thêm case `text/plain`, id 24 ký tự không phải hex, id hex viết hoa.
- Upload lỗi không được lưu gì vào DB.
- Đọc một file `/uploads/avatars/*.png` thật đang track trong git (so byte); `PATCH` profile bằng URL cũ.
- Thêm user thứ hai.
- Kiểm mỗi file đủ chunk.
- So danh sách `uploads/avatars` trước và sau. Check cũ đòi thư mục rỗng, nên luôn fail sai vì đã có 9 file track sẵn.
- `docker rm -f -v`: xoá cả volume ẩn danh của image mongo.

## 3. Các lượt chạy

| Lượt | Kết quả | Nguyên nhân / xử lý |
|---|---|---|
| 1 | 55/67 | (a) 8 FAIL do **thứ tự trong script**: upload A rồi upload J *trước khi* PATCH profile sang A, nên A bị dọn đúng chính sách "giữ avatar trong profile và file mới nhất". Luồng User Web (`main` `6459537`, `profile/page.tsx`): chọn ảnh → upload → URL vào form → bấm Lưu → PATCH, khớp chính sách. Sửa script: PATCH A trước khi upload J. (b) ID hex viết hoa trả 404: `AVATAR_ID_PATTERN` có cờ `/i` có chủ đích, đây là ObjectId hợp lệ không tồn tại, nên 404 đúng tiêu chí. Thêm case 24 ký tự không phải hex → 400. (c) Query orphan sai (`cursor.map` trong mongosh) → `toArray()`. (d) **>5 MB trả 413**, lệch tiêu chí 400 |
| 2 | mất kết quả | Bước dọn `rm *.txt` xoá luôn file kết quả `.txt`. Đổi sang xoá đích danh |
| 3 | 67/68 | Chỉ còn >5 MB = 413. **Dừng trước commit, hỏi người dùng** |
| 4 | **68/68** | Người dùng chọn **giữ 413**: multer `limits.fileSize` trả 413 Payload Too Large, giống `main` và endpoint ảnh nhà hàng. Ghi quyết định trong script |

Kết quả cuối theo nhóm:
1. Upload PNG và JPEG → 201, `{ picture }`; GET → 200, byte trùng, đúng `Content-Type`, `nosniff`, CSP `default-src 'none'; sandbox`, `Cache-Control` immutable, CORP.
2. >5 MB → 413; HTML giả PNG, PNG khai JPEG, `text/plain` → 400; không token → 401; không lưu gì.
3. ID sai (`not-an-id`, 12 ký tự, 24 ký tự không phải hex) → 400; ID hợp lệ không tồn tại (chữ thường/hoa) → 404.
4. Sau các upload lỗi: profile vẫn là A, A vẫn đọc được.
5. URL cũ `/uploads/avatars/<file>` → 200, byte trùng file trên đĩa; file không có → 404; `PATCH /auth/profile` với URL cũ → 200.
6. Restart core: A (PNG) và J (JPEG) vẫn đọc được, byte trùng.
7. Dừng MongoDB:
   - GET → 503 `{"message":"Avatar storage is temporarily unavailable","error":"Service Unavailable","statusCode":503}`, không lộ chi tiết.
   - Upload bị từ chối với **401**, vì `JwtStrategy` không đọc được user. Đây là hành vi có sẵn, ngoài phạm vi F1.
   - Bật lại MongoDB → GET 200, byte trùng, profile còn nguyên.
8. Giới hạn lưu trữ:
   - Mỗi owner tối đa 2 file; file cũ không dùng bị dọn.
   - Upload của user 2 không đụng file của user 1; tổng 3 file.
   - Metadata `contentType, kind, ownerId, schemaVersion`; 0 chunk mồ côi; mọi file đủ chunk.
9. `uploads/avatars` không đổi: không ghi file ra đĩa.

**Dọn dẹp, đã kiểm sau mỗi lượt:**
- Không còn container avatar; không có volume dangling mới (so danh sách trước/sau, trước có 33 volume không thuộc phiên này); cổng 27119/3961 trống; không còn tiến trình core.
- Stack `gastrowise-*` (5 container) giữ nguyên ID và uptime.
- Log giữ ở `.temp/avatar-gridfs-wip/s34/` (`e2e-result.log`, `core.log`, `test-microservices.log`, `build.log`).

## 4. Regression và chất lượng

| Lệnh | Kết quả |
|---|---|
| `npx jest apps/core-service/src/auth/avatar.controller.spec.ts` | 21/21 |
| `npm run test:microservices` | **701/701**, 65 suite (bằng mốc phiên 33) |
| `npx tsc -p tsconfig.build.json --noEmit` | 0 lỗi |
| `npx tsc -p apps/core-service/tsconfig.app.json --noEmit` | 0 lỗi |
| `npx tsc -p tsconfig.json --noEmit` (gồm spec) | 10 lỗi, đều ở file `*.spec.ts` mà F1 không đụng. Clone BE local cũ (`1ee3d42`) có 9 lỗi cùng loại |
| `npx eslint` 8 file F1 (không `--fix`) | 3 vấn đề ở handler Google OAuth trong `auth.controller.ts`; `main` có đúng 3 vấn đề này (lệch số dòng). File mới 0 lỗi |
| `npm run build:all` | OK |

## 5. Commit, push, PR

- `git add` đích danh 8 file. Commit `b53f057` `[feat]: thien store user avatars in mongodb gridfs` (kèm `Co-Authored-By`).
- Push qua `https://github.com/maanxx/KLTN-123-GastroWise-BE.git` (URL sạch); `ls-remote` khớp `b53f057`.
- [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) vào `main`. Mô tả gồm implementation, tương thích API, lý do chọn GridFS, E2E 68/68, test, giới hạn đã biết.
- CI xanh (2 workflow run, mỗi run 2 job), `mergeStateStatus` CLEAN, 0 review.
- Không merge, không deploy, không sửa DB production hay Atlas.

## 6. Rủi ro còn lại

- Upload khi DB tắt trả 401 (JwtStrategy), không phải 503. Có sẵn từ trước, ngoài F1.
- `PATCH /auth/profile` nhận mọi URL http(s), kể cả URL avatar đã bị dọn. Validation có sẵn; luồng User Web không gặp.
- Sau khi merge và deploy, Render cần `PUBLIC_GATEWAY_URL` đúng origin công khai.
- Q134 (nén/giảm giới hạn), Q135 (9 avatar track trong git public): chưa trả lời.
- Dung lượng Atlas production chưa xác minh.

## 7. Bàn giao cuối phiên (14:25 UTC)

- **Phân loại:** F1 **PASS WITH CONDITIONS**. Còn chờ: review/merge PR #62, deploy Render, `PUBLIC_GATEWAY_URL`, thử upload thật một lần.
- **Audit lại:** `main` 6 repo không đổi. PR #62 OPEN/CLEAN/CI xanh/0 review. Issue #60 OPEN. Sao lưu vẫn fail (10:00 UTC).
- **Worktree:** chỉ có symlink `node_modules` chưa track ở `wt-fe-card-redesign` và `wt-fe-honest-detail`, đều có từ trước. `wt-be-avatar-storage` sạch, `b53f057` == remote.
- **Phiên này không làm:** E2E trên stack đầy đủ (nginx + gateway), upload trên Render/production, đo dung lượng Atlas.
