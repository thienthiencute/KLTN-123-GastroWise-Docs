# Ảnh, dữ liệu và thông tin còn thiếu cho bài bảo vệ

> Cập nhật: 14/12/2026 (phiên 56, phần 2: đã có PPTX). Mã `A..` dùng trong `SLIDE_OUTLINE_VI.md` / `SLIDE_OUTLINE_EN.md`. Mã `F-D..` (tư liệu dự phòng demo) nằm trong `DEMO_SCRIPT_VI.md` mục 5.
>
> **Ai làm:**
> - **Nhóm:** cần thông tin cá nhân, quyền đăng nhập hoặc thao tác ghi trên production.
> - **Claude:** làm được trong phiên sau mà không cần quyền thêm.
> - **Claude (khi được phép):** Claude làm được, nhưng cần nhóm cho phép rõ, ví dụ đăng nhập production bằng tài khoản demo.

## 1. Template (đã giải quyết)

| Mã | Mục | Trạng thái |
|---|---|---|
| T01 | File mẫu | **Đã xác định** (phần 2 phiên 56): người dùng xác nhận mẫu là `BaoCao_KLTN_Nhom07.pdf`. Layout PPTX dựng từ ảnh nền và logo trích nguyên từ PDF (`PRESENTATION_REVIEW.md` mục 1) |
| T02 | Render thật để kiểm tra trực quan | **Còn thiếu:** cài LibreOffice bị chặn (Q-P2). Đã kiểm bằng trình render gần đúng. Biểu đồ slide 13, 14 chưa được xem |
| T03 | Font Bai Jamjuree và Play trên máy trình chiếu | Nhóm cài từ `fonts/` (SIL OFL 1.1) |

## 2. Thông tin hành chính

| Mã | Thiếu | Dùng ở | Ai |
|---|---|---|---|
| I01 | Họ tên và MSSV của các sinh viên | Slide 1 | Nhóm |
| I02 | Học vị và họ tên giảng viên hướng dẫn | Slide 1 | Nhóm |
| I03 | Ngày bảo vệ | Slide 1 | Nhóm |
| I04 | Ngôn ngữ trình bày chính thức (bản VI hay EN được chiếu), và hội đồng có yêu cầu riêng về số slide hay mẫu không | Toàn bộ | Nhóm |

## 3. Thông tin nội dung cần xác nhận

| Mã | Câu hỏi | Vì sao cần | Ai |
|---|---|---|---|
| I05 | Có muốn đưa số liệu thị trường hoặc khảo sát vào slide 2 không? Nếu có, cần nguồn trích dẫn | Slide 2 hiện chỉ nêu vấn đề định tính; không được dùng số không có nguồn | Nhóm |
| I06 | Báo cáo Word GastroWise (`docs/thesis/report/GastroWise_Graduation_Thesis.docx`, ngày 03/12) cũ hơn mã nguồn hiện tại: chưa có Taste DNA trên Web, AI Nutrition (B), RBAC chi tiết, số test mới, trạng thái đã triển khai. Có cập nhật báo cáo cho khớp slide không? | Hội đồng có thể đối chiếu slide với báo cáo | Nhóm quyết định; Claude làm được |
| I07 | Nguồn dữ liệu của 104 quán công khai không mang nhãn "(Demo)" | Câu hỏi dự kiến trong `DEMO_SCRIPT_VI.md` mục 7 | Nhóm |
| I08 | File `NguyenTrieuMinh_LamTrungHieu_BaoCaoKLTN (1).docx` là báo cáo **đề tài khác** (Floodsight HCMC, cảnh báo ngập), chỉ là mẫu định dạng, không có nội dung GastroWise. Nội dung GastroWise lấy từ `GastroWise_Graduation_Thesis.docx`. Xác nhận cách hiểu này | Yêu cầu ghi file này là nguồn nội dung | Nhóm |

## 4. Mục cần kiểm chứng trước buổi bảo vệ

