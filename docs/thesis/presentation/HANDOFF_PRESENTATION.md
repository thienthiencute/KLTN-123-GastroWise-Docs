# Bàn giao: chuẩn bị bài bảo vệ khóa luận (phiên 56)

- **Thời điểm:** 14/12/2026. Phần 1 (outline, demo) khoảng 09:45–10:25 UTC. Phần 2 (dựng PPTX sau khi người dùng xác nhận template) khoảng 11:25–11:55 UTC.
- **Vị trí:** `docs/thesis/presentation/HANDOFF_PRESENTATION.md`, nhánh Docs `docs/thesis-presentation-prep` (tạo từ Docs `main` `78bd74b`). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-presentation`. **Docs PR #10** (mục 7).
- **Log phiên:** `docs/session-logs/2026-12-14-SESSION-56-THESIS-PRESENTATION.md`.
- **Quy tắc:** GitHub và các lệnh GET thực tế luôn đúng hơn file này.
- **Phiên song song:** cùng thời điểm có một phiên khác ghi là "phiên 55" (redeploy Modal `gastrowise-ai-nutrition`: không có thay đổi; `HANDOFF_SESSION_55.md`, Docs PR #9 `6f394c7`). Phiên chuẩn bị bảo vệ này được đánh số **56** để tránh trùng.

## 1. Bối cảnh

Người dùng tạm dừng phát triển nghiệp vụ để chuẩn bị bảo vệ: 15 phút slide + 15 phút demo, hai bộ PPTX (VI, EN) theo file mẫu `.pptx` có sẵn, kèm kịch bản demo Web/Mobile.

Yêu cầu có điều kiện: **nếu không tìm thấy file mẫu thì chỉ làm phân tích nội dung, outline và danh sách tư liệu, chưa xuất PPTX.**

## 2. Kết quả

**Template:** người dùng xác nhận mẫu là `BaoCao_KLTN_Nhom07.pdf` (bộ slide PDF 16:9, xuất từ PowerPoint).
- PDF không có Slide Master, nên 4 layout PPTX được dựng từ **ảnh nền và logo trích nguyên** từ PDF, đặt đúng tọa độ, màu và font của mẫu (chi tiết: `PRESENTATION_REVIEW.md` mục 1).
- File PDF gốc không bị sửa.

| File | Trạng thái |
|---|---|
| `GastroWise_Thesis_Presentation_VI.pptx` | **Bản 1 xong**: 17 slide, 16:9, speaker notes kèm thời lượng; qua `validate.py`; render gần đúng 0 tràn chữ. Còn: render thật (Q-P2), điền I01–I03, thay 7 khung ảnh chờ |
| `GastroWise_Thesis_Presentation_EN.pptx` | **Bản 1 xong**, cùng bố cục với bản VI |
| `SLIDE_OUTLINE_VI.md` / `_EN.md` | Xong; là nguồn lời thoại của PPTX |
| `SLIDE_CONTENT_MAP.md` | Xong |
| `DEMO_SCRIPT_VI.md` / `_EN.md` | Xong; bổ sung F01 ở D1 |
| `MISSING_ASSETS_AND_INFORMATION.md` | Cập nhật: T01 xong; A01–A08, A10, A13, A17, A18 xong; còn A09, A11, A12, A14, A15, A16; phát hiện F01, F02 |
| `PRESENTATION_REVIEW.md` | Cập nhật cho PPTX |
| `fonts/` | Bai Jamjuree, Play + giấy phép OFL, để cài trên máy trình chiếu |
| `build/` | `build.js` (dựng deck), `render.py` (render gần đúng, kiểm tràn chữ), `assets/` |
| `preview/approx-preview-*.png` | Ảnh xem trước **gần đúng**, không phải render của PowerPoint. Biểu đồ hiện thành ô có nhãn |
| PDF preview thật | Chưa: cần LibreOffice hoặc PowerPoint (Q-P2) |

## 3. Trạng thái đã xác minh (14/12/2026)

| Repo | `main` | CI `main` | PR mở |
|---|---|---|---|
| BE | `9b494df` | Backend CI success (912 test). Backup và restore drill **fail** (14/12) | không |
| User FE | `154def7` | success (241 test) | không |
| Admin FE | `17b95ab` | success (213 test) | không |
| Mobile | `fac4aa0` | Quality CI (86 test) + E2E success | không |
| AI | `c0d8124` | success (231 test) | không |
| Docs | `78bd74b` | — | #9 `docs/session-47-handoff` `bf7c90c` (OPEN); PR mới của phiên này (mục 7) |

Khớp bảng SHA người dùng đưa. FE PR #21 và Mobile PR #8 đã merge. BE-1…BE-4, Admin-1 chưa bắt đầu và **không** được bắt đầu trong phiên này.

Production (chỉ GET, không đăng nhập, không ghi):
- Vercel Web: 200 (lần đầu khoảng 31 giây).
- Core `/health` 200; Planning `/health/ready` 200 (khoảng 33 giây).
- Thời tiết: 503 lần đầu, 200 lần sau.
- Gợi ý: 200 (cold start).
- Nutrition: 0/5 món chính thức.
- Quán công khai: 134, trong đó 30 quán "(Demo)".

## 4. Quyết định thiết kế

1. **Layout từ PDF mẫu:**
   - `GW_COVER` (trang 1), `GW_SECTION` (trang chương/cảm ơn), `GW_CONTENT` (nền trắng, 29 trang của mẫu), `GW_CARD` (khung trắng trên nền xanh, như trang Architecture và Software Stack).
   - Khổ 13,333 × 7,5 in, đúng 960 × 540 pt của mẫu.
2. **17 slide, không có slide chương riêng** (Q-P3), để giữ đủ 5 phút cho nghiệp vụ. Nhãn phần đặt ở góc phải phía trên.
3. **Thời lượng** ghi ở dòng đầu speaker notes, không đưa lên slide.
4. **Sơ đồ, biểu đồ vẽ trực tiếp trong PPTX** (sửa được). Hình cũ có endpoint, cổng, header không dùng trên slide chính.
5. **Ảnh giao diện là ảnh thật:**
   - Ảnh từ trang công khai do Claude chụp, chỉ điều hướng GET, có bộ chặn mọi request không phải GET.
   - Ảnh cần đăng nhập hoặc thao tác ghi để khung nét đứt có mã, **không** dựng ảnh giả.
   - Ảnh chi tiết quán được cắt để không lộ SĐT mặc định (R01) và nút "Đặt món ngay".
6. **Nhãn nguồn số liệu:** "DỮ LIỆU THẬT" cho YOLO trên 100 ảnh test; "DỮ LIỆU TỔNG HỢP" cho Hybrid; số CI kèm ngày.

## 5. Câu hỏi cho người dùng

| Mã | Câu hỏi | Trạng thái / đề xuất |
|---|---|---|
| Q-P1 | File mẫu | **Đã trả lời**: `BaoCao_KLTN_Nhom07.pdf` |
| **Q-P2** | Cho phép cài LibreOffice (`brew install --cask libreoffice`) để render thật? Lần thử trong phiên bị hệ thống phân quyền chặn; cần người dùng cho phép, hoặc nhóm mở hai file bằng PowerPoint và gửi ảnh chụp các slide | **Mở**. Cần để kiểm biểu đồ slide 13, 14 |
| Q-P3 | Dùng slide chương ("01 …") như mẫu? | Đang: không (tiết kiệm khoảng 1 phút) |
| Q-P4 | Ai chụp ảnh còn thiếu (A09, A11, A12, A14, A15, A16)? Cần đăng nhập hoặc gửi ảnh nhận diện (POST) | Nhóm chụp khi tổng duyệt; hoặc cho phép Claude dùng tài khoản demo |
| Q-P5 | Cập nhật báo cáo Word cho khớp slide (I06)? | Có, sau khi chốt slide |
| Q-P6 (mới) | Sửa khung "4.9 / 5 (AI Rating)", "178+ Quán" gán cứng ở trang chủ (F01)? | Task FE riêng, chỉ làm khi được giao |
| I01–I04, I07, I08 | Tên SV/MSSV, GVHD, ngày bảo vệ, ngôn ngữ chiếu; nguồn dữ liệu 104 quán; vai trò file Word Floodsight | Nhóm điền |

## 6. Lệnh kiểm tra lại số liệu trước buổi bảo vệ (V07)

Chỉ đọc. Chạy trong từng clone ứng dụng (BE, FE, Admin, Mobile, AI):

```bash
# SHA main và CI mới nhất của 5 repo app
for d in BE FE Admin-FE Mobile AI; do (cd /Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-$d && \
  gh run list --branch main --limit 3 --json name,conclusion,headSha \
  --jq '.[]|"\(.headSha[0:7]) \(.conclusion) \(.name)"'); done

