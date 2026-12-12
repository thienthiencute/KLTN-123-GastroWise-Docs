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
