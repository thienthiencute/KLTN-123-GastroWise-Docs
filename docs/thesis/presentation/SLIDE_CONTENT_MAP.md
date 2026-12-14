# Đối chiếu slide, nguồn và bằng chứng

> Áp dụng cho `SLIDE_OUTLINE_VI.md` và `SLIDE_OUTLINE_EN.md` (cùng số slide, cùng nội dung).
> Mọi SHA và số liệu kiểm ngày **14/12/2026, phiên 55**.
> `main` khi kiểm: BE `9b494df`, User FE `154def7`, Admin FE `17b95ab`, Mobile `fac4aa0`, AI `c0d8124`, Docs `78bd74b`.

## 1. Mức bằng chứng

Kế thừa phân loại trong `docs/thesis/report/01-source-audit/00-audit-overview.md`, bổ sung 3 mức:

| Mức | Nghĩa |
|---|---|
| **SRC** | Đã đọc mã nguồn trên `main` hiện tại (Source Verified) |
| **CI** | Có lần chạy GitHub Actions `success` trên đúng SHA `main` (Test Passed) |
| **GET** | Đã gọi GET công khai tới bản triển khai ngày 14/12/2026 và thấy kết quả. Không đăng nhập, không ghi dữ liệu |
| **ĐO** | Số đo có trong tài liệu của repository, kèm cách đo |
| **TỔNG HỢP** | Đo trên dữ liệu tổng hợp (synthetic), không phải dữ liệu thật |
| **CHƯA LÀM** | Không có mã triển khai, hoặc chỉ có giao diện hoặc mô phỏng |
| **CẦN XÁC MINH** | Chưa đủ bằng chứng; xem mã V.. trong `MISSING_ASSETS_AND_INFORMATION.md` |

## 2. Số liệu dùng trên slide

| Số liệu | Giá trị | Mức | Nguồn |
|---|---|---|---|
| Test Backend | 912/912, 71 bộ test | CI | BE run `49048647340` trên `9b494df` (log Jest: "Tests: 912 passed") |
| Test Web khách hàng | 241/241 | CI | FE run `49255849706` trên `154def7` (`# pass 241`) |
| Test Web quản trị | 213/213 | CI | Admin run `49240435865` trên `17b95ab` (`# pass 213`) |
| Test Mobile | 86/86 | CI | Mobile run `49255791461` trên `fac4aa0` |
| E2E Mobile ↔ Gateway ↔ Backend | 11 bước PASS | CI | Mobile run `49255791442`. Lưu ý: bước REST-03 (thời tiết) PASS khi nhận **503**, vì CI không chạy AI |
| Test AI | 231 (171 + 36 + 24), cả 3 lượt `OK` | CI | AI run `49004037883` trên `c0d8124` |
| Tổng test tự động | 1.683 | CI | Cộng 5 dòng trên (912 + 241 + 213 + 86 + 231) |
| E2E trình duyệt Edge | 45/45 (chạy 2 lần), Web khách hàng và Web quản trị | ĐO (local) | Log phiên 49 (`2026-12-14-SESSION-49-TASTE-DNA-WEB.md`) và phiên 50 (`2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md`), Docs PR #9. Core local `9b494df` + MongoDB tạm |
| Số quán công khai | 134, trong đó 30 tên có "(Demo)" | GET | `GET /api/v1/restaurants?limit=100&page=1..2` trên Core (Render), 14/12/2026 |
| Nhận diện ảnh: lớp | 5 (Banh-Mi, Bot Chien, Bun, Goi-Cuon, Pho) | SRC | AI `data.yaml` (`nc: 5`) |
| Nhận diện ảnh: ngưỡng | 0,45 | SRC | AI `app/core/vision_service.py` (`CONFIDENCE_THRESHOLD`) |
| Nhận diện ảnh, có CLAHE (như bản triển khai) | top-1 0,66 (66 đúng / 11 sai / 23 từ chối), mAP50 0,653, p50 104 ms | ĐO | AI `docs/ai/AI_NUTRITION_N0.md` mục 4.1, test split 100 ảnh, Mac CPU |
| Nhận diện ảnh, không CLAHE | top-1 0,70, mAP50 0,714 | ĐO | như trên |
| Hybrid so với baseline | NDCG@10 0,7930 → 0,9161; MAP@10 0,6580 → 0,7781; vi phạm chế độ ăn 0 | TỔNG HỢP | AI `evaluation/reports/latest_comparison.md` (`gastrowise_synthetic_benchmark_v1`: 24 dòng, 22 quán giả lập, 10 hồ sơ, seed 42 theo `05-ai-audit.md`) |
| Trọng số khi người dùng mới | taste 0,65 · CF 0 · env 0,35 · λ khoảng cách 0,12 | GET | `GET /api/v1/restaurants/recommended?limit=3`, `isColdStart: true` |
| Dinh dưỡng chính thức | 0/5 món `official: true` | GET | `GET /api/v1/nutrition/dishes` |
| Timeout AI trong Planning | 3,5 giây → Greedy | SRC (audit) | `analysis/10-system-architecture-analysis.md`; `uml/gastrowise-itinerary-flow.png` |
| Cập nhật Taste DNA theo đánh giá | EMA α = 0,15 | SRC (audit) | `analysis/00-project-overview.md` mục 2.4 |

