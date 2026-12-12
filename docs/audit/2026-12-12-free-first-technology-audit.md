# GastroWise: Audit công nghệ Free-First (Phase 1)

- Ngày: 2026-12-12 (phiên 32 làm phần quét code và lockfile; phiên 33 tra điều khoản dịch vụ, hoàn tất báo cáo).
- Phạm vi: 6 repo, đọc trên `main`: BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- Loại công việc: **chỉ đọc**. Không sửa code, không đụng database, không đổi cấu hình deploy.
- Kết luận: **PASS WITH CONDITIONS.** Stack hiện tại phần lớn miễn phí và dùng mã nguồn mở, đủ cho demo và bảo vệ đồ án. **Không cần thay stack.** Có 4 điểm làm hỏng demo hoặc mất dữ liệu nếu không xử lý (mục 5, rủi ro R1–R4) và 4 điểm license cần người dùng quyết định.
- Bằng chứng code và lockfile chi tiết: `docs/session-logs/2026-12-12-AI-NUTRITION-FREE-STACK-AUDIT.md`, mục 3. Riêng AI Nutrition: `docs/audit/2026-12-12-ai-nutrition-engine-audit.md`.
- Điều khoản dịch vụ thay đổi theo thời gian. Mọi con số ở mục 2 là theo tài liệu tra ngày 2026-12-12 (nguồn ở mục 8). Khi nộp đồ án nên kiểm lại.

## 1. Stack hiện tại

| Lớp | Thành phần | Nơi chạy | Ghi chú |
| --- | --- | --- | --- |
| BE Core, Planning | NestJS (Node), microservices | Render Free, 2 web service (`gastrowise-core`, `gastrowise-planning`) | Upload avatar dùng `multer.diskStorage` |
| DB | MongoDB | Atlas (tier chưa xác minh; giả định M0 Free) | Mongoose |
| AI | FastAPI, ultralytics YOLO11m, transformers (ViSoBERT sentiment), Open-Meteo | Modal (Starter) | Core gọi qua HTTP, có fallback `degraded` |
| User FE | Next.js, Leaflet + `react-leaflet`, tile OSM | Vercel Hobby | |
| Admin FE | Next.js | Vercel Hobby | |
| Mobile | Expo (React Native) | EAS Build và EAS Update (Free) | QR chia sẻ qua `api.qrserver.com` |
| Email | `nodemailer`, mặc định `smtp.gmail.com` | Gmail | OTP, liên hệ |
| LLM | `@google/generative-ai`, model `gemini-1.5-flash` | Google | Chỉ để phân loại form liên hệ, có fallback rule-based |
| Đăng nhập | Google OAuth (`passport-google-oauth20`) | Google | Miễn phí |
| CI | GitHub Actions (runner chuẩn) | GitHub | |
| Sao lưu | `mongodump` + mã hoá + upload S3-compatible có Object Lock | GitHub Actions | **Chưa có nơi lưu, workflow fail mỗi ngày** |

## 2. Chi phí, free tier và license

### 2.1 Dịch vụ

