# Phiên 51 (2026-12-14): audit Quản lý nhà hàng, Chất lượng dữ liệu và Duyệt quán

Trạng thái: **AUDIT XONG, chờ người dùng duyệt kế hoạch.** Không sửa code, không tạo nhánh code, không commit code, không ghi DB, không gọi API ghi.

Báo cáo đầy đủ: `docs/audit/2026-12-14-restaurant-management-audit.md`. Bàn giao: `docs/development/handoffs/HANDOFF_SESSION_51.md`.

## 1. Khôi phục

- Đọc `HANDOFF_SESSION_50.md`, phần đầu `HANDOFF_SESSION.md`, log phiên 31 (bulk approval), các mục M13.3/RBAC/N11/Q106–Q125 trong lịch sử.
- GitHub (08:0x UTC), khớp với mô tả của người dùng:

| Repo | `main` | PR mở |
|---|---|---|
| Admin FE | `17b95ab` (merge #9, 08:02:35 UTC) | không |
| BE | `9b494df` | không |
| FE | `9f326d4` | không |
| Mobile | `5019d76` | không |
| AI | `c0d8124` | không |
| Docs | `78bd74b` | #9 `docs/session-47-handoff` `7c2b2af` `CLEAN` |

- Worktree `wt-docs-s47`: sạch, HEAD `7c2b2af` = remote (kiểm bằng `git fetch` URL sạch, so `FETCH_HEAD`). Nội dung Docs PR #9: bàn giao phiên 47–50, đúng như ghi trong lịch sử. Phiên 51 tiếp tục trên nhánh này (PR còn mở, không force push).
- Vercel Production: Admin `17b95ab` success 08:03:19 UTC; FE `9f326d4` success 01:15:18 UTC (đọc qua GitHub Deployments API).

## 2. Cách làm

- Snapshot `git archive` của 4 `main` (BE, Admin, FE, Mobile) vào scratchpad của phiên; không tạo worktree, không tạo branch.
- Truy vết `Admin FE → apiClient → Controller → Guards → Service → Mongo` cho danh sách, tạo, sửa, xoá, trạng thái, nhãn, hàng chờ, duyệt/từ chối, duyệt hàng loạt, lịch sử, dry-run.
- Rà mọi truy vấn `restaurantModel`/`menuItemModel` có thể trả dữ liệu công khai, đối chiếu `publicVisibilityFilter`.
- Rà mọi lời gọi API nhà hàng của User Web và Mobile.
- Đo production: `GET /api/v1/restaurants?page=1&limit=100` (200, 1.4 s), `page=2` (200), `GET /api/v1/dishes?page=1&limit=1` (200). Không token.

## 3. Kết quả đo production (chỉ GET)

| Chỉ số | Giá trị |
|---|---|
| Quán công khai | 134 (tất cả `status: open`) |
| SĐT `0901 234 567` (BE tự điền) | **103** |
| Giá `30.000đ - 150.000đ` (BE tự điền) | 27 |
| Giờ `08:00 - 22:00` | 3 (có thể là dữ liệu thật hoặc tự điền) |
| Tên có "(Demo)" | 30 |
| Không ảnh | 1 |
| Không toạ độ | 1 |
| `GET /dishes` total | 120 |

## 4. Phát hiện chính

Chi tiết, bằng chứng file:dòng, đề xuất sửa và test: báo cáo mục 7.

- **P0:** R01 BE tự điền SĐT/giá/giờ/địa chỉ, Admin lưu ngược; R02 Mobile tự điền SĐT/ảnh/địa chỉ; R03 quán demo công khai; R04 owner/admin tự đặt điểm; R05 Admin tạo quán công khai ngay với giá trị mặc định.
- **P1:** R06 Admin chỉ thấy 100 quán; R07 duyệt không có cổng chất lượng; R08 món của quán ẩn bị lộ; R09 owner sửa quán đã duyệt lên ngay, URL không kiểm; R10 không audit sửa/xoá; R11 xoá cứng; R12 form thiếu ảnh/toạ độ/SĐT; R13 Admin hiện nội dung bịa; R14 validation yếu.
- **P2:** R15 duyệt không nguyên tử; R16 quán đã từ chối không duyệt lại được; R17 hàng chờ thiếu lọc; R18 toggle không xác nhận; R19 Yêu thích hiện quán ẩn; R20 Mobile không hiện đóng cửa; R21 slug không unique; R22 mã cũ `src/`.
- **Đúng và giữ nguyên:** RBAC ở BE (guard + kiểm sở hữu; quyền đọc từ DB ở mỗi request); bộ lọc công khai cho danh sách, chi tiết, nearby, gợi ý, chat, internal; duyệt/từ chối có audit và 409; bulk approval tuần tự qua endpoint đơn; ảnh không dùng stock ở BE và Web.

## 5. Không làm

- Không chạy test/build/E2E (chỉ đọc mã); số test trích từ các phiên trước.
- Không đăng nhập Admin hay gọi API có token trên production; không thử tái hiện R08 trên production.
- Không GET-kiểm trang Production `/login` và `/profile/taste-dna` (chỉ có URL deployment riêng, không có alias).

## 6. Câu hỏi mới

Q184–Q190 (báo cáo mục 10, `HANDOFF_SESSION_51.md` mục 2).