| Mã | Mục | Cách kiểm | Ai |
|---|---|---|---|
| V01 | Nhận diện ảnh trên production (Web `/ai-nutri`) trả đúng món và có danh sách quán | Tải ảnh Gỏi cuốn trong tổng duyệt | Nhóm, hoặc Claude (khi được phép) |
| V02 | Đăng nhập, lưu Taste DNA, tạo và xác nhận lộ trình trên production | Tổng duyệt D1, D4, D5 | Nhóm, hoặc Claude (khi được phép) |
| V03 | Mobile chạy từ `main` (cách A) kết nối được Render; lộ trình tạo trên Web hiện trên Mobile; tính lại lộ trình được | Tổng duyệt D6 | Nhóm |
| V04 | Gợi ý trên trang chủ có thay đổi thấy được sau khi sửa Taste DNA không | Tổng duyệt D4 | Nhóm |
| V05 | Bản AI trên Modal giải lộ trình bằng OR-Tools hay Greedy. `ortools` không có trong `requirements.txt` (AI `c0d8124`), Modal build từ file này → nhiều khả năng là Greedy | Đọc log Modal, hoặc trường thông tin solver trong kết quả lộ trình (nếu có) | Nhóm (quyền Modal), hoặc Claude (khi được phép) |
| V06 | Bản triển khai có dùng Nginx Gateway không, hay client gọi thẳng Core và Planning trên Render | Kiểm cấu hình Vercel/Render | Nhóm |
| V07 | Kiểm lại ngay trước buổi bảo vệ: số test trên CI `main`, số quán 134/30, trạng thái các dịch vụ | Chạy lại các lệnh trong `HANDOFF_PRESENTATION.md` mục 6 | Claude |
| V08 | Có tài khoản admin trên production để demo quản trị không (Q100: chưa có cơ chế tạo super_admin) | Nhóm xác nhận | Nhóm |

## 5. Hình ảnh và sơ đồ

Ảnh chụp giao diện phải là **ảnh thật** của bản đang chạy. Không dùng ảnh stock thay cho giao diện, không dựng ảnh giả.