| Dịch vụ | Free tier (theo tài liệu) | Áp vào GastroWise | Đánh giá |
| --- | --- | --- | --- |
| Render Free | 750 giờ instance mỗi tháng **dùng chung cho cả workspace**; spin down sau 15 phút không có request, khởi động lại khoảng 1 phút; hết giờ thì mọi service free bị tạm dừng tới đầu tháng sau; **filesystem tạm thời, mất khi redeploy, restart, spin down; không gắn được persistent disk** | 2 service. Ping giữ thức cả 2 suốt 24/7 tốn khoảng 1.488 giờ, vượt 750. Avatar upload nằm trên ổ đĩa tạm | **Có rủi ro** (R1, R2) |
| MongoDB Atlas Free (M0) | 512 MB; giới hạn 100 thao tác/giây; giới hạn lưu lượng theo 7 ngày; backup của Atlas cho cluster Free là tính phí ($0.10/ngày, tối đa $3/tháng, đang private preview) | Dữ liệu hiện nhỏ (khoảng 300 quán) | Đủ dùng; **phải tự sao lưu** (R3) |
| Vercel Hobby | Chỉ cho mục đích **cá nhân, phi thương mại**; thương mại phải dùng Pro | FE, Admin | Đủ cho đồ án; nếu thương mại hoá phải đổi |
| Modal Starter | $0 phí gói + $30 credit compute mỗi tháng, tính theo giây | AI service | Đủ nếu ít request; hiện AI luôn `degraded` (nguyên nhân chưa rõ, Q15) |
| Expo EAS Free | 15 build Android + 15 build iOS mỗi tháng (hàng đợi ưu tiên thấp); EAS Update tới 1.000 MAU; Free không bị tính phí vượt mức, hết quota thì chờ tháng sau | Mobile | Đủ |
| GitHub Actions | Runner chuẩn miễn phí, không giới hạn phút cho repo public; larger runner luôn tính phí | CI 6 repo, sao lưu | Đủ (không dùng larger runner) |
| Open-Meteo | Miễn phí khi **phi thương mại**, dưới 10.000 request/ngày; dữ liệu CC BY 4.0, **phải ghi nguồn**; không cam kết dịch vụ | AI `weather_service.py` | Đủ cho đồ án; **chưa có dòng ghi nguồn** trên FE/Mobile |
| Tile OSM (`tile.openstreetmap.org`) | Theo chính sách sử dụng tile: năng lực có hạn, cần attribution, Referer/User-Agent hợp lệ; dùng nhiều phải tự host hoặc dùng bên thứ ba | FE `RestaurantMap.tsx` | Đủ (lưu lượng thấp, **đã có attribution**) |
| Gemini API | **`gemini-1.5-flash` đã bị Google tắt ngày 2025-09-29**; free tier thay đổi liên tục | BE `contacts.service.ts` | Hiện **luôn chạy fallback rule-based**; dependency thừa |
| Gmail SMTP | Có giới hạn gửi mỗi ngày (con số **chưa tra lại**) | OTP, liên hệ | Đủ cho demo |
| `api.qrserver.com` | Dịch vụ QR miễn phí của bên thứ ba | Mobile chia sẻ lịch trình | Phụ thuộc ngoài không cần thiết; nội dung QR trỏ `https://gastrowise.app/...` (domain đã có người đăng ký, NS `domaincontrol.com`, **chưa xác minh thuộc nhóm**) |
| Cloudflare R2 (đề xuất cho sao lưu) | 10 GB-tháng Standard miễn phí; egress miễn phí; **bucket lock chỉ cấu hình qua dashboard/Wrangler/API, không qua S3 API** (`PutObjectLockConfiguration` và header object lock không hỗ trợ) | Script sao lưu đặt `--object-lock-mode` theo từng object | **Không tương thích script hiện tại** nếu không sửa |
| Backblaze B2 (đề xuất cho sao lưu) | 10 GB đầu miễn phí, không giới hạn thời gian; Object Lock không phụ phí; API S3-compatible | Như trên | **Phù hợp nhất**; cần chạy thử upload có object lock trước khi chốt |

### 2.2 License mã nguồn và model

| Thành phần | License | Đánh giá |
| --- | --- | --- |
| Phần lớn package JS (4 repo), Python AI | MIT, ISC, Apache-2.0, BSD | OK |
| `ultralytics` (YOLO11m) | **AGPL-3.0** (áp lên cả model fine-tune) | Q118: công bố mã nguồn theo AGPL hoặc chuyển RF-DETR (Apache-2.0) |
| `react-leaflet`, `@react-leaflet/core` (FE) | **Hippocratic-2.1** (không phải license OSI, có điều kiện đạo đức) | Q126: giữ và ghi nhận, hoặc dùng Leaflet thuần (BSD-2) |
| Model `5CD-AI/Vietnamese-Sentiment-visobert` | **Không khai báo license** (API Hugging Face: không có `license` trong card và tag; model gốc `uitnlp/visobert` cũng không có tag license) | Coi như **chưa được cấp phép**; cần ghi rủi ro hoặc thay (Q131) |
| `sharp` → `libvips` (Admin) | LGPL-3.0, liên kết động | Chấp nhận được |
| `node-forge` (Mobile) | BSD-3 hoặc GPL-2.0 (chọn BSD) | OK |
| `@expo/ngrok-bin` (Mobile, dev) | Binary độc quyền | Chỉ dùng lúc dev, OK |
| License của chính dự án | BE `UNLICENSED`, BE/FE/Admin/AI **không có file LICENSE** dù repo public; Mobile có MIT | Q132: chọn license (liên quan AGPL ở Q118) |
| Dataset 1000 ảnh, bảng dinh dưỡng | Không rõ nguồn | Xem audit AI Nutrition (Q119, Q124) |

## 3. Giữ nguyên

