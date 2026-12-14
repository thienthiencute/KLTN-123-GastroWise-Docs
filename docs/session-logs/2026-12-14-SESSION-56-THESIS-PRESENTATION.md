# Phiên 56 (2026-12-14): chuẩn bị bài bảo vệ khóa luận (slide VI/EN + demo)

Trạng thái:
- **Phần 1 (PARTIAL):** chưa có template → chỉ làm outline, demo, đối chiếu bằng chứng.
- **Phần 2:** người dùng xác nhận template là `BaoCao_KLTN_Nhom07.pdf` → **đã dựng 2 file PPTX** (bản 1). Còn render thật (Q-P2), thông tin trang bìa và ảnh cần đăng nhập.

Thời gian: khoảng 09:45–10:25 UTC. Bàn giao: `docs/thesis/presentation/HANDOFF_PRESENTATION.md`.

## 1. Khôi phục

- Đọc `HANDOFF_SESSION_54.md` và `HANDOFF_SESSION.md` (Docs PR #9, `bf7c90c`).
- GitHub: `main` BE `9b494df`, FE `154def7`, Admin `17b95ab`, Mobile `fac4aa0`, AI `c0d8124`, Docs `78bd74b`. Khớp bảng người dùng đưa.
- Docs PR #9 OPEN `bf7c90c`. Không có PR code mở. FE #21 và Mobile #8 đã merge.

## 2. Tìm file mẫu

- Không có `.pptx`/`.potx`/`.ppt`/`.key`/`.odp` trong `/Users/thin/Developer/Gastrowise` (cả cây thư mục), `/Users/thin/Developer`, `~/Downloads`, `~/Desktop`, `~/Documents`.
- `BaoCao_KLTN_Nhom07.pdf` (thư mục gốc) là bộ slide **PDF** 47 trang, 16:9, xuất từ PowerPoint 365, đề tài Floodsight; đã render và phân tích phong cách (`PRESENTATION_REVIEW.md` mục 1.3). Không dùng làm template vì không có Slide Master.
- `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx` là báo cáo Floodsight (0 lần nhắc GastroWise); nội dung GastroWise lấy từ `docs/thesis/report/GastroWise_Graduation_Thesis.docx` và mã nguồn.

## 3. Đối chiếu với mã nguồn và môi trường

Chỉ đọc: `git show origin/main:…`, `gh run view --log`, GET công khai.

- Test trên CI `main`: BE 912, FE 241, Admin 213, Mobile 86 (+ E2E 11 bước), AI 231 → tổng 1.683, đều đạt.
- Workflow backup và restore drill của BE fail ngày 14/12.
- YOLO11m 5 lớp, ngưỡng 0,45. Số đo đã có trong AI `docs/ai/AI_NUTRITION_N0.md`: có CLAHE thì top-1 0,66, mAP50 0,653.
- `ortools` không có trong `requirements.txt` → bản Modal nhiều khả năng giải lộ trình bằng Greedy (V05).
- Explore trên Web không có lọc giá hay "gần tôi" (đã sửa trong outline).
- Mobile `ai-nutri.tsx` vẫn mô phỏng (`SAMPLE_DISHES`); tọa độ gán cứng `10.7769, 106.7009`.
- BE không có module reservation; `notification` chỉ có schema.
- Production (GET): Web 200; Core và Planning 200 (cold start khoảng 31–33 giây); thời tiết 503 lần đầu rồi 200; quán công khai 134, trong đó 30 "(Demo)"; nutrition 0/5 món chính thức.

## 4. Tạo ra

Nhánh Docs `docs/thesis-presentation-prep` (từ `main` `78bd74b`), thư mục `docs/thesis/presentation/`:
- `SLIDE_OUTLINE_VI.md`, `SLIDE_OUTLINE_EN.md`
- `SLIDE_CONTENT_MAP.md`
- `DEMO_SCRIPT_VI.md`, `DEMO_SCRIPT_EN.md`
- `MISSING_ASSETS_AND_INFORMATION.md`
- `PRESENTATION_REVIEW.md`
- `HANDOFF_PRESENTATION.md`

Kèm log này. Commit `6d37229`, **Docs PR #10** (OPEN, không merge). Docs PR #9: chỉ thêm dòng điểm vào ở đầu `HANDOFF_SESSION.md`.

Công cụ tạm: venv trong scratchpad (`pypdf`, `python-docx`, `pymupdf`) để đọc PDF/DOCX và render PDF. Không cài gì vào hệ thống.

## 5. Không làm

- Không sửa code app.
- Không merge, không deploy, không đổi env.
- Không ghi Atlas; không POST/PATCH lên production.
- Không đăng nhập production, không chụp ảnh giao diện.
- Không tạo PPTX.

## 6. Câu hỏi mới

Q-P1 (file `.pptx`, chặn), Q-P2 (cài LibreOffice để render), Q-P3 (slide chương), Q-P4 (ai chụp ảnh giao diện), Q-P5 (cập nhật báo cáo Word). Thông tin còn thiếu: I01–I08. Kiểm chứng: V01–V08.

## 7. Phần 2 (khoảng 11:25–11:55 UTC): dựng PPTX trên template

**Người dùng xác nhận template:** "nó nằm ngay đây mà" → `BaoCao_KLTN_Nhom07.pdf`.

- **Template:**
  - PDF dựng từ 4 ảnh nền toàn trang + 3 ảnh trang trí. Đã trích nguyên (kèm kênh trong suốt) bằng PyMuPDF và dựng 4 layout PPTX `GW_COVER`, `GW_SECTION`, `GW_CONTENT`, `GW_CARD`, đúng tọa độ, màu và font Bai Jamjuree/Play.
  - Font có đủ dấu tiếng Việt. PDF gốc không bị sửa.
- **Ảnh chụp:**
  - Dùng Edge headless + puppeteer-core, chặn mọi request không phải GET.
  - Chụp 5 trang công khai trên Production: trang chủ, Khám phá (tìm "phở"), chi tiết Phở Bắc Hải, `/ai-nutri`, `/ai-planner`. `/profile/taste-dna` chuyển về `/login`.
  - Không đăng nhập; không có request nào bị chặn.
- **Phát hiện:**
  - F01: trang chủ gán cứng "4.9 / 5 (AI Rating)", "178+ Quán" (`HeroSection.tsx` dòng 69, 82).
  - F02: mọi quán thật hiện SĐT `0901 234 567` (R01).
  - Ảnh slide cắt bỏ cả hai.
- **Dựng deck:**
  - pptxgenjs, một script cho cả VI và EN. Speaker notes lấy từ outline, có thời lượng.
  - Sơ đồ và biểu đồ vẽ trực tiếp trong PPTX.
  - 7 khung ảnh chờ có mã (A11, A12, A14, A15 × 3, A16).
- **Kiểm tra:**
  - `validate.py` (bản sao trong scratchpad, chuyển sang chạy được với Python 3.9): PASSED cả hai.
  - Render gần đúng tự viết (`build/render.py`): lần 1 có 4 + 2 hộp tràn → sửa → **0**.
  - **Không render thật được:** lệnh `brew install --cask libreoffice` bị hệ thống phân quyền chặn (Q-P2). Biểu đồ slide 13, 14 chưa được xem.
- **Đưa vào Docs** (repo public): 2 PPTX, `fonts/` (OFL), `build/` (script + assets trích từ PDF và ảnh chụp trang công khai), `preview/` (ảnh gần đúng, có ghi rõ).
- **Không làm:** sửa code app, deploy, ghi Atlas, POST/PATCH lên production, đăng nhập.
