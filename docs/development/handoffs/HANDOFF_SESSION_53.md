# GastroWise — Bàn giao phiên 53 (điểm vào khôi phục)

- **Thời điểm:** phiên 53, 2026-12-14, ≈ 08:50–09:10 UTC (15:50–16:10 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_53.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở, không merge). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Đọc kèm:** [`HANDOFF_SESSION_52.md`](HANDOFF_SESSION_52.md) (kết quả Mobile-1, Web-1, kiểm tra trước BE-1); log phiên [`docs/session-logs/2026-12-14-SESSION-53-Q192-MOBILE-CI.md`](../../session-logs/2026-12-14-SESSION-53-Q192-MOBILE-CI.md); audit [`docs/audit/2026-12-14-restaurant-management-audit.md`](../../audit/2026-12-14-restaurant-management-audit.md); lịch sử [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này.

## 1. Tổng quan phiên 53

Người dùng quyết định **Q192 = B** và **Q191 = CÓ** (BE-4). Thứ tự mới: **Q192 PR riêng → Mobile #8 và FE #21 CI xanh → BE-1 → BE-2 → BE-3 → BE-4 → Admin-1.**

**Kết quả:** Q192 xong: **Mobile PR #9** `fix/mobile-ci-expo-doctor-warning` `248094d`, CI 3/3 xanh, `CLEAN`, **chưa merge**.

**Dừng trước BE-1.** Điều kiện "Mobile-1 có CI xanh" chưa đạt và Claude không tự làm đạt được: CI của PR dùng workflow của `main`, nên Mobile PR #8 chỉ xanh sau khi **người dùng merge Mobile PR #9** và nhánh PR #8 được cập nhật từ `main` (Q193). Web-1 (FE PR #21) vẫn xanh.

## 2. Quyết định (APPROVED đầu phiên 53)

| Câu | Quyết định |
|---|---|
| **Q192** | **B.** PR riêng biến `expo-doctor` thành cảnh báo không chặn CI, chỉ cho lệch phiên bản đã xác nhận trên `main`. Giữ chặn: typecheck, unit test, export iOS/Android, E2E. Không nâng Expo SDK, React Native, native deps. Không merge, không EAS Update. |
| **Q191** | **CÓ.** BE-4 `feat/restaurant-write-integrity-upload`, làm sau BE-3 và trước Admin-1, gồm: **R04 (P0)** Owner/Admin không tự đặt điểm, điểm chỉ từ dữ liệu đánh giá hợp lệ; **R09** URL ảnh và URL nguồn chỉ nhận `http`/`https`; **Q187** endpoint upload ảnh quán qua GridFS (kiểm MIME, dung lượng, quyền upload); **R14** validation DTO, chuẩn hoá dữ liệu, kiểm trùng quán. BE-4 phải có unit, integration, RBAC test và test biên. |

## 3. Q192: Mobile PR #9 (OPEN, không merge)

- https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/9, nhánh `fix/mobile-ci-expo-doctor-warning`, commit `5020160` + `248094d`, từ `main` `5019d76`. Worktree `wt-mobile-ci-doctor` (không cần `node_modules`).
- **Chỉ đổi** `.github/workflows/mobile-ci.yml`:
  - bước Expo Doctor cũ **vẫn chặn**, nhưng đặt `EXPO_DOCTOR_SKIP_DEPENDENCY_VERSION_CHECK=1` (có trong expo-doctor 1.21.9, bản mới nhất): tắt đúng 1 check "packages match versions required by installed Expo SDK", 19 check còn lại vẫn chặn;
  - bước mới *Check Expo SDK dependency versions*: chạy lại doctor đủ 20 check; đồng bộ → đạt; lệch minor/patch → đạt + annotation `warning`; lệch **major** → đỏ; lỗi không có bảng minor/patch → đỏ;
  - job summary in cả 2 kết quả.
- **Lưu ý phân loại (khác mô tả phiên 52):** doctor xếp 2 gói là **minor** (`expo-router` ~58.1.0 / 58.0.34, `react-native-screens` ~4.31.0 / 4.30.1) và 4 gói là **patch** (`expo` ~58.1.3 / 58.1.1, `expo-secure-store` ~58.0.4 / 58.0.3, `expo-status-bar` ~58.0.6 / 58.0.5, `react-native` 0.88.2 / 0.88.1). Cả 6 đều trong SDK 58 và đều có trên `main` sạch; bước mới cho qua cả minor và patch, chỉ chặn major. Nếu muốn chỉ cho qua patch thì CI vẫn đỏ vì 2 gói minor.
- Không đổi `package.json`, lockfile, mã ứng dụng. Không EAS.

**Nghiệm thu:**

| Tiêu chí | Kết quả |
|---|---|
| Đúng phạm vi | PASS (1 file workflow) |
| Lỗi có sẵn trên `main` | PASS: `main` `5019d76` local: doctor đủ → exit 1 với đúng 6 gói; với biến bỏ check → 19/19, exit 0 |
| Unit tests | PASS: logic bước mới chạy local với 4 fixture: đồng bộ → 0; lệch thật của `main` → 0 + warning; đổi nhãn thành Major → 1 + error; lỗi lạ → 1 + error |
| Integration/API tests | NOT APPLICABLE (chỉ CI) |
| Typecheck / test / export iOS, Android | PASS trên CI (bước giữ nguyên, vẫn chặn) |
| Lint | YAML parse OK (không có actionlint) |
| E2E | PASS: `Mobile <-> Gateway <-> Backend Main E2E` |
| CI GitHub | PASS 3/3, `CLEAN`; cả 2 bước doctor `success`; annotation "Expo SDK minor/patch drift - non-blocking (Q192)" xuất hiện đúng |
| API compatibility | NOT APPLICABLE |
| Production safety | PASS (không gọi production) |
| Atlas safety | PASS |
| PR merge status | OPEN |
| Deployment | NOT DEPLOYED (không EAS) |

- Commit thứ 2 `248094d`: dấu phẩy trong `title=` của lệnh workflow cắt tiêu đề cảnh báo → đổi thành dấu gạch.

## 4. Trạng thái repositories (GitHub, cuối phiên 53)

| Repo | `main` | PR mở | Ghi chú |
|---|---|---|---|
| BE | `9b494df` | không | BE-1 chưa bắt đầu |
| FE | `9f326d4` | **#21** `3bcfe7b` | CI 4/4 xanh, `CLEAN`, 0 review |
| Admin | `17b95ab` | không | |
| Mobile | `5019d76` | **#8** `018af92` (CI đỏ `expo-doctor`, chờ #9); **#9** `248094d` (CI 3/3, `CLEAN`) | 0 review |
| AI | `c0d8124` | không | không đụng |
| Docs | `78bd74b` | #9 `docs/session-47-handoff` | bàn giao 47–53 |

Không merge, không deploy. Worktree: `wt-mobile-null-data`, `wt-fe-null-data` sạch (chỉ symlink `node_modules`); mới `wt-mobile-ci-doctor` sạch.

## 5. Atlas / production

Không gọi production nào trong phiên 53. Không ghi dữ liệu.

## 6. Câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q193** (mới) | Mobile PR #8 cần CI chạy lại sau khi PR #9 vào `main`. Sau khi người dùng merge #9: Claude cập nhật nhánh PR #8 bằng merge commit từ `main` (`gh pr update-branch 8`, không force push, không sửa mã Mobile-1)? | Có |
| **Q194** (mới) | BE-1: khi quán chưa có điểm, `normalizeRestaurantRating` trả `rating: 3.0` + `ratingScale: 'default'`. Trả `rating: null` (theo Q184), giữ `ratingScale`/`ratingSource` để client nhận biết? Mobile-1/Web-1 đã ẩn điểm mặc định; BE-1 sẽ kiểm lại chúng với `rating: null`. | Có |
| Q14 | EAS update cho Mobile-1 trước khi deploy BE-1 | người dùng |
| Sau | Q192 phương án A (nâng 6 gói bằng `npx expo install --fix`) cần kế hoạch build native riêng | để sau |

## 7. Thứ tự tiếp theo

1. Người dùng: review và merge **Mobile PR #9**; trả lời Q193, Q194; review Mobile PR #8, FE PR #21.
2. Claude (Q193 = có): `gh pr update-branch 8 -R maanxx/KLTN-123-GastroWise-Mobile`, chờ CI #8 xanh; kiểm FE #21 vẫn xanh.
3. Khi cả hai xanh: **BE-1** `fix/restaurant-null-api-contract` (Q184, Q194; 12 chỗ gọi mapper; contract test; E2E chỉ Mongo local tạm).
4. BE-2 (Q106, R08, Q189, Q112) → BE-3 (Q185, Q186, R15) → **BE-4** (R04 P0, R09, Q187, R14) → Admin-1.
5. Menu Management chỉ sau khi đạt 10 tiêu chí của audit mục 9.

## Prompt khôi phục Session 54

> **GASTROWISE — SESSION 54: RESTAURANT MANAGEMENT & DATA GOVERNANCE (CỔNG BE-1)**
>
> **Đọc trước** (Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff`, PR #9; nếu đã merge thì đọc `main`): `HANDOFF_SESSION.md` (đầu file, 5.51, 18); `HANDOFF_SESSION_53.md`; `HANDOFF_SESSION_52.md` mục 4.3; log `docs/session-logs/2026-12-14-SESSION-53-Q192-MOBILE-CI.md`; audit mục 7, 9.
>
> **Kiểm thực tế trước:** `main` 6 repo; Mobile PR #9 (đã merge chưa?), Mobile PR #8, FE PR #21 (state, CI, review); Docs PR #9; `git status` của `wt-mobile-null-data`, `wt-fe-null-data`, `wt-mobile-ci-doctor`, `wt-docs-s47`.
>
> **Đã xong, không làm lại:** audit; Mobile-1 (#8 `018af92`); Web-1 (FE #21 `3bcfe7b`); Q192 (Mobile #9 `248094d`). Review → sửa trên đúng nhánh, `[fix]: thien ...`, không force push.
>
> **Việc đầu tiên:** nếu Mobile #9 đã merge và Q193 = có: cập nhật nhánh PR #8 từ `main`, chờ CI xanh. Chỉ khi Mobile #8 và FE #21 đều xanh mới bắt đầu **BE-1** `fix/restaurant-null-api-contract` (nhánh mới từ BE `main` vừa fetch), theo Q184 và Q194.
>
> **Sau BE-1:** BE-2 → BE-3 → BE-4 (R04 P0 không được bỏ sót; R09; Q187 GridFS; R14) → Admin-1. Mỗi giai đoạn một PR, bảng nghiệm thu, cập nhật Docs sau mỗi PR. Thay đổi phạm vi, rủi ro kiến trúc, vấn đề bảo mật: dừng và báo trước.
>
> **Tuyệt đối không:** merge PR; deploy (Render, Vercel, Expo/EAS, Modal); ghi Atlas production; POST/PUT/PATCH/DELETE production; tạo dữ liệu mẫu hoặc thông tin giả; force push; `git stash` trần; add symlink `node_modules`; in secret, URL remote, mật khẩu demo.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_54.md` + log phiên 54 trên Docs PR #9 (đã merge → nhánh Docs mới từ `main`).