Các thành phần sau miễn phí, mã nguồn mở hoặc free tier đủ dùng, **không cần đổi**: NestJS, Next.js, Expo, FastAPI, MongoDB (Atlas Free), Vercel Hobby (trong phạm vi đồ án), EAS Free, GitHub Actions, Google OAuth, `nodemailer` + Gmail, Leaflet + tile OSM (đã có attribution), Open-Meteo (phi thương mại), Modal Starter, rate limit trong bộ nhớ (không cần Redis).

## 4. Đề xuất thay thế hoặc gỡ (phạm vi nhỏ, không đổi kiến trúc)

| ID | Việc | Lý do | Thay bằng | License / chi phí |
| --- | --- | --- | --- | --- |
| F1 | Lưu avatar bền vững | Render Free xoá file khi restart, spin down. Avatar user upload sẽ thành link hỏng sau khoảng 15 phút không có request | (a) MongoDB GridFS trong DB hiện có, nén ảnh nhỏ (đề xuất); (b) Cloudinary Free (dịch vụ đóng, cần tài khoản) | (a) không thêm dịch vụ, tốn dung lượng 512 MB; (b) miễn phí có hạn mức |
| F2 | Nơi lưu bản sao lưu | Workflow fail mỗi ngày, chưa có bản sao lưu nào | Backblaze B2 (Object Lock qua S3 API, 10 GB miễn phí) | Miễn phí trong 10 GB; người dùng tự tạo tài khoản và secret |
| F3 | Gỡ Gemini khỏi phân loại liên hệ | Model đã bị tắt; luôn chạy fallback | Chỉ giữ phân loại rule-based đang có; gỡ `@google/generative-ai` | Bớt một API ngoài |
| F4 | Gỡ `puppeteer` khỏi dependency BE | Không có file nào trong `apps/`, `libs/`, `scripts/`, `crawl-data.js` import (đã `git grep` trên `d8d3811`; chỉ còn trong tài liệu); tải thêm Chromium khi `npm ci` | Gỡ hẳn | Image nhẹ hơn, CI nhanh hơn |
| F5 | QR tạo tại máy trên Mobile | Phụ thuộc `api.qrserver.com`, gửi link lịch trình ra bên thứ ba | `react-native-qrcode-svg` (dùng `react-native-svg` đã có sẵn; license cần kiểm khi làm) | Bỏ 1 dịch vụ ngoài; nội dung link cần Q133 |
| F6 | Ghi nguồn Open-Meteo | CC BY 4.0 bắt buộc attribution | Dòng "Dữ liệu thời tiết: Open-Meteo.com" nơi hiển thị gợi ý theo thời tiết | Không tốn phí |
| F7 | `react-leaflet` | Hippocratic-2.1 | Leaflet thuần (BSD-2), chỉ 1 component `RestaurantMap.tsx` dùng | Tuỳ Q126 |
| F8 | Model sentiment | Không có license | Giữ, ghi rủi ro trong báo cáo đồ án; hoặc thay model có license rõ (cần khảo sát, chưa làm) | Tuỳ Q131 |
| F9 | YOLO AGPL | Xem audit AI Nutrition | Tuỳ Q118 | |

## 5. Rủi ro

| ID | Rủi ro | Mức | Xử lý |
| --- | --- | --- | --- |
| R1 | Avatar upload mất sau restart/spin down Render | **Cao** (lỗi thấy được khi demo) | F1 |
| R2 | Ping giữ thức cả Core và Planning 24/7 vượt 750 giờ, toàn bộ service free bị tạm dừng tới đầu tháng sau | **Cao** nếu ai đó bật cron ping | Chỉ ping trong khung giờ demo, hoặc chỉ giữ thức Core; không ping 24/7 |
| R3 | Không có bản sao lưu nào trong khi production đã có dữ liệu thật; Atlas Free không có backup miễn phí | **Cao** | F2, sau đó chạy restore drill |
| R4 | AI luôn `degraded` | Trung bình (gợi ý vẫn có fallback `nearby`) | Q15: cần log Modal |
| R5 | License: AGPL (YOLO), Hippocratic (`react-leaflet`), model sentiment không license, repo không có LICENSE | Trung bình (rủi ro khi bảo vệ, công bố) | Q118, Q126, Q131, Q132 |
| R6 | Vercel Hobby và Open-Meteo free chỉ cho phi thương mại | Thấp (đồ án) | Ghi trong báo cáo; đổi nếu thương mại hoá |
| R7 | QR trỏ domain `gastrowise.app` có thể không thuộc nhóm | Trung bình (người quét mở trang của người khác) | Q133 |
| R8 | Phụ thuộc free tier có thể đổi điều khoản bất cứ lúc nào | Thấp | Kiểm lại trước ngày bảo vệ |

