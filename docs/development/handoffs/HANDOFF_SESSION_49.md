# GastroWise — Bàn giao phiên 49 (điểm vào khôi phục)

- **Thời điểm:** phiên 49 chạy 2026-12-14 ≈ 00:50–01:15 UTC (07:50–08:15 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_49.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 50. File này đọc độc lập được.
  - **Báo cáo triển khai:** [`docs/session-logs/2026-12-14-SESSION-49-TASTE-DNA-WEB.md`](../../session-logs/2026-12-14-SESSION-49-TASTE-DNA-WEB.md).
  - Audit gốc: [`docs/audit/2026-12-14-web-taste-dna-navigation-audit.md`](../../audit/2026-12-14-web-taste-dna-navigation-audit.md).
  - Phiên 48: [`HANDOFF_SESSION_48.md`](HANDOFF_SESSION_48.md). Phiên 47 (Nutrition D5): [`HANDOFF_SESSION_47.md`](HANDOFF_SESSION_47.md). Lịch sử: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
- **Quy tắc:** GitHub và các lần gọi GET thực tế luôn đúng hơn file này.

## 0. Tóm tắt

**Người dùng chọn Q182 = B. Claude đã triển khai trang Thiết lập khẩu vị `/profile/taste-dna` trên User Web; PR chờ người dùng review, chưa merge, chưa deploy.**

- **FE PR #20:** `maanxx/KLTN-123-GastroWise-FE`, nhánh `fix/web-taste-dna-navigation`, commit `237ec6f`, tạo từ `main` `60f2bc8`.
  - Tiêu đề: `[fix]: thien add web taste dna settings page and fix navbar link`.
  - CI **4/4 đạt** (CI chạy 220/220 test); `OPEN CLEAN`; chưa có review.
- **Phạm vi:**
  - trang mới dùng `GET`/`PATCH /api/v1/taste-dna/me` và `POST /api/v1/taste-dna/quiz` (không có endpoint mới);
  - Navbar "Thiết lập khẩu vị AI" → `/profile/taste-dna`;
  - tab "Khẩu vị AI" trong `/profile` giữ nguyên, chỉ thêm link "Chỉnh khẩu vị";
  - `/preferences`, `/ai-planner`, `/itinerary` và wizard không đổi.
- **Kiểm thử:**
  - `npm test` 220/220 (`main` 183);
  - `tsc --noEmit` 0 lỗi; lint 0 lỗi (474 cảnh báo, `main` 447); build OK;
  - **E2E trình duyệt 45/45 × 2** (FE build → Core local `9b494df` → Mongo tạm, không phải Atlas).
- Không đụng BE, AI, Admin, Mobile, DB hay Atlas. Không gọi API taste-dna trên production.

## 1. Trạng thái thực tế (01:10 UTC ngày 14)

| Repo | `main` | Ghi chú |
|---|---|---|
| BE | `9b494df` | không đổi |
| AI | `c0d8124` | không đổi |
| FE | `60f2bc8` | **PR #20 mở** (`237ec6f`) |
| Admin | `edd6714` | không đổi |
| Mobile | `5019d76` | không đổi |
| Docs | `78bd74b` | PR #9 mở (bàn giao phiên 47, 48 và 49) |

- **Worktree:**
  - `/Users/thin/Developer/Gastrowise/wt-fe-taste-dna` (nhánh PR #20, sạch; `node_modules` là symlink tới `wt-fe-ai-nutrition-n4`, đừng add);
  - `wt-docs-s47` (Docs PR #9).
- **Đã dọn:** 2 worktree tạm trong scratchpad (`fe-main`, `be-main`) đã xoá; container `gwtaste-e2e-mongo` đã dừng (`--rm`); Core và FE local đã tắt.
- Sao lưu MongoDB vẫn fail, issue #60 mở. Production **NOT READY**.

## 2. Quyết định (giữ nguyên tất cả từ phiên 48, cộng thêm)

| Câu | Quyết định |
|---|---|
| **Q182** | **DECIDED = B** (người dùng, phiên 49): trang `/profile/taste-dna`. → Đã làm, PR #20. Tuỳ chọn C (`AiTasteDnaCard` dùng dữ liệu thật, bỏ số 98% tự đặt) **chưa làm**; cần PR riêng nếu người dùng muốn |
| Q180 | A (giữ) |
| Q181 | hoãn (giữ) |
| Q183 | chưa quyết: `GET /taste-dna/vector/:userId` không có guard; đề xuất làm task BE riêng |

## 3. Việc còn lại (thứ tự đề xuất)

1. **Người dùng review PR #20.** Nếu có góp ý, sửa trên nhánh `fix/web-taste-dna-navigation` bằng commit `[fix]: thien ...` (không force push), chạy lại test/tsc/lint/build/E2E.
2. **Người dùng merge #20.** Merge vào FE `main` sẽ tự deploy Vercel Production. Sau đó:
   - Claude GET-kiểm Production: `/profile/taste-dna` 200, chunk có `/taste-dna/me`;
   - người dùng thử bằng **tài khoản demo**: mở từ menu avatar → đổi 1 mức → Lưu → tải lại → làm quiz. `GET /me` tạo hồ sơ nếu tài khoản chưa có;
   - **không** thử bằng tài khoản người dùng thật.
3. Q183 (BE, task riêng) nếu người dùng đồng ý.
4. Tuỳ chọn C (`AiTasteDnaCard`) nếu người dùng muốn.
5. Còn từ phiên 47/48: D5 giao diện Nutrition (người dùng bấm 9 bước trong `HANDOFF_SESSION_47.md` mục 5 trên Production) → GET-kiểm → D4 → audit Smart Food Planning (không code).
6. Mở từ trước: Q167, Q6, Q143–Q168 …; sao lưu, #60.

## 4. Rủi ro và lưu ý

- `GET /taste-dna/me` **ghi DB** khi user chưa có hồ sơ. Đây là hành vi BE, không đổi.
- `dislikedIngredients` hiện chưa được BE hay AI dùng để lọc; UI đã ghi rõ và nhắc hỏi quán khi bị dị ứng. `dietaryRestrictions` chỉ có tác dụng lọc với chay/vegan và "không cay" (cả "halal" ở phía AI).
- Mỗi lần `PATCH` làm BE tăng `confidenceScore` +0.1. Web chỉ gửi PATCH khi có thay đổi, và không tự thử lại.
- Core giới hạn đăng nhập (429 sau nhiều lần). Khi chạy E2E nhiều lần, dùng tài khoản mới hoặc khởi động lại Core local.
- Vercel Preview vẫn bị SSO và CORS chặn: kiểm local hoặc kiểm trên Production sau merge.

## 5. Tuyệt đối không

- Không merge PR; không deploy; không đổi biến môi trường; không đụng Atlas hay dữ liệu production.
- Không gọi `PATCH`/`POST` taste-dna trên production bằng tài khoản thật. Không gọi `vector/:userId`.
- Không đổi `/preferences`, `PreferenceWizard`, `/ai-planner`, `useGenerateItinerary`. Không xoá `AiTasteDnaCard` hay tab "Khẩu vị AI".
- Không sửa BE, AI, Admin hay Mobile trong PR #20.
- Không in key, secret, URL remote hay mật khẩu demo. Không force push. Không dùng `git stash` trần. Không add symlink `node_modules`.

## 6. Khôi phục phiên 50

### 6.1 Lệnh kiểm (chỉ đọc)

```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
gh pr view 20 -R maanxx/KLTN-123-GastroWise-FE --json state,headRefOid,mergedAt,mergeStateStatus,reviews,comments
gh pr checks 20 -R maanxx/KLTN-123-GastroWise-FE
gh pr list -R thienthiencute/KLTN-123-GastroWise-Docs --state all --limit 3
git -C wt-fe-taste-dna status -sb
```

**Mong đợi:**
- #20 head `237ec6f`, CI đạt; các `main` như mục 1 trừ khi người dùng đã merge.

**Nếu #20 đã merge:**
- FE `main` đổi; kiểm `gh api repos/maanxx/KLTN-123-GastroWise-FE/deployments?environment=Production` đúng SHA;
- `curl -s -o /dev/null -w "%{http_code}" https://kltn-123-gastro-wise-fe.vercel.app/profile/taste-dna` → 200.

### 6.2 Prompt khôi phục phiên 50

> **GASTROWISE — SESSION 50: RECOVER FROM SESSION 49**
>
> **Đọc trước:**
> - `docs/development/handoffs/HANDOFF_SESSION_49.md`;
> - `docs/session-logs/2026-12-14-SESSION-49-TASTE-DNA-WEB.md`.
>
> Cả hai ở Docs repo `thienthiencute/KLTN-123-GastroWise-Docs`, nhánh `docs/session-47-handoff` (PR #9; nếu đã merge thì đọc trên `main`).
>
> **Kiểm thực tế** theo mục 6.1 (chỉ GET).
>
> **Đã xong, không làm lại:**
> - audit nút khẩu vị (phiên 48);
> - trang `/profile/taste-dna` (FE PR #20 `237ec6f`, CI đạt, E2E 45/45).
>
> **Kết quả review của tôi cho PR #20:** <đồng ý / cần sửa: ...>; đã merge: <có / chưa>.
>
> **Quyết định:**
> - Q183 (guard `vector/:userId`): <...>;
> - tuỳ chọn C (`AiTasteDnaCard` dùng dữ liệu thật): <...>;
> - kết quả D5 Nutrition: <...>.
>
> **Việc:** làm theo mục 3. Báo cáo trước khi thay đổi; không merge, không deploy.
>
> **Cuối phiên:** cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_50.md` và log, push Docs (không force; nếu PR #9 đã merge thì tạo nhánh và PR Docs mới từ `main`).