## 3. Đối chiếu từng slide

| Slide | Ý chính | Mức | Nguồn | Ghi chú |
|---|---|---|---|---|
| 1 | Tên đề tài VI/EN | SRC | `report/REPORT_OUTLINE.md` | Tên SV, GVHD, ngày: I01–I03 |
| 2 | 4 vấn đề người dùng | Định tính | `report/GastroWise_Graduation_Thesis.docx` (Abstract, Chương 1) | Không có số liệu thị trường (I05) |
| 3 | Mục tiêu và phạm vi; ngoài phạm vi: đặt bàn, thanh toán, đơn hàng, thông báo | SRC | `01-source-audit/09-known-limitations.md` §2; kiểm lại 14/12: BE không có module reservation; `notification` chỉ có schema | |
| 4 | 3 nhóm người dùng và nhu cầu | SRC | Admin FE: các trang `restaurants`, `reviews`, `users`, `owner-reviews`, `data-quality`; RBAC: log `2026-12-09-GRANULAR-RBAC.md` | |
| 5 | Kiến trúc Gateway + 3 service + 2 DB; AI chỉ nội bộ, chỉ đọc `gastro_core` | SRC | `analysis/10-system-architecture-analysis.md`; `architecture/gastrowise-system-architecture.png` | Nginx trong bản triển khai: **CẦN XÁC MINH** (V06) |
| 6 | Phiên bản công nghệ | SRC | `package.json` trên `main`: FE next 14.2.35, Admin next 15.5.29, Mobile expo ~58.1.1 / RN 0.88.1, BE @nestjs/core ^11.0.1; AI `requirements.txt`: fastapi 0.165.0, scikit-learn 1.9.1, transformers 5.25.0, ultralytics 8.4.225 | OR-Tools **không** có trong `requirements.txt` (V05) |
| 6 | Triển khai Vercel, Render, Modal, Atlas, EAS | GET + log | GET Vercel / Render 14/12; Modal: log phiên 47 (`2026-12-13-SESSION-47.md`); EAS: `docs/audit/MOBILE_BACKEND_CONNECTIVITY_AUDIT.md` | |
| 7 | Vai trò service, khóa nội bộ, fallback 3,5 giây | SRC (audit) | `analysis/10-…`, `01-source-audit/06-cross-repository-integration.md` | |
| 8 | Bộ lọc Explore: từ khóa, tags, điểm, đang mở cửa, sắp xếp | SRC | FE `src/app/(main)/explore/page.tsx` (`search`, `tags`, `rating`, `openNow`, `sortBy`) | Web **không** có lọc giá hay "gần tôi"; "gần tôi" chỉ trên Mobile, tọa độ gán cứng `10.7769, 106.7009` |
| 8 | Hiển thị "Chưa có…" thay vì giá trị giả | SRC + CI | FE PR #21 (Web-1, đã merge `154def7`), Mobile PR #8 (Mobile-1, đã merge `fac4aa0`) | BE vẫn tự điền SĐT, giá, giờ (R01, BE-1 chưa làm) → **không** khẳng định dữ liệu đã sạch hoàn toàn |
| 8 | 1 đánh giá/tài khoản/quán; phân tích cảm xúc | SRC (audit) | `analysis/09-business-process-analysis.md` BP-08 | |
| 9 | Quy trình nhận diện, 5 món, ngưỡng 0,45, 66/11/23 | SRC + ĐO | mục 2 | Chạy trên production: **CẦN XÁC MINH** (V01) |
| 9 | Dinh dưỡng chính thức 0/5 | GET | mục 2 | kcal trên thẻ nhận diện lấy từ bảng nhập tay, chưa kiểm chứng (AI `vision_service.get_nutrition_for_dish`, mặc định 450 kcal cho món lạ). Lời thoại phải nói rõ |
| 10 | 6 chiều Taste DNA | SRC | BE `taste-dna/schemas/taste-dna.schema.ts`: spicy, sweet, sour, salty, umami, bitter | |
| 10 | Trang Taste DNA trên Web | SRC + CI | FE `src/app/(main)/profile/taste-dna/page.tsx` (FE PR #20, đã merge) | |
| 10 | Hybrid 4 yếu tố; người dùng mới | SRC + GET | `analysis/09-…` BP-04; mục 2 (trọng số) | Gợi ý đổi thấy được sau khi sửa Taste DNA: **CẦN XÁC MINH** (V04) |
| 11 | Luồng Planner; Mobile chỉnh đầy đủ; Web tạo, xem, xác nhận | SRC + CI | `analysis/09-…` BP-09; FE `ai-planner/page.tsx` (`useGenerateItinerary` → `/itinerary/<id>`); Mobile E2E PLAN-01..03 | Solver đang chạy: **CẦN XÁC MINH** (V05) |
| 12 | Màn hình Mobile | SRC | Mobile `src/app/**` trên `fac4aa0` | |
| 12 | Mobile AI-Nutri mô phỏng; đặt bàn, thông báo chỉ có giao diện | CHƯA LÀM | Mobile `src/app/ai-nutri.tsx` (`SAMPLE_DISHES`); `09-known-limitations.md` | |
| 12 | Admin RBAC, duyệt quán, kiểm duyệt, chất lượng dữ liệu | SRC + CI | Admin FE `main` `17b95ab`; log `2026-12-10-ADMIN-FE-RBAC.md`, `2026-12-11-ADMIN-RBAC-E2E.md`, `2026-12-12-ADMIN-BULK-APPROVAL.md` | Nút "AI" ở trang Nhà hàng và Thực đơn vẫn mô phỏng → không demo |
| 13 | Bảng test | CI | mục 2 | |
| 14 | Số nhận diện và số Hybrid | ĐO / TỔNG HỢP | mục 2 | Luôn ghi nhãn "tổng hợp" cho Hybrid |
| 14 | Chưa đo: cảm xúc, NLU, TSPTW, người dùng thật | CHƯA LÀM | `analysis/13-analysis-limitations.md` §1 | |
| 15 | 5 repo, triển khai thử nghiệm, CI đạt | CI + GET | mục 2 | Không nói "sẵn sàng production" |
| 16 | Hạn chế | SRC + GET | R01/R03 (`docs/audit/2026-12-14-restaurant-management-audit.md`); backup fail (BE run `49244637351`, `49248016155`, 14/12); issue BE #60 | |
| 17 | Cảm ơn | — | — | |

## 4. Nội dung cố ý **không** đưa lên slide

| Nội dung | Lý do |
|---|---|
| Danh sách endpoint, tên header nội bộ, cổng | Yêu cầu: không đưa toàn bộ endpoint lên slide; để ở slide dự phòng B3 |
| Mục tiêu "mAP@50 ≥ 86,5%, 20 lớp" trong AI `docs/ai/AI_EVALUATION.md` | Là mục tiêu, không phải kết quả; mô hình có 5 lớp |
| Số 0,764 mAP50 (`ultralytics val`) | Đo ở chế độ `multi_label`, không phải chế độ bản triển khai dùng; dùng 0,653 / 0,714 cho đúng |
| Gemini, Google Apps Script webhook | Chỉ dùng trong luồng liên hệ (`contacts.service.ts`), không thuộc nghiệp vụ chính |
| Nút "AI" trong Admin, chỉ số `revenueGrowth`, trang `/settings` | Mô phỏng |
| Mật khẩu demo, URL Modal, khóa | Bảo mật |
