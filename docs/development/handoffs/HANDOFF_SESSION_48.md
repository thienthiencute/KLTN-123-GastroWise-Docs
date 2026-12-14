# GastroWise — Bàn giao phiên 48 (điểm vào khôi phục)

- **Thời điểm:** phiên 48 chạy 2026-12-13 17:21 UTC – 2026-12-14 ≈ 00:45 UTC (giờ Việt Nam: 00:21 – ≈ 07:45 ngày 14).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_48.md` trên nhánh `docs/session-47-handoff`, tức **Docs PR #9** (vẫn mở). Bản local nằm trong worktree `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 49. File này đọc độc lập được.
  - Phiên 47 (Nutrition D5): [`HANDOFF_SESSION_47.md`](HANDOFF_SESSION_47.md).
  - Lịch sử đầy đủ: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
  - **Báo cáo audit phiên này:** [`docs/audit/2026-12-14-web-taste-dna-navigation-audit.md`](../../audit/2026-12-14-web-taste-dna-navigation-audit.md).
  - Nhật ký: [`docs/session-logs/2026-12-14-SESSION-48.md`](../../session-logs/2026-12-14-SESSION-48.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này. Kiểm lại trước khi làm.

## 0. Tóm tắt

**Phiên 48 chỉ audit, không sửa code.** Có 2 phần:

1. **Đầu phiên (17:21 UTC):** khôi phục từ phiên 47.
   - FE PR #19 **đã được người dùng merge** lúc 17:09:03Z → FE `main` `60f2bc8`.
   - Vercel Production deploy thành công lúc 17:09:42Z; `/ai-nutri` trả 200.
   - Người dùng chọn **Q180 = A** (kiểm giao diện và portion trên Production) và **hoãn Q181**.
   - D5 giao diện vẫn **chờ người dùng bấm** 9 bước trong `HANDOFF_SESSION_47.md` mục 5.
2. **Audit lỗi điều hướng "Thiết lập khẩu vị AI"** (00:20–00:45 UTC ngày 14):
   - Nút ở `src/components/layout/Navbar.tsx:327-334` trỏ tới `ROUTES.PREFERENCES` = `/preferences`.
   - Route đó **chính là wizard Tạo lộ trình** (title "Tạo lộ trình").
   - User Web **chưa có màn hình thiết lập Taste DNA** và chưa gọi API `/taste-dna`; BE và Mobile thì đã có.
   - Không có redirect, middleware hay alias nào liên quan. Chi tiết: báo cáo audit.

Không merge, không deploy, không đổi biến môi trường, không đổi dữ liệu. Không tạo nhánh hay commit ở FE, BE, AI, Admin hay Mobile. Thay đổi duy nhất là **commit tài liệu vào Docs PR #9**.

**Về yêu cầu "cập nhật vào Docs PR #5":** PR #5 (`docs/m13-3-session-handoff`) **đã merge** lúc 2026-12-13 16:22 UTC, nên không đẩy thêm vào nhánh đó được. Theo quy ước Q178 và phiên 48, bàn giao đặt trên Docs PR #9, là PR Docs duy nhất đang mở.

## 1. Trạng thái thực tế (kiểm lúc 00:20–00:45 UTC ngày 14)

| Repo | `main` | Ghi chú |
|---|---|---|
| BE | `9b494df` | không đổi |
| AI | `c0d8124` | không đổi |
| FE | `60f2bc8` | merge #19; CI "Lint, Typecheck, Test & Build" = success |
| Admin | `edd6714` | không đổi |
| Mobile | `5019d76` | không đổi |
| Docs | `78bd74b` | PR #9 `OPEN CLEAN`, head `43fa9c3` trước commit phiên này |

- Render Core: `/health` 200 (27.9 s, khởi động lạnh); `/api/v1/nutrition/dishes` 200 (4.4 s).
- Production FE: `/preferences` 200 (title "Tạo lộ trình | GastroWise"); `/taste-dna` 404.
- Sao lưu MongoDB vẫn fail, issue #60 mở. Production **NOT READY**.

## 2. Kết quả audit "Thiết lập khẩu vị AI" (tóm tắt)

| Mục | Kết quả |
|---|---|
| Nút | FE `src/components/layout/Navbar.tsx:327-334`, menu avatar; `href={ROUTES.PREFERENCES}` dòng 328 |
| Route hiện tại | `/preferences` (`src/lib/constants/routes.ts:12`) → `src/app/(main)/preferences/page.tsx` = `PreferenceWizard`, bước 4 gọi `useGenerateItinerary` |
| Route đúng | **Chưa tồn tại.** Đề xuất `/profile/taste-dna` (giống Mobile) → Q182 |
| Taste DNA trên Web | Chỉ có tab "Khẩu vị AI 🧬" trong `/profile` (`AiTasteDnaCard`): chỉ đọc, số tự đặt (98%, phần trăm cố định), đọc `user.preferences`, không đọc `taste_dna_profiles`; tab không có trong URL |
| Taste DNA trên Mobile | `src/app/profile/taste-dna.tsx`: `GET` và `PATCH /taste-dna/me` |
| API BE | `GET /api/v1/taste-dna/me` (tạo hồ sơ mặc định nếu chưa có), `PATCH /api/v1/taste-dna/me`, `POST /api/v1/taste-dna/quiz` (JWT); `GET /taste-dna/vector/:userId` **không có guard** |
| API Web đang dùng | Không có (`/taste-dna` = 0 kết quả trong FE). `API_ENDPOINTS.preferences` là cấu hình chết, BE không có controller `preferences` |
| Nguyên nhân gốc | Trang đích chưa được làm cho Web. Nút được thêm (`4b32791`, 2026-09-09) trỏ nhầm vào `ROUTES.PREFERENCES`, vì tên gợi ý "sở thích" nhưng thực chất là wizard tạo lộ trình. Không có test điều hướng; build bỏ qua lỗi TS và ESLint |

**Phương án** (chi tiết ở báo cáo audit, mục 7):
- **A, tối thiểu nhất:** `href` → `/profile?tab=taste-dna` và trang profile đọc `tab` từ URL. Chặn được điều hướng sai, nhưng **vẫn không thiết lập được** (thẻ chỉ đọc).
- **B, đề xuất:** thêm `ROUTES.TASTE_DNA = '/profile/taste-dna'`, `tasteDna.api.ts` cùng hàm thuần `toTasteDnaPayload`, hook `useTasteDna`, trang `src/app/(main)/profile/taste-dna/page.tsx` (6 slider, ẩm thực, kiêng kỵ, ngân sách; theo Mobile), và đổi `href` ở Navbar. **Giữ nguyên** `/preferences`, `/ai-planner`, wizard và `AiTasteDnaCard`. 1 PR FE.
- **C, để sau:** `AiTasteDnaCard` đọc dữ liệu thật và bỏ số tự đặt.

**Test sau khi sửa:**
- `npm test` (mốc 183) cộng test mới;
- `npx tsc --noEmit` bắt buộc (build bỏ qua lỗi TS); lint; build; CI;
- thủ công: nút → route mới; `GET` và `PATCH /taste-dna/me` 200 và giữ giá trị sau khi tải lại; chưa đăng nhập → `/login`;
- **hồi quy:** 3 CTA "Tạo lộ trình" vẫn mở `/preferences`, wizard vẫn tạo lộ trình, `/ai-planner` vẫn chạy, tab "Khẩu vị AI" không đổi.

Danh sách đầy đủ ở báo cáo audit, mục 8.

**Cẩn thận dữ liệu:**
- `GET /taste-dna/me` ghi DB khi user chưa có hồ sơ. Chỉ kiểm bằng tài khoản demo.
- Preview Vercel bị SSO và CORS chặn, nên kiểm local hoặc kiểm trên Production sau khi merge.

## 3. Thay đổi trong phiên 48

- Docs (nhánh `docs/session-47-handoff`, PR #9), 1 commit:
  - thêm `docs/audit/2026-12-14-web-taste-dna-navigation-audit.md`;
  - thêm `docs/development/handoffs/HANDOFF_SESSION_48.md` (file này);
  - thêm `docs/session-logs/2026-12-14-SESSION-48.md`;
  - cập nhật `HANDOFF_SESSION.md` (đầu file, mục 5.46, mục 17, Q182–Q183).
- Không thay đổi FE, BE, AI, Admin, Mobile, Render, Modal, Vercel hay Atlas.

## 4. Câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q182** (mới) | Sửa nút "Thiết lập khẩu vị AI" theo phương án nào? A: chuyển tới tab profile (chỉ xem). B: trang thiết lập `/profile/taste-dna` dùng `GET`/`PATCH /taste-dna/me`. Kèm câu hỏi phụ: có làm cùng nút "Chỉnh khẩu vị" trong tab profile không, và tên nhánh `fix/web-taste-dna-navigation` | **B**, kèm nút trong tab; C để sau |
| **Q183** (mới) | `GET /taste-dna/vector/:userId` công khai, không guard, lại tạo hồ sơ nếu chưa có. Mở task BE riêng: thêm guard nội bộ (khoá `INTERNAL_AI_KEY` hoặc JWT admin), hoặc gỡ vì không ai gọi? | Task BE riêng, **không** gộp vào PR FE |
| Q181 | `rice_paper` official với nguồn FNDDS | Người dùng hoãn |
| Mở từ trước | D5 giao diện (người dùng bấm 9 bước trong `HANDOFF_SESSION_47.md` mục 5 trên Production), D4; Q167, Q6, Q143–Q168 … | |

## 5. Còn lại (thứ tự đề xuất)

1. Người dùng trả lời **Q182** (và Q183 nếu muốn).
2. Nếu Q182 = B:
   - tạo worktree từ FE `main` mới nhất, nhánh `fix/web-taste-dna-navigation`;
   - code theo báo cáo audit mục 7B, test theo mục 8.1;
   - 1 PR `[fix]: thien ...`, CI xanh;
   - **không merge** (người dùng merge; merge FE `main` sẽ tự deploy Vercel Production).
3. Sau merge: người dùng kiểm theo mục 8.2 bằng tài khoản demo; Claude GET-kiểm Production.
4. Song song, không phụ thuộc: D5 giao diện Nutrition (người dùng bấm 9 bước) → Claude GET-kiểm → D4 → audit Smart Food Planning (không code).

## 6. Tuyệt đối không

- Không merge PR; không deploy Vercel, Render hay Modal; không đổi biến môi trường.
- Không gọi `GET /taste-dna/me`, `PATCH`, `POST quiz` hay `vector` trên production bằng tài khoản thật. Không đổi dữ liệu Atlas.
- Không đổi route `/preferences`, `PreferenceWizard`, `/ai-planner`, `useGenerateItinerary`. Không xoá `AiTasteDnaCard`.
- Không đụng BE, AI, Admin hay Mobile trong PR sửa nút (Q183 là task riêng).
- Không in key, secret, URL remote hay mật khẩu demo. Không force push. Không dùng `git stash` trần.

## 7. Khôi phục phiên 49

### 7.1 Lệnh kiểm (chỉ đọc)

```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
gh pr list -R thienthiencute/KLTN-123-GastroWise-Docs --state all --limit 3
gh pr list -R maanxx/KLTN-123-GastroWise-FE --state all --limit 3
git -C KLTN-123-GastroWise-FE fetch -q origin && git -C KLTN-123-GastroWise-FE show origin/main:src/components/layout/Navbar.tsx | grep -n "PREFERENCES\|TASTE_DNA"
```

Mong đợi: các `main` như mục 1, trừ khi người dùng đã merge thêm. Docs PR #9 có commit phiên 48. Navbar vẫn có `ROUTES.PREFERENCES` ở dòng 328 và 363, cho tới khi PR sửa được merge.

### 7.2 Prompt khôi phục phiên 49

> **GASTROWISE — SESSION 49: RECOVER FROM SESSION 48**
>
> **Đọc trước:** `docs/development/handoffs/HANDOFF_SESSION_48.md` và `docs/audit/2026-12-14-web-taste-dna-navigation-audit.md`. Cả hai ở Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff` (PR #9; nếu đã merge thì đọc trên `main`), worktree `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
>
> **Kiểm thực tế** theo mục 7.1 (chỉ GET).
>
> **Đã xong, không làm lại:**
> - audit nút "Thiết lập khẩu vị AI": nguyên nhân gốc là trang đích chưa có trên Web, nút trỏ nhầm `/preferences` (wizard Tạo lộ trình);
> - FE #19 đã merge, Vercel Production đã deploy.
>
> **Quyết định của tôi:**
> - Q182 (A tab profile / B trang `/profile/taste-dna` / khác): <...>; nút trong tab profile: <có/không>; tên nhánh: <...>.
> - Q183 (guard cho `vector/:userId`): <làm sau / làm ngay ở BE / bỏ qua>.
> - Kết quả 9 bước D5 Nutrition trên Production: <chưa / đạt / lỗi ở bước ...>.
>
> **Việc:** làm theo `HANDOFF_SESSION_48.md` mục 5. Báo cáo trước khi thay đổi; 1 PR FE `[fix]: thien ...`; không merge.
>
> **Không:** những điều ở mục 6.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_49.md` và log, push Docs (không force; nếu PR #9 đã merge thì tạo nhánh và PR Docs mới từ `main`), xác nhận local khớp GitHub.