# Số quán công khai và số quán demo (GET công khai)
for p in 1 2; do curl -s "https://gastrowise-core.onrender.com/api/v1/restaurants?limit=100&page=$p"; echo; done \
  | python3 -c "import sys,json; L=[i for l in sys.stdin if l.strip() for i in json.loads(l)['data']]; print(len(L), sum('(Demo)' in (i.get('name') or '') for i in L))"
```

Lấy số test: `gh run view <run-id> --log | grep -E "Tests:|# pass|Ran [0-9]+ tests"`. Run ID hiện tại ở `SLIDE_CONTENT_MAP.md` mục 2. Nếu số đổi, sửa đồng thời cả hai outline và `SLIDE_CONTENT_MAP.md`.

## 7. Git

- Nhánh Docs: `docs/thesis-presentation-prep` (từ `main` `78bd74b`), **Docs PR #10**, commit nội dung `6d37229` (head mới nhất: xem PR). **Không merge.**
- Docs PR #9 (`docs/session-47-handoff`): thêm một dòng điểm vào ở đầu `HANDOFF_SESSION.md`, trỏ tới file này. Không đổi gì khác.
- Không sửa code của 5 repository app; không deploy; không ghi Atlas; không POST/PATCH lên production.

## 8. Việc tiếp theo

1. Người dùng: Q-P2 (render thật), điền I01–I03 vào slide 1 (hoặc gửi để Claude điền).
2. Render thật → xem từng slide (nhất là biểu đồ 13, 14) → sửa trong `build/build.js` → dựng lại → render lại.
3. Nhóm tổng duyệt demo (`DEMO_SCRIPT_VI.md` mục 2), chụp A09, A11, A12, A14, A15, A16 và thay vào khung chờ, quay tư liệu dự phòng.
4. Cài font `fonts/` trên máy trình chiếu; xuất thêm PDF dự phòng từ máy đã cài font.
5. Ngay trước buổi bảo vệ: chạy lại V07 (mục 6).

## Prompt khôi phục phiên 57

> **GASTROWISE: SESSION 57, THESIS PRESENTATION (PPTX REVIEW)**
>
> **Đọc trước** (Docs `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/thesis-presentation-prep`, nếu đã merge thì `main`): `docs/thesis/presentation/HANDOFF_PRESENTATION.md`, `PRESENTATION_REVIEW.md`, `SLIDE_OUTLINE_VI.md`, `SLIDE_OUTLINE_EN.md`, `SLIDE_CONTENT_MAP.md`, `MISSING_ASSETS_AND_INFORMATION.md`.
>
> **Kiểm thực tế trước:** `main` của 6 repo; trạng thái Docs PR #10 và Docs PR #9; câu trả lời Q-P2…Q-P6; LibreOffice đã có trên máy chưa.
>
> **Việc:** PPTX bản 1 đã có, dựng trên template `BaoCao_KLTN_Nhom07.pdf` (layout từ ảnh nền trích từ PDF; không đổi template). Nếu Q-P2 được duyệt: render thật cả hai file, kiểm từng slide (biểu đồ 13, 14), sửa trong `build/build.js`, dựng lại, render lại. Điền I01–I03 và thay ảnh chờ khi nhóm gửi. Cập nhật `PRESENTATION_REVIEW.md`, `HANDOFF_PRESENTATION.md`, log phiên.
>
> **Tuyệt đối không:** sửa code 5 repo app; tạo nghiệp vụ mới; merge PR; deploy; ghi Atlas; POST/PATCH/DELETE production khi chưa được phép; bịa số liệu, ảnh hay kết quả test; in secret, URL remote, mật khẩu demo.
