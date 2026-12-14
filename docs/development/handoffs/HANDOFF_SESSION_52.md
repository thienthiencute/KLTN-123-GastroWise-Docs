# GastroWise — Bàn giao phiên 52 (điểm vào khôi phục)

- **Thời điểm:** phiên 52, 2026-12-14, bắt đầu ≈ 08:20 UTC (15:20 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_52.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Đọc kèm:** báo cáo audit [`docs/audit/2026-12-14-restaurant-management-audit.md`](../../audit/2026-12-14-restaurant-management-audit.md); log phiên [`docs/session-logs/2026-12-14-SESSION-52-RESTAURANT-IMPLEMENTATION.md`](../../session-logs/2026-12-14-SESSION-52-RESTAURANT-IMPLEMENTATION.md); phiên 51 [`HANDOFF_SESSION_51.md`](HANDOFF_SESSION_51.md); lịch sử [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này.

> **Trạng thái file:** bản đầu phiên (sau khôi phục, trước khi code). Các mục 4–5 được cập nhật sau mỗi giai đoạn.

## 0. Tóm tắt

Người dùng đã duyệt toàn bộ Q184–Q190, Q106, Q112 (mục 2) và giao phiên 52 triển khai nghiệp vụ Restaurant Management & Data Governance theo 6 giai đoạn, mỗi giai đoạn một PR riêng, không merge, không deploy, không ghi Atlas production. Thứ tự bắt buộc: **Mobile-1 → Web-1 → BE-1 → BE-2 → BE-3 → Admin-1**.

## 1. Khôi phục (08:20–08:30 UTC)

| Repo | `main` (GitHub) | PR mở | So với phiên 51 |
|---|---|---|---|
| BE `maanxx/KLTN-123-GastroWise-BE` | `9b494df` | không | không đổi |
| FE `maanxx/KLTN-123-GastroWise-FE` | `9f326d4` | không | không đổi |
| Admin `maanxx/KLTN-123-GastroWise-Admin-FE` | `17b95ab` | không | không đổi |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` | không | không đổi |
| AI `thienthiencute/KLTN-123-GastroWise-AI` | `c0d8124` | không | không đổi |
| Docs `thienthiencute/KLTN-123-GastroWise-Docs` | `78bd74b` | #9 `docs/session-47-handoff` `5716e42` `CLEAN` | không đổi |

- Tất cả clone và worktree `wt-*` sạch (chỉ có symlink `node_modules` chưa track ở vài worktree). Worktree `wt-docs-s47` HEAD `5716e42` = head PR #9.
- Không có commit mới trên `main` nào kể từ audit phiên 51, nên số dòng audit trích dẫn vẫn đúng. Đã kiểm lại bằng `git show origin/main:<file>`:
  - R01: `restaurants.service.ts:1351-1376` còn `'Nhà hàng GastroWise'`, `'TP. Hồ Chí Minh'`, `'30.000đ - 150.000đ'`, `'08:00 - 22:00'`, `'0901 234 567'`;
  - R03: `restaurant-visibility.ts` không có `isDemo`;
  - R02: Mobile `restaurant/[id].tsx:75, 80, 100, 153`, `(tabs)/index.tsx:327, 429`, `explore.tsx:183`, `favorites.tsx:355` còn fallback;
  - R13/R04/R06: Admin `page.tsx:304` (`diemTrungBinh: 5.0`), `:328` (`setTimeout`), `:464, 715` (picsum); `data-quality.ts:153` (`limit: 100`).
- **Fallback mới phát hiện (ngoài audit):** Mobile `ai-assistant.tsx:434` (ảnh Unsplash trên thẻ quán trong chat AI); Mobile `profile/edit.tsx:25` (SĐT người dùng mặc định `0912345678`, có thể bị lưu vào hồ sơ). Cả hai đưa vào Mobile-1.
- Deployment: không có nguồn xác minh mới; giữ ghi nhận phiên 51 (Vercel FE `9f326d4`, Admin `17b95ab`). Render Core chưa có commit nào mới để deploy.

## 2. Quyết định nghiệp vụ (APPROVED, người dùng duyệt đầu phiên 52)

| Câu | Quyết định | Ghi chú triển khai |
|---|---|---|
| Q184 | **APPROVED**: trường thiếu trả `null`; không tự điền SĐT, giá, giờ, địa chỉ hay chuỗi mặc định | BE-1; Mobile-1 + Web-1 phải chịu được `null` trước |
| Q185 | **APPROVED (phương án B)**: owner gửi yêu cầu chỉnh sửa; bản công khai giữ nguyên; bản sửa lưu riêng chờ duyệt; admin xem trước/sau; duyệt mới cập nhật; từ chối không đổi; lưu lịch sử (người, thời điểm, lý do) | BE-3; không được ghi đè rồi mới đánh dấu chờ duyệt |
| Q186 | **APPROVED**: xoá mềm; không xoá cascade review/món; quán xoá mềm không ra API công khai; kiểm quyền | BE-3; khôi phục chỉ làm khi đã chốt quy tắc + quyền |
| Q187 | **APPROVED**: upload ảnh qua BE (tận dụng cơ chế upload có sẵn: GridFS avatar F1); kiểm dung lượng, MIME thật (magic bytes), đuôi, kích thước; xử lý file mồ côi | Cần endpoint BE mới (Core chưa có upload ảnh quán) → xem Q191 |
| Q188 | **APPROVED**: bỏ nút và luồng giả "AI Tự Động Tạo Tags & SEO"; giữ nhập tags thủ công | Admin-1 |
| Q189 | **APPROVED**: chặn duyệt khi thiếu tên, địa chỉ, toạ độ hợp lệ, hoặc là Demo; chỉ cảnh báo khi thiếu giá, giờ, ảnh, SĐT; BE là lớp quyết định cuối; áp cho duyệt đơn và hàng loạt | BE-2 (gate), Admin-1 (hiển thị) |
| Q190 | **APPROVED**: thứ tự Mobile-1 → Web-1 → BE-1 → các giai đoạn BE tiếp theo → Admin-1 | |
| Q106 | **APPROVED**: BE loại quán Demo khỏi mọi API công khai (danh sách, chi tiết, tìm/lọc, gợi ý, tổng hợp, endpoint Web/Mobile); không xoá dữ liệu Demo | BE-2 |
| Q112 | **APPROVED**: quán hợp lệ, đã duyệt, không Demo vẫn công khai khi thiếu giá/ảnh; FE hiện "Chưa có thông tin giá", "Chưa có hình ảnh", … | Mobile-1, Web-1 (nhãn); BE-2 (không chặn) |

## 3. Kế hoạch PR và phụ thuộc

| Giai đoạn | Repo | Branch | Mã R | Phụ thuộc |
|---|---|---|---|---|
| **Mobile-1** | Mobile | `fix/mobile-restaurant-null-data` | R02, R20, phần Mobile của R01, nhãn Q112 | không |
| **Web-1** | FE | `fix/web-restaurant-null-data` | phần Web của R01, nhãn Q112, badge đóng cửa | không (độc lập với Mobile-1) |
| **BE-1** | BE | `fix/restaurant-null-api-contract` | R01 (mapper trả `null`, cả DTO Admin) | Mobile-1 + Web-1 có PR, CI xanh; kiểm tương thích Admin (form sửa nạp `null`) trước |
| **BE-2** | BE | `fix/restaurant-public-visibility-quality-gate` | R03/Q106, R08, R07/Q189 (BE), Q112, R19 nếu cùng bộ lọc | BE-1 |
| **BE-3** | BE | `feat/restaurant-change-request-soft-delete` | R09/Q185, R11/Q186, R10 (audit sửa/xoá), R15 | BE-2 |
| **Admin-1** | Admin | `feat/restaurant-management-completion` | R06, R05, R04 (phần Admin), R01 tương thích, R07 UI, R13/Q188, R12/Q187, R18 | BE-2, BE-3, endpoint upload (Q191) |

**Chưa được gán giai đoạn (cần quyết định, Q191):**
- R04 phần BE (bỏ 6 trường điểm khỏi DTO tạo/sửa);
- R09 phần kiểm URL (`urlGoc`, `avatarUrl`: chỉ `http(s)`, giới hạn độ dài);
- R12/Q187 phần BE: endpoint upload ảnh quán (Core hiện chỉ có `POST /auth/avatar`);
- R14 (validation DTO, cảnh báo trùng), R16, R17, R21, R22; R06 phần BE (lọc/sắp xếp thêm; BE đã có `page`, `search`, `status`).

Đề xuất Q191: gom R04 (BE) + kiểm URL R09 + endpoint upload Q187 + R14 vào **BE-4** `feat/restaurant-write-integrity-upload`, làm trước Admin-1; R16/R17/R21/R22 để sau Restaurant Management.

**Lưu ý deploy:** merge Mobile `main` không tự tới máy người dùng; cần EAS update (Q14). BE-1 chỉ được deploy sau khi bản Mobile chịu được `null` đã tới người dùng. Merge FE/Admin `main` tự deploy Vercel Production.

## 4. Tiến độ (cập nhật theo từng giai đoạn)

| Giai đoạn | Trạng thái | PR | Commit | CI |
|---|---|---|---|---|
| Docs (đầu phiên) | đang làm | Docs #9 | (commit này) | |
| Mobile-1 | chưa bắt đầu | | | |
| Web-1 | chưa bắt đầu | | | |
| BE-1 | chưa bắt đầu | | | |
| BE-2 | chưa bắt đầu | | | |
| BE-3 | chưa bắt đầu | | | |
| Admin-1 | chưa bắt đầu | | | |

## 5. Trạng thái R01–R22

Tất cả **còn mở** ở đầu phiên 52 (mã nguồn `main` không đổi từ phiên 51). Mức độ và tiêu chí nghiệm thu giữ nguyên như báo cáo audit mục 7 và 9.

## 6. Atlas / production

- Phiên 52 chỉ được GET không token vào production. Không migration, không seed/cleanup, không duyệt/từ chối, không tạo tài khoản.
- Test ghi dữ liệu chỉ trên MongoDB local tạm (`mongo:7.0` trên `127.0.0.1`).
- Đến thời điểm này: **không có thao tác nào tới production** trong phiên 52.

## 7. Câu hỏi mới

| Câu | Nội dung | Đề xuất |
|---|---|---|
| Q191 | R04 (BE), kiểm URL R09, endpoint upload Q187, R14 không thuộc giai đoạn nào trong kế hoạch phiên 52. Gom vào BE-4 trước Admin-1? | Có (BE-4 `feat/restaurant-write-integrity-upload`) |

## Prompt khôi phục Session 53

(Được viết lại ở cuối phiên 52.)
