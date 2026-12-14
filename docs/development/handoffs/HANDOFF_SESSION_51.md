# GastroWise — Bàn giao phiên 51 (điểm vào khôi phục)

- **Thời điểm:** phiên 51, 2026-12-14, bắt đầu sau khi Admin PR #9 được merge (08:02 UTC); bàn giao ≈ 08:25 UTC (15:25 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_51.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 52. File này đọc độc lập được.
  - **Báo cáo audit (đọc trước):** [`docs/audit/2026-12-14-restaurant-management-audit.md`](../../audit/2026-12-14-restaurant-management-audit.md).
  - Log phiên: [`docs/session-logs/2026-12-14-SESSION-51-RESTAURANT-AUDIT.md`](../../session-logs/2026-12-14-SESSION-51-RESTAURANT-AUDIT.md).
  - Phiên 50: [`HANDOFF_SESSION_50.md`](HANDOFF_SESSION_50.md). Lịch sử: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này.

## 0. Tóm tắt

**Người dùng giao: audit toàn bộ nghiệp vụ Quản lý nhà hàng, Chất lượng dữ liệu và Duyệt quán, trước khi làm Menu Management. Phiên này chỉ audit và lập kế hoạch. Không sửa code, không tạo nhánh code, không ghi DB.**

- **Kết luận:** luồng duyệt và RBAC ở BE chạy đúng, nhưng nghiệp vụ **chưa đạt**. Có **5 P0, 9 P1, 8 P2** (báo cáo mục 7). Nặng nhất:
  - **R01:** BE tự điền SĐT `0901 234 567`, giá, giờ, địa chỉ khi thiếu. [ĐO] 103/134 quán công khai đang hiện SĐT giả, 27 quán giá giả. Form sửa của Admin còn ghi ngược các giá trị này vào DB;
  - **R02:** Mobile tự điền SĐT `0912345678`, ảnh Unsplash, địa chỉ "Gò Vấp";
  - **R03:** 30/134 quán công khai là demo (`isDemo` không được lọc; Q106);
  - **R04:** owner (và admin chỉ có `restaurants.update`) tự đặt được điểm đánh giá qua API; Admin gửi cứng 5.0 khi tạo quán;
  - **R05:** admin có quyền duyệt tạo quán công khai ngay với giá/giờ/tags mặc định của form.
- **P1 chính:** Admin chỉ tải 100 quán đầu (R06); duyệt không có cổng chất lượng, hàng chờ không giải thích lỗi (R07); món của quán chưa duyệt lộ qua `/dishes` (R08); owner sửa quán đã duyệt thì lên ngay, `urlGoc` không kiểm URL (R09); không audit sửa/xoá (R10); xoá cứng (R11); form thiếu ảnh/toạ độ/SĐT (R12); Admin hiện ảnh picsum, "AI" giả (R13); validation yếu (R14).
- **Kế hoạch:** 6 PR (BE-1, BE-2, BE-3, Admin-1, Web-1, Mobile-1), báo cáo mục 8. Chờ người dùng trả lời **Q184–Q190** (mục 2), cùng Q106 và Q112 (cũ).
- **Đo production:** chỉ `GET /api/v1/restaurants` (2 trang) và `GET /api/v1/dishes?limit=1`, không token.

## 1. Trạng thái thực tế (08:15 UTC ngày 14)

| Repo | `main` | Ghi chú |
|---|---|---|
| BE | `9b494df` | không đổi |
| AI | `c0d8124` | không đổi |
| FE | `9f326d4` | Vercel Production `9f326d4` success (01:15 UTC) |
| Admin | **`17b95ab`** | **Admin PR #9 đã được người dùng merge** lúc 08:02:35 UTC; Vercel Production `17b95ab` success (08:03 UTC) |
| Mobile | `5019d76` | không đổi |
| Docs | `78bd74b` | PR #9 mở, `CLEAN`, 0 review (bàn giao phiên 47–51) |