| Mã | Hình | Dùng ở | Nguồn / cách làm | Ai | Trạng thái |
|---|---|---|---|---|---|
| A01 | Logo GastroWise | Slide 1 | Logo cắt từ thanh điều hướng Web (Production) | Claude | **Xong** |
| A02 | Bộ biểu tượng (vấn đề, mục tiêu, đóng góp) | Slide 2, 3, 15 | Biểu tượng đơn sắc theo màu template | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A03 | Sơ đồ 3 nhóm người dùng | Slide 4 | Vẽ lại từ `04-figures-tables/uml/gastrowise-use-case.png` | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A04 | Sơ đồ kiến trúc đơn giản hóa, bản VI và EN | Slide 5 | Vẽ lại từ `04-figures-tables/architecture/gastrowise-system-architecture.png` (bản cũ chỉ có tiếng Việt, chữ quá nhỏ khi chiếu) | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A05 | Lưới logo công nghệ | Slide 6 | Logo chính thức của từng dự án, dùng đúng hướng dẫn thương hiệu của họ | Claude / Nhóm | **Xong** (vẽ trực tiếp trong PPTX) |
| A06 | Sơ đồ giao tiếp Core / Planning / AI | Slide 7 | Vẽ mới | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A07 | Ảnh chụp Web: trang Khám phá có kết quả tìm kiếm | Slide 8 | Production, chụp 14/12/2026 (tìm "phở") | Claude | **Xong** |
| A08 | Ảnh chụp Web: chi tiết quán | Slide 8 | Production, chụp 14/12/2026 (Phở Bắc Hải), đã cắt bỏ SĐT mặc định R01 và nút "Đặt món ngay" | Claude | **Xong** |
| A09 | Ảnh chụp Web: `/ai-nutri` với kết quả nhận diện | Slide 9 | Production, sau khi tải ảnh test (V01) | Nhóm, hoặc Claude (khi được phép) | Thiếu. Slide 9 đang dùng ảnh màn hình tải ảnh (Production) và ghi chú A09 |
| A10 | Dải quy trình nhận diện 4 bước | Slide 9 | Vẽ mới | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A11 | Ảnh chụp Web: `/profile/taste-dna` | Slide 10 | Production, cần đăng nhập | Nhóm, hoặc Claude (khi được phép) | Thiếu: khung nét đứt có mã trên slide |
| A12 | Ảnh chụp Mobile: radar Taste DNA | Slide 10 | Điện thoại hoặc simulator | Nhóm | Thiếu: khung nét đứt có mã trên slide |
| A13 | Sơ đồ luồng lập lộ trình 5 bước (không có endpoint) | Slide 11 | Vẽ lại từ `04-figures-tables/uml/gastrowise-itinerary-flow.png` | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A14 | Ảnh chụp Web: chi tiết lộ trình (điểm dừng, bản đồ) | Slide 11 | Production, sau V02 | Nhóm, hoặc Claude (khi được phép) | Thiếu: khung nét đứt có mã trên slide |
| A15 | 2–3 ảnh chụp Mobile (trang chủ, chi tiết lộ trình, trợ lý AI) | Slide 12 | Bản chạy từ `main` (cách A); **không** chụp từ EAS Preview ngày 05/12 (còn dữ liệu giả) | Nhóm | Thiếu: khung nét đứt có mã trên slide |
| A16 | Ảnh chụp trang quản trị (hàng chờ duyệt quán hoặc kiểm duyệt đánh giá) | Slide 12 | Production nếu có tài khoản admin (V08); nếu không thì môi trường local `.local-demo` và **ghi chú "môi trường local"** trên ảnh | Nhóm | Thiếu: khung nét đứt có mã trên slide |
| A17 | Biểu đồ cột số test theo repository | Slide 13 | Dữ liệu trong `SLIDE_CONTENT_MAP.md` mục 2 | Claude | **Xong** (vẽ trực tiếp trong PPTX) |
| A18 | Biểu đồ benchmark Hybrid, có nhãn "Dữ liệu tổng hợp / Synthetic data" | Slide 14 | Đã xem `04-figures-tables/charts/gastrowise-synthetic-benchmark.png`: tiêu đề có ghi "Synthetic Benchmark" nhưng chỉ bằng tiếng Việt và có 7 chỉ số, quá dày cho 50 giây. Vẽ lại bản VI và EN, chỉ giữ NDCG@10 và MAP@10, số lấy từ `evaluation/reports/latest_evaluation.json` của AI | Claude | **Xong** (vẽ trực tiếp trong PPTX) |

## 6. Phát hiện khi chụp ảnh

| Mã | Phát hiện | Ảnh hưởng |
|---|---|---|
| F01 | Trang chủ Web có khung "4.9 / 5 (AI Rating)" và "178+ Quán" gán cứng trong `FE/src/components/features/landing/HeroSection.tsx` (dòng 69, 82); API chỉ có 134 quán | Không dùng trên slide; demo D1 không chỉ vào. Sửa code là task riêng, cần người dùng giao |
| F02 | Mọi quán thật hiện SĐT `0901 234 567` (R01) | Đã cắt khỏi ảnh slide 8; demo không phóng to |

## 7. Tư liệu dự phòng cho demo

Xem `DEMO_SCRIPT_VI.md` mục 5 (F-D1 … F-D6). Tất cả do nhóm quay hoặc chụp trong buổi tổng duyệt và phải ghi nhãn "ghi lúc tổng duyệt, ngày …".

## 8. Những gì **không** được đưa lên slide

- Số liệu benchmark không có nguồn trong repository. Ví dụ `docs/ai/AI_EVALUATION.md` của AI ghi mục tiêu "mAP@50 ≥ 86,5% cho 20 lớp": đó là **mục tiêu**, không phải kết quả, và mô hình thực tế chỉ có 5 lớp.
- Giá trị kcal của bảng nhập tay trong `/predict-food` như số liệu dinh dưỡng chính thức.
- Ảnh màn hình AI-Nutri trên Mobile như tính năng chạy thật.
- Mật khẩu demo, URL có token, khóa nội bộ, URL Modal.
