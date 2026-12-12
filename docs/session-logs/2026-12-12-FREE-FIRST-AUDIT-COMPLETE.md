# Phiên 33 (2026-12-12): khôi phục, hoàn tất audit Free-First

- Loại phiên: **chỉ đọc + lập kế hoạch**. Không sửa code, không tạo branch/worktree code, không đụng DB, không deploy, không cài package.
- Commit duy nhất: báo cáo + bàn giao trên nhánh Docs `docs/m13-3-session-handoff` (Docs PR #5).

| Phần | Kết quả |
| --- | --- |
| Khôi phục | **PASS** |
| Audit Free-First (phần còn lại) | **PASS WITH CONDITIONS** |

## 1. Khôi phục
- `gh`: `main` BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5` (không đổi so với phiên 32). Không có PR code mở; AI #6 draft, Docs #4–#8 mở. Issue BE #60: 0 comment. Sao lưu: run 2026-12-12 10:00 UTC fail.
- Worktree/clone đều sạch. `wt-docs-m13-3` báo ahead 3 chỉ vì ref theo dõi local cũ (GitHub đã ở `22a6211`). Clone Mobile đang ở `91e55ee` (tổ tiên của `5019d76`, không có gì chưa push); có `dist/` bị ignore tạo lúc 2026-12-12 10:03 UTC.
- Render (GET công khai): `/health` 200 (cold start khoảng 36 s); **review probe 404 = đã có #56**; `GET /restaurants?limit=50` 3 trang, `total` 134, 30 "(Demo)"; `limit=200` → 400 (tối đa 100); gợi ý `degraded: true`.

## 2. Audit Free-First, phần làm trong phiên
- Tra điều khoản: Render Free, Atlas Free, Vercel Hobby, Modal, EAS Free, GitHub Actions, Open-Meteo, OSM tile, Gemini, Cloudflare R2, Backblaze B2 (web search, nguồn ở mục 8 báo cáo).
- `GET https://huggingface.co/api/models/5CD-AI/Vietnamese-Sentiment-visobert`: không có `license`; `uitnlp/visobert` cũng không.
- `git grep` trên `main`:
  - BE `contacts.service.ts:45` dùng `gemini-1.5-flash` (đã bị Google tắt 2025-09-29).
  - `puppeteer` chỉ xuất hiện trong `package.json` và 4 file tài liệu; không có trong `apps/`, `libs/`, `scripts/`, `crawl-data.js`.
  - BE `auth.controller.ts` `POST /auth/avatar` lưu bằng `multer.diskStorage`, trả `${PUBLIC_GATEWAY_URL}/uploads/avatars/<file>` (5 MB tối đa) → mất trên Render Free.
  - `scripts/backup/mongo-backup.sh:147` đặt `--object-lock-mode` và `--object-lock-retain-until-date` theo từng object → R2 không hỗ trợ qua S3 API; B2 phù hợp hơn.
  - FE `RestaurantMap.tsx` có attribution OSM; không có ghi nguồn Open-Meteo ở FE/Mobile.
  - Mobile `src/app/itinerary/[id].tsx:387` dùng `api.qrserver.com`; `react-native-svg` đã có sẵn.
- `dig gastrowise.app`: có bản ghi A, NS `domaincontrol.com`; chưa xác minh chủ sở hữu.
- Repo Docs: 40 file, không có dependency; file lớn nhất là bản báo cáo đồ án `.docx` khoảng 9 MB.

## 3. Kết quả
Báo cáo `docs/audit/2026-12-12-free-first-technology-audit.md` (8 mục: stack, chi phí/free tier/license, giữ, thay thế F1–F9, rủi ro R1–R8, roadmap, kiểm thử, nguồn). Câu hỏi mới Q130–Q133.

## 4. Lệnh và kiểm thử
| Lệnh | Kết quả |
| --- | --- |
| `gh api`, `gh pr list`, `gh issue view 60`, `gh run list` | Như mục 1 |
| `curl` GET Render Core | Như mục 1 |
| `git grep` / `git show` trên `main` các repo | Như mục 2 |
| Không chạy | test, tsc, lint, build: phiên không đổi code |

## 5. Phần 2: F1 avatar GridFS (PARTIAL)

Người dùng duyệt F1 (lưu avatar trong MongoDB, ưu tiên GridFS). Kết quả: code xong ở local, test tự động đạt, **E2E chưa chạy được**, **chưa commit/push/PR**. Người dùng dừng phiên để bàn giao.

Diễn biến:
1. `gh`: BE `main` `d8d3811`, không có PR mở, nhánh `feat/avatar-gridfs-storage` chưa tồn tại. Tạo worktree `/Users/thin/Developer/Gastrowise/wt-be-avatar-storage` từ `d8d3811`, nhánh `feat/avatar-gridfs-storage`, `node_modules` symlink sang clone BE (lockfile trùng).
2. Đọc luồng hiện tại: `POST /auth/avatar` dùng `multer.diskStorage` ghi vào `uploads/avatars`, trả `${PUBLIC_GATEWAY_URL}/uploads/avatars/<file>`; `main.ts` phục vụ tĩnh `/uploads/`; nginx có `location /uploads/`; `UpdateProfileDto.picture` nhận http(s) URL hoặc `/uploads/...`. Client: chỉ User FE upload (`profile.api.ts`), sau đó `PATCH /auth/profile`; Admin/Mobile chỉ hiển thị.
3. Chọn GridFS (lý do ở HANDOFF mục 5.31). 5 spec dựng `AuthController` nên tách `AvatarController` riêng để không phải sửa các spec đó.
4. Code + spec (danh sách file ở HANDOFF mục 7). Spec mới 21/21 ngay lần đầu; sửa ESLint (prettier, kiểu `any` trong bucket giả, 2 type assertion thừa).
5. Test: `test:microservices` 701/701, `tsc` OK, ESLint file mới 0 lỗi, `build:all` OK.
6. E2E (`run-e2e.sh`: container `mongo:7.0` riêng `gw-avatar-gridfs-e2e-mongo` cổng 127.0.0.1:27119, core từ `dist` cổng 3961, secret ngẫu nhiên trong `core.env` 0600): **core thoát khi khởi động** vì `GoogleStrategy` cần `GOOGLE_CLIENT_ID`; người dùng dừng lệnh. Sau đó đã kiểm: không còn container, không còn tiến trình ở cổng 3961, đã xoá `core.env`. Không bước E2E nào chạy.
7. Sao lưu code chưa commit: `wt-be-avatar-storage/.temp/avatar-gridfs-wip/s33/` (`tracked.patch`, `untracked.tgz`, `run-e2e.sh`).

Phát hiện phụ:
- 9 file avatar đang được track trong git BE (`uploads/avatars/`, 20 KB–704 KB), repo public (Q135). Đây cũng là số liệu dung lượng thực tế duy nhất có (Atlas production chưa xác minh).
- Các container `gastrowise-*` (core, planning, ai, nginx, mongo-test) đang chạy trên máy, không thuộc phiên này, không đụng tới.

Trạng thái: F1 **PARTIAL**. Việc tiếp theo ở HANDOFF mục 17 (phiên 34).