## 6. Roadmap theo mức ưu tiên

Mỗi dòng là một PR độc lập, một repo. Không PR nào đổi API contract.

| Ưu tiên | Task | Repo | Quy mô | Phụ thuộc |
| --- | --- | --- | --- | --- |
| P0 | F2 Sao lưu: người dùng tạo bucket B2 có Object Lock + secret; Claude chạy tay workflow, rồi restore drill | BE (không đổi code nếu B2 tương thích) | Nhỏ | Q128, người dùng đặt secret |
| P0 | F1 Avatar bền vững | BE | Vừa | Q130 |
| P0 | Vận hành: quy tắc ping Render (R2) | Docs | Rất nhỏ | |
| P1 | F3 + F4: gỡ Gemini và `puppeteer` | BE | Nhỏ | Q127 |
| P1 | F5 QR local | Mobile | Nhỏ | Q133 |
| P1 | F6 ghi nguồn Open-Meteo | FE (+ Mobile nếu có hiển thị) | Rất nhỏ | |
| P2 | F7 Leaflet thuần | FE | Nhỏ | Q126 |
| P2 | F8, F9, LICENSE dự án | AI, tất cả | Tuỳ quyết định | Q118, Q131, Q132 |
| (song song) | AI Nutrition N0 | AI | Nhỏ | Q121 (audit riêng) |

Việc deploy treo từ trước (không thuộc Free-First nhưng vẫn chặn deploy): issue BE #60, ẩn demo + N11, dọn nội dung giả trên FE.

## 7. Kiểm thử cho từng task

| Task | Kiểm thử |
| --- | --- |
| F1 | Spec cho lưu và đọc avatar (đúng kiểu file, giới hạn 5 MB, chặn file giả ảnh như hiện có); `npm run test:microservices` (mốc 681); `npx tsc -p tsconfig.build.json --noEmit`; E2E local: upload, restart container core, avatar vẫn tải được |
| F2 | `workflow_dispatch` một lần; kiểm object có retention trên B2; chạy `mongodb-weekly-restore-drill.yml`; không in secret |
| F3, F4 | Spec contacts với và không có `GEMINI_API_KEY` (phải ra cùng kết quả rule-based); `npm ci` sạch; toàn bộ suite BE; build Docker core |
| F5 | Test render QR (snapshot hoặc kiểm giá trị); `npm test` Mobile (mốc 56); kiểm không còn request tới `api.qrserver.com` |
| F6, F7 | `npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build` ở FE; kiểm bản đồ hiển thị và attribution trên trình duyệt |
| Chung | CI xanh trên PR; người dùng review; không merge, không deploy production |

## 8. Nguồn (tra ngày 2026-12-12)

- Render Free: https://render.com/docs/free , https://render.com/docs/disks
- Atlas Free: https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/ , https://www.mongodb.com/docs/atlas/backup/cloud-backup/free-cluster-backup/
- Vercel Hobby: https://vercel.com/docs/limits/fair-use-guidelines , https://vercel.com/terms
- Modal: https://modal.com/pricing
- Expo EAS: https://expo.dev/pricing , https://docs.expo.dev/billing/faq/
- GitHub Actions: https://docs.github.com/en/billing/concepts/product-billing/github-actions
- Open-Meteo: https://open-meteo.com/en/terms
- OSM tile policy: https://operations.osmfoundation.org/policies/tiles/
- Gemini deprecations, changelog: https://ai.google.dev/gemini-api/docs/deprecations , https://ai.google.dev/gemini-api/docs/changelog
- Cloudflare R2: https://developers.cloudflare.com/r2/buckets/bucket-locks/ , https://developers.cloudflare.com/r2/api/s3/api/ , https://developers.cloudflare.com/r2/pricing
- Backblaze B2: https://www.backblaze.com/cloud-storage/pricing , https://www.backblaze.com/cloud-storage/solutions/backup-and-archive
- Model sentiment: https://huggingface.co/5CD-AI/Vietnamese-Sentiment-visobert (và `GET https://huggingface.co/api/models/5CD-AI/Vietnamese-Sentiment-visobert`)

Chưa xác minh: tier Atlas thật của production (cần Q110), con số giới hạn Gmail SMTP, B2 nhận header object lock của AWS CLI trong thực tế (cần chạy thử), license `react-native-qrcode-svg`.
