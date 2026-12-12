# Phiên 32 (2026-12-12): khôi phục, audit AI Nutrition, audit Free-First (dở)

- Thời gian: khoảng 10:00 → 13:40 UTC, 2026-12-12.
- Loại phiên: **chỉ đọc + lập kế hoạch**. Không sửa code, không tạo branch/worktree code, không commit/push code, không đụng DB (local/Atlas/production), không deploy, không cài package, không tải model.
- Commit duy nhất của phiên: commit tài liệu này trên nhánh Docs `docs/m13-3-session-handoff` (Docs PR #5).

| Phần | Kết quả |
| --- | --- |
| 1. Khôi phục ngữ cảnh | **PASS** |
| 2. Audit AI Nutrition Engine | **PASS WITH CONDITIONS** (license một số dataset/nguồn chưa xác minh trên file LICENSE gốc; chưa đo trên Modal) |
| 3. Audit Free-First Technology (Phase 1) | **PARTIAL**: người dùng dừng giữa chừng để bàn giao; mới xong phần quét code/dependency, chưa tra điều khoản dịch vụ, chưa viết báo cáo/roadmap |

---

## 1. Khôi phục ngữ cảnh

- Đọc `HANDOFF_SESSION.md` (bàn giao phiên 31 `d5d4d0d`), log `2026-12-12-ADMIN-BULK-APPROVAL.md`, `AGENTS.md` (Admin/Mobile; `CLAUDE.md` chỉ là `@AGENTS.md`).
- GitHub khớp bàn giao: `main` BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. Không có PR code mở. AI #6 (draft) và Docs #4–#8 vẫn mở. Issue BE #60 có 0 comment.
- Tất cả 40 worktree/clone đều sạch (2 worktree FE chỉ có symlink `node_modules`, không track). Duy nhất commit `75760b9` (`wt-be-avatar-normalization`) chưa có trên GitHub (đã biết từ phiên 18). Các nhánh "NO UPSTREAM" là bình thường (push qua URL sạch).
- Đo Render Core (GET công khai):
  - `GET /api/v1/reviews/restaurant/000000000000000000000000` → **200**: vẫn là bản trước #56.
  - `GET /api/v1/restaurants/recommended?...` → `degraded: true`.
  - **Mới:** `GET /api/v1/restaurants` có **`total` 134** (phiên 31: 31). Gồm 30 "(Demo)", **103 quán khớp tên trong `docs/audit/2026-12-12-cluster01-readiness.csv`** (nhóm A 73, **B 22 thiếu giá**, **C 8 ảnh sai**) và "Mì Vịt Tiềm Minh Mẫn". Như vậy có người đã duyệt 103 quán Cluster01 trên production **sau** bàn giao phiên 31 (có thể qua Admin #8). Claude không biết ai duyệt và không có quyền admin để kiểm tra.
- Sao lưu MongoDB: run lúc 2026-12-11 09:34 fail; **run mới lúc 2026-12-12 10:00:13 UTC cũng fail** (kiểm lúc 13:38 UTC).
- Đề xuất lúc khôi phục (chưa được trả lời): PR BE ẩn demo + N11. Người dùng chuyển sang task AI Nutrition.

## 2. Audit AI Nutrition Engine

Báo cáo đầy đủ: `docs/audit/2026-12-12-ai-nutrition-engine-audit.md` (bản gốc ở `/Users/thin/Developer/Gastrowise/AI-NUTRITION-AUDIT-2026-12-12.md`, ngoài mọi repo; bản bàn giao local `HANDOFF-AI-NUTRITION-S32.md` cùng thư mục).

Đã làm:
- Đọc code AI `main` `9932854` (worktree `wt-demo-ai`, detached): `vision_service.py`, `nutrition_data.py`, `api/v1/vision.py`, `router.py`, `schemas/vision.py`, `config.py`, `main.py`, `modal_app.py`, `Dockerfile`, `requirements*.txt`, `ai-ci.yml`, `data.yaml`, nhãn dataset, `docs/ai/FOOD_RECOGNITION.md`, test contract.
- Đọc metadata `best.pt` bằng `pickletools` (không unpickle): `DetectionModel`, `task: detect`, `yolo11m.yaml`, ultralytics 8.3.234, 50 epoch, 640, `license: AGPL-3.0`; metric valid P 0.620 / R 0.722 / mAP50 0.691 / mAP50-95 0.429.
- **Đo** bằng `.venv` có sẵn trong `KLTN-123-GastroWise-AI` (ultralytics 8.4.216, torch 2.8.0, CPU Apple Silicon), output vào scratchpad:
  - `val` trên tập test 100 ảnh: P 0.739, R 0.683, **mAP50 0.764, mAP50-95 0.437**; theo lớp (mAP50-95): Bột chiên 0.643, Bánh mì 0.503, Gỏi cuốn 0.404, Bún 0.323, Phở 0.311.
  - Độ trễ CPU: khoảng 107 ms/ảnh (30 ảnh).
  - Ảnh ghép 2×2 (Phở, Bún, Bột chiên, Bánh mì; 1 mẫu): trả Phở 0.76, Bánh mì 0.45, Bún 0.42, Phở 0.29; bỏ sót Bột chiên.
  - Sự cố nhỏ: `val` tự tạo `datasets/test/labels.cache` (untracked) trong `wt-demo-ai`; đã xoá, worktree sạch lại.
- Thống kê dataset: 1000 ảnh, chỉ bbox, **2/1000 ảnh có hơn 1 lớp**; không trùng ảnh gốc giữa các split (theo tên gốc trước `.rf.`).
- BE `d8d3811`: `search-by-image` 1 file, 8 MB, bỏ `detections`, chỉ trả `nutrition` món chính. FE (`e30cbae` ≈ `main`): AI Nutri dùng API thật, 1 ảnh. Mobile `5019d76`: `ai-nutri.tsx` **mô phỏng** (`SAMPLE_DISHES` + `setTimeout`).
- Nghiên cứu (web search): Ultralytics AGPL/Enterprise, RF-DETR, SAM 2, FoodSeg103, UECFoodPix, VinaFood21, Nutrition5k, ước lượng khẩu phần, Depth Anything V2, USDA FDC (CC0), Bảng thành phần thực phẩm VN 2007, ASEAN/Thai FCD, Modal pricing. Nguồn ở mục 14 của báo cáo.

Kết luận chính: chỉ có detection 5 món; dinh dưỡng là dict viết tay theo khẩu phần, không nguồn; **mặc định 450 kcal cho món lạ**; không tổng bữa ăn; cộng box sẽ tính trùng; ảnh hỏng → 500 lộ `str(e)`; suy luận chặn event loop; tài liệu lệch code; AI repo public không có LICENSE trong khi YOLO là AGPL-3.0.

Đề xuất (chưa duyệt): P1 "recipe-first"; milestone N0 → N5 (mục 11 của báo cáo); câu hỏi Q118–Q124.

## 3. Audit Free-First Technology (Phase 1): PARTIAL

Đã làm (chỉ đọc):
- `main` 6 repo không đổi (kiểm lại lúc bắt đầu task). Lấy cây file và file cấu hình qua `gh api` (`package.json`, `package-lock.json`, `.env.example`, `docker-compose.yml`, Dockerfile, workflow, `app.json`, `eas.json`, `LICENSE`) vào scratchpad. Chỉ đọc **tên** biến môi trường, không đọc giá trị `.env` thật.
- Quét license **toàn bộ package trong `package-lock.json` của `main`** (trường `license` của lockfile v3) cho BE/FE/Admin/Mobile; quét metadata Python trong `.venv` AI (phiên bản cũ hơn bản ghim, nhưng license các gói này không đổi giữa các phiên bản).

Phát hiện đã xác minh từ code/lockfile:

| Repo | Phát hiện | Mức |
| --- | --- | --- |
| BE | `@google/generative-ai`, model **`gemini-1.5-flash`** trong `contacts.service.ts` (phân loại liên hệ), **có fallback rule-based** khi lỗi hoặc không có key. Model này có thể đã bị Google ngừng (**chưa xác minh trong phiên**), khi đó luôn rơi về fallback | Free tier / rủi ro chi phí và ngừng dịch vụ |
| BE | Webhook Google Sheet tuỳ chọn (`GOOGLE_SHEET_WEBHOOK_URL`, không có trong `.env.example`) | Free |
| BE | `nodemailer` (MIT-0), mặc định `smtp.gmail.com` cho OTP/liên hệ | Free tier, có giới hạn gửi |
| BE | Google OAuth (`passport-google-oauth20`) | Free |
| BE | **`puppeteer` có trong `dependencies` nhưng không được dùng trong `apps/`/`libs/`** (chỉ có trong docs/lockfile); tải Chromium, tăng kích thước image | Nên gỡ (cần xác nhận script ngoài `apps/`, như `crawl-data.js`) |
| BE | Rate limit đăng nhập dùng bộ nhớ trong tiến trình; Redis không dùng (`REDIS_URL` chỉ để cảnh báo) | Free |
| BE | Sao lưu `mongodb-scheduled-backup.yml`: S3-compatible + **Object Lock (WORM)**, mã hoá; cần bucket S3 tương thích | Có nguy cơ phát sinh chi phí; chưa chọn nhà cung cấp |
| BE | `package.json` ghi `UNLICENSED`, repo public, không có file LICENSE | Rủi ro license dự án |
| FE | **`react-leaflet` 4.2.1 và `@react-leaflet/core` dùng Hippocratic License 2.1** (không phải license OSI, có điều kiện đạo đức), là dependency production | Cần quyết định (giữ và ghi nhận, hoặc dùng Leaflet thuần, BSD-2) |
| FE | Tile **trực tiếp `https://{s}.tile.openstreetmap.org`**: chịu chính sách sử dụng tile OSM (chưa kiểm attribution trong code) | Free có điều kiện |
| FE | Ảnh `images.unsplash.com` (19 chỗ), Google Fonts, cdnjs, flagcdn, link `shopeefood.vn`, `zalo.me`, `m.me` | Free / hotlink |
| Admin | `next/font/google`; `sharp` kéo theo `libvips` **LGPL-3.0** (gói binary, liên kết động) | Thường chấp nhận được |
| Admin | URL Unsplash/picsum còn trong code (chuẩn hoá ảnh/test) | Rà soát |
| Mobile | QR chia sẻ lịch trình qua **`api.qrserver.com`** (dịch vụ ngoài), mã hoá URL `https://gastrowise.app/itinerary/<id>` (chưa xác minh domain thuộc nhóm) | Free bên thứ ba; thay bằng thư viện QR local được |
| Mobile | Link Google Maps (URL scheme, không cần key), ảnh Unsplash, EAS Update (`u.expo.dev`) | Free tier |
| Mobile | `node-forge` (BSD-3 **hoặc** GPL-2.0, chọn BSD); `lightningcss` MPL-2.0; `@expo/ngrok-bin` (dev, không có trường license; binary ngrok độc quyền) | Chấp nhận được (dev) |
| Mobile | Có `LICENSE` MIT | — |
| AI | `ultralytics` **AGPL-3.0**; model HF `5CD-AI/Vietnamese-Sentiment-visobert` (license **chưa xác minh**); Open-Meteo API (điều khoản **chưa xác minh**); hosting Modal | Xem Q118 |
| Tất cả JS | Còn lại chủ yếu MIT/ISC/Apache/BSD; `busboy`/`streamsearch`/`pause`/`passport-strategy` không có trường license trong lockfile (thực tế là MIT, chưa kiểm file) | OK |

Chưa làm (để phiên sau tiếp tục, **không cần quét lại phần trên**):
1. Tra điều khoản và giới hạn hiện tại của: Render free (spin-down, giờ chạy/tháng), Vercel Hobby (điều khoản phi thương mại), MongoDB Atlas (tier đang dùng), Modal (đã có ở audit AI: $30 credit/tháng), Expo EAS free, GitHub Actions (repo public), Open-Meteo, OSM tile policy, Gemini (model và free tier), license model HF sentiment, Cloudflare R2/Backblaze B2 (Object Lock) cho sao lưu.
2. Repo Docs (40 file, không có dependency): chưa xem.
3. Viết báo cáo 7 mục theo yêu cầu (stack, bảng chi phí/license, giữ, thay thế, rủi ro, roadmap, test) và đề xuất task triển khai.

## 4. Lệnh và kiểm thử trong phiên

| Lệnh | Kết quả |
| --- | --- |
| `gh api repos/<repo>/commits/main`, `gh pr list`, `gh issue view 60`, `gh run list` (backup, CI) | Như mục 1 |
| `curl` GET Render Core (3 endpoint công khai) | 200 (bản cũ), 134 quán, `degraded` |
| `.venv/bin/python run.py` (ultralytics `val` + `predict`, CPU) | mAP50 0.764 / mAP50-95 0.437; 107 ms/ảnh |
| Python quét lockfile license (4 repo JS) | Bảng mục 3 |
| `importlib.metadata` (AI `.venv`) | ultralytics AGPL-3.0; còn lại MIT/BSD/Apache |
| Không chạy | `npm test`, `tsc`, lint, build, pytest, E2E: phiên không đổi code nên không cần |

## 5. File tạo ngoài repo (không chứa secret)

- `/Users/thin/Developer/Gastrowise/AI-NUTRITION-AUDIT-2026-12-12.md`, `/Users/thin/Developer/Gastrowise/HANDOFF-AI-NUTRITION-S32.md`.
- Scratchpad (có thể bị xoá): `/private/tmp/claude-501/s/415433312726/scratchpad/{aival,aipt,stack}`, `r.json`, `r2.json`.
- Memory Claude: `ai-nutrition-audit-s32.md`, `m13-audit-and-branch-state.md` (cập nhật).

## 6. Bảo mật

- Không in hay ghi secret. Không đọc giá trị `.env` thật (IDE có mở `KLTN-123-GastroWise-Mobile/.env`, chỉ chứa URL Render công khai).
- Q6 (token GitHub nằm trong URL `origin` của các clone) **vẫn chưa xử lý**; phiên này không in remote.
