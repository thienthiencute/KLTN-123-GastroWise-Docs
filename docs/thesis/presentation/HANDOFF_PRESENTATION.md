# Bàn giao: chuẩn bị bài bảo vệ khóa luận (phiên 56)

- **Thời điểm:** 14/12/2026, khoảng 09:45–10:25 UTC (16:45–17:25 giờ VN).
- **Vị trí:** `docs/thesis/presentation/HANDOFF_PRESENTATION.md`, nhánh Docs `docs/thesis-presentation-prep` (tạo từ Docs `main` `78bd74b`). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-presentation`. **Docs PR #10** (mục 7).
- **Log phiên:** `docs/session-logs/2026-12-14-SESSION-56-THESIS-PRESENTATION.md`.
- **Quy tắc:** GitHub và các lệnh GET thực tế luôn đúng hơn file này.
- **Phiên song song:** cùng thời điểm có một phiên khác ghi là "phiên 55" (redeploy Modal `gastrowise-ai-nutrition`: không có thay đổi; `HANDOFF_SESSION_55.md`, Docs PR #9 `6f394c7`). Phiên chuẩn bị bảo vệ này được đánh số **56** để tránh trùng.

## 1. Bối cảnh

Người dùng tạm dừng phát triển nghiệp vụ để chuẩn bị bảo vệ: 15 phút slide + 15 phút demo, hai bộ PPTX (VI, EN) theo file mẫu `.pptx` có sẵn, kèm kịch bản demo Web/Mobile.

Yêu cầu có điều kiện: **nếu không tìm thấy file mẫu thì chỉ làm phân tích nội dung, outline và danh sách tư liệu, chưa xuất PPTX.**

## 2. Kết quả

**Không tìm thấy file `.pptx`** (chi tiết: `PRESENTATION_REVIEW.md` mục 1). Ứng viên gần nhất là `BaoCao_KLTN_Nhom07.pdf`: bộ slide bảo vệ dạng PDF của đề tài Floodsight (cùng nhóm tác giả với file Word mẫu), 16:9, xuất từ PowerPoint. Đã phân tích phong cách của nó nhưng **không dùng làm template**, vì PDF không có Slide Master.

| File | Trạng thái |
|---|---|
| `SLIDE_OUTLINE_VI.md` | **Xong**: 17 slide, 15:00, có lời thoại; đã đối chiếu bằng chứng |
| `SLIDE_OUTLINE_EN.md` | **Xong**: cùng cấu trúc, viết lại theo văn phong học thuật |
| `SLIDE_CONTENT_MAP.md` | **Xong**: số liệu, nguồn, mức bằng chứng cho từng slide |
| `DEMO_SCRIPT_VI.md` | **Xong**: 7 bước D1–D7, 15:00, có dự phòng; các bước cần ghi dữ liệu đánh dấu [KIỂM KHI TỔNG DUYỆT] |
| `DEMO_SCRIPT_EN.md` | **Xong** |
| `MISSING_ASSETS_AND_INFORMATION.md` | **Xong**: T01 (template), I01–I08, V01–V08, A01–A18 |
| `PRESENTATION_REVIEW.md` | **Xong ở mức nội dung**; phần render chờ PPTX |
| `GastroWise_Thesis_Presentation_VI.pptx` | **Chưa tạo**: chặn bởi T01 |
| `GastroWise_Thesis_Presentation_EN.pptx` | **Chưa tạo**: chặn bởi T01 |
| PDF preview | Chưa: cần PPTX và công cụ render (Q-P2) |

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

## 4. Quyết định thiết kế (tạm, chờ template)

1. **17 slide, không có slide chương riêng**; nhãn phần đặt trong tiêu đề, để giữ đủ 5 phút cho nghiệp vụ (Q-P3).
2. Sơ đồ kiến trúc, luồng nhận diện và luồng Planner **vẽ lại đơn giản** (bản VI và EN), không dán hình cũ có endpoint, cổng, header. Hình cũ để ở slide dự phòng.
3. Mỗi số liệu có nhãn nguồn: số đo thật (YOLO trên 100 ảnh test), số tổng hợp (Hybrid), số CI.
4. Ảnh giao diện phải là ảnh thật. Ảnh Mobile chụp từ bản `main` (`fac4aa0`), **không** từ EAS Preview ngày 05/12, vì bản đó còn dữ liệu giả.
5. Khi có template: dùng đúng layout của template (bảng ánh xạ ở `PRESENTATION_REVIEW.md` mục 1.3); chỉ đổi cỡ chữ và ngắt dòng giữa VI và EN.

## 5. Câu hỏi cho người dùng

| Mã | Câu hỏi | Đề xuất |
|---|---|---|
| **Q-P1** | Gửi file mẫu `.pptx`: bản gốc PowerPoint của `BaoCao_KLTN_Nhom07.pdf`, hoặc mẫu của khoa. Chép vào `/Users/thin/Developer/Gastrowise/` | **Chặn** việc tạo PPTX |
| Q-P2 | Cho phép cài LibreOffice (`brew install --cask libreoffice`) để render PPTX thành ảnh/PDF và kiểm tra từng slide? | Có. Đây là cách render duy nhất hiện có trên máy (không có PowerPoint/Keynote) |
| Q-P3 | Có dùng slide chương ("01 …") như mẫu không? Mỗi slide tốn khoảng 10 giây | Không; dùng nhãn phần trong tiêu đề |
| Q-P4 | Ai chụp ảnh giao diện A07–A16? Claude chụp được A07–A08 trên production không cần đăng nhập. A09, A11, A14 cần đăng nhập tài khoản demo và gửi ảnh nhận diện (thao tác POST) | Nhóm chụp trong tổng duyệt; hoặc cho phép Claude dùng tài khoản demo, chỉ đọc và điều hướng |
| Q-P5 | Có cập nhật báo cáo Word GastroWise (ngày 03/12) cho khớp slide không (I06)? | Có, sau khi chốt slide |
| I01–I04, I07, I08 | Tên SV/MSSV, GVHD, ngày bảo vệ, ngôn ngữ chiếu; nguồn dữ liệu 104 quán; xác nhận vai trò file Word Floodsight | Nhóm điền |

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

1. Người dùng trả lời Q-P1 (bắt buộc), Q-P2…Q-P5 và điền I01–I04.
2. Khi có `.pptx`: phân tích Slide Master, theme và layout thật → dựng `GastroWise_Thesis_Presentation_VI.pptx` và `_EN.pptx` từ outline (không ghi đè file mẫu: sao chép rồi mới sửa) → vẽ A02–A06, A10, A13, A17, A18 → chèn ảnh thật → render → kiểm từng slide → sửa → render lại → cập nhật `PRESENTATION_REVIEW.md`.
3. Nhóm tổng duyệt demo theo `DEMO_SCRIPT_VI.md` mục 2, quay tư liệu dự phòng, kiểm V01–V04.

## Prompt khôi phục phiên 57

> **GASTROWISE: SESSION 57, THESIS PRESENTATION (PPTX BUILD)**
>
> **Đọc trước** (Docs `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/thesis-presentation-prep`, nếu đã merge thì `main`): `docs/thesis/presentation/HANDOFF_PRESENTATION.md`, `PRESENTATION_REVIEW.md`, `SLIDE_OUTLINE_VI.md`, `SLIDE_OUTLINE_EN.md`, `SLIDE_CONTENT_MAP.md`, `MISSING_ASSETS_AND_INFORMATION.md`.
>
> **Kiểm thực tế trước:** có file `.pptx` mẫu trong `/Users/thin/Developer/Gastrowise` chưa (nhiều file thì hỏi người dùng chọn); `main` của 6 repo; trạng thái PR Docs của phiên 56 và Docs PR #9; câu trả lời Q-P1…Q-P5.
>
> **Việc:** nếu có template, dựng hai PPTX trên chính template (sao chép, không ghi đè), theo outline; render (LibreOffice nếu Q-P2 được duyệt); kiểm tràn chữ, font tiếng Việt, ảnh méo; đồng bộ VI/EN; cập nhật `PRESENTATION_REVIEW.md`, `HANDOFF_PRESENTATION.md`, log phiên. Không có template thì dừng và báo.
>
> **Tuyệt đối không:** sửa code 5 repo app; tạo nghiệp vụ mới; merge PR; deploy; ghi Atlas; POST/PATCH/DELETE production khi chưa được phép; bịa số liệu, ảnh hay kết quả test; in secret, URL remote, mật khẩu demo.