- Không có PR code nào mở (Admin, BE, FE, Mobile, AI).
- Chưa GET-kiểm trang Production `/login` (Admin) và `/profile/taste-dna` (FE). URL deployment của Vercel là URL riêng từng bản, không phải alias Production, nên phiên này không `curl`.
- Worktree `wt-admin-login-ui` (nhánh PR #9 đã merge) sạch; có thể xoá khi người dùng đồng ý.
- Snapshot dùng để audit nằm trong scratchpad của phiên (bản `git archive`, không phải repo), có thể mất khi dọn máy.
- Sao lưu MongoDB vẫn fail, issue #60 mở. Production **NOT READY**.

## 2. Câu hỏi cần quyết định trước phiên triển khai

| Câu | Nội dung | Đề xuất |
|---|---|---|
| Q184 | Trường thiếu (SĐT, giá, giờ, địa chỉ, tên, loại món) trả `null` thay vì chuỗi giả (đổi hợp đồng API công khai)? | Có; merge Mobile-1 và Web-1 trước BE-1 |
| Q185 | Owner sửa quán đã công khai: A về hàng chờ / B bản nháp chờ duyệt / C lên ngay, chỉ kiểm URL + audit | C trong BE-2; B là task sau nếu cần |
| Q186 | Xoá quán: A xoá mềm (lưu trữ, khôi phục được) / B giữ xoá cứng nhưng chặn khi còn phụ thuộc + audit | A |
| Q187 | Ảnh quán: A upload GridFS (như avatar F1) / B chỉ nhập URL có kiểm | A nếu cần sửa ảnh sai từ Admin |
| Q188 | Nút "AI Tự Động Tạo Tags & SEO" (đang trả câu mẫu) | Bỏ ở Admin-1 |
| Q189 | Lỗi chặn duyệt: thiếu tên/địa chỉ/toạ độ hợp lệ, `isDemo`. Chỉ cảnh báo (bắt buộc ghi chú): thiếu giá/giờ/ảnh/SĐT/link nguồn | Đồng ý (liên quan Q112) |
| Q190 | Phiên 52 làm Mobile-1 + Web-1 + BE-1 trước? | Có |
| Q106, Q112 | (cũ) ẩn demo bằng bộ lọc BE? công khai quán thiếu giá/ảnh với nhãn "Chưa có"? | cần trước BE-1 / BE-3 |

## 3. Việc còn lại (thứ tự đề xuất)

1. **Người dùng review báo cáo audit** và trả lời Q184–Q190, Q106, Q112.
2. **Phiên 52:** chốt phạm vi, rồi triển khai theo báo cáo mục 8. Mỗi PR một repo, branch mới từ `main` vừa fetch, không merge:
   - **Mobile-1** (R02, R20) và **Web-1** (hiển thị `null`): phải sẵn sàng trước khi deploy BE-1;
   - **BE-1** (R01, R08, R03 theo Q106, R19);
   - **BE-2** (R04, kiểm URL của R09, R14, R21, R10);
   - **BE-3** (R07, R15, R16, R17, phần BE của R06, R11);
   - **Admin-1** (R05, R06, R07 UI, R12, R13, R18, lịch sử).
3. Sau khi nghiệm thu đủ 10 tiêu chí (báo cáo mục 9) mới chuyển sang **Menu Management**. R08 (món của quán ẩn) phải xong trước.
4. Từ phiên 50: GET-kiểm Production `/login` (Admin) và `/profile/taste-dna` (FE), lấy alias Production từ người dùng hoặc Vercel, không đoán; người dùng thử `/login` trên Edge bằng tài khoản demo admin.
5. Mở từ trước: Q183, tuỳ chọn C (`AiTasteDnaCard`), D5 Nutrition → D4 → audit Planning; Q110 (Atlas chỉ đọc, để đếm giá trị giả đã bị lưu); Q117; sao lưu, #60.

## 4. Rủi ro và lưu ý

- **Thứ tự deploy R01:** nếu BE trả `null` trước khi Mobile sửa, nút "Gọi" của Mobile sẽ gọi `0912345678` cho mọi quán thiếu SĐT. Mobile cần EAS update (Q14).
- **Merge FE/Admin `main` là tự deploy Vercel Production.**
- **Dữ liệu đã bị ghi giá trị giả** (qua form sửa của Admin) chưa đếm được; chỉ đếm bằng Atlas chỉ đọc (Q110). Dọn dữ liệu là task riêng, có dry-run và manifest, cần người dùng duyệt.
- **Duyệt hàng loạt làm quán công khai ngay.** Không dùng cho nhóm Cluster01 B/C trước khi có cổng chất lượng (R07, Q111, Q112).
- **Test ghi dữ liệu** chỉ trên MongoDB local tạm (công thức E2E ở `HANDOFF_SESSION_50.md` mục 6.3). Core giới hạn 10 lần đăng nhập / 15 phút / IP.
- Phần lộ món của quán ẩn (R08) mới xác nhận bằng đọc mã; tái hiện bằng E2E local ở phiên triển khai.

## 5. Tuyệt đối không

- Không merge PR; không deploy; không đổi biến môi trường Render/Vercel; không ghi, sửa, xoá, duyệt hay import dữ liệu Atlas; không POST/PUT/PATCH/DELETE vào production; không tạo tài khoản production.
- Không đổi schema hay chạy migration khi chưa được duyệt.
- Không in key, secret, URL remote hay mật khẩu demo. Không force push. Không dùng `git stash` trần. Không add symlink `node_modules`.
- Không tự điền giá, giờ, SĐT, điểm hay ảnh stock ở bất kỳ repo nào (chính sách phiên 30).

## 6. Khôi phục phiên 52

### 6.1 Lệnh kiểm (chỉ đọc)

```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do gh pr list -R maanxx/KLTN-123-GastroWise-$r --state open; done
gh pr view 9 -R thienthiencute/KLTN-123-GastroWise-Docs --json state,headRefOid,mergeStateStatus,reviews
git -C wt-docs-s47 status -sb
```

**Mong đợi:** các `main` như mục 1; Docs PR #9 head là commit bàn giao phiên 51; không PR code nào mở.

### 6.2 Kiểm lại bằng chứng chính (chỉ GET, không token)

```
curl -s "https://gastrowise-core.onrender.com/api/v1/restaurants?page=1&limit=100" > /tmp/p1.json
jq '[.data[]|select(.phone=="0901 234 567")]|length, .total' /tmp/p1.json
```

(Dùng thư mục scratchpad của phiên thay cho `/tmp`.) Mong đợi: còn SĐT giả cho tới khi BE-1 được deploy; `total` = 134 nếu chưa ai duyệt thêm.

### 6.3 Snapshot để đọc mã (không tạo branch)

```
S=<scratchpad>/s52; mkdir -p $S/be
git -C KLTN-123-GastroWise-BE fetch -q origin main
git -C KLTN-123-GastroWise-BE archive origin/main | tar -x -C $S/be
```

Khi triển khai: `git worktree add` từ `origin/main` vừa fetch, branch theo báo cáo mục 8, `node_modules` là symlink tới clone có cùng lockfile.

### 6.4 Prompt khôi phục phiên 52

> **GASTROWISE — SESSION 52: RESTAURANT MANAGEMENT & DATA QUALITY / APPROVAL — CHỐT PHẠM VI VÀ TRIỂN KHAI**
>
> **Đọc trước:**
> - `docs/development/handoffs/HANDOFF_SESSION_51.md`;
> - `docs/audit/2026-12-14-restaurant-management-audit.md` (mục 7: R01–R22; mục 8: kế hoạch 6 PR; mục 9: checklist nghiệm thu; mục 10: Q184–Q190);
> - `docs/session-logs/2026-12-14-SESSION-51-RESTAURANT-AUDIT.md`.
>
> Cả ba ở Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff` (PR #9; nếu đã merge thì đọc trên `main`).
>
> **Kiểm thực tế** theo mục 6.1 (chỉ GET). Không suy đoán trạng thái từ báo cáo cũ.
>
> **Đã xong, không làm lại:** audit Restaurant Management (phiên 51); Admin login UI (Admin #9, đã merge `17b95ab`); `/profile/taste-dna` (FE #20, đã merge).
>
> **Quyết định của tôi:**
> - Q184: <...>; Q185: <A/B/C>; Q186: <A/B>; Q187: <A/B>; Q188: <...>; Q189: <...>; Q190: <...>;
> - Q106: <...>; Q112: <...>.
>
> **Việc phiên này:** <ví dụ: Mobile-1 + Web-1 + BE-1 theo mục 8>. Báo cáo kế hoạch chi tiết trước khi code. Mỗi PR một repo, branch mới từ `main` vừa fetch, commit `[feat]: thien ...` / `[fix]: thien ...`, có test thành công/thất bại/biên, E2E chỉ trên MongoDB local tạm. Không merge, không deploy, không đổi env, không ghi Atlas, không POST/PUT/PATCH/DELETE vào production.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_52.md` và log, push Docs (không force; nếu PR #9 đã merge thì tạo nhánh và PR Docs mới từ `main`).
