# GastroWise — Bàn giao phiên 43 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13 khoảng 08:10 giờ Việt Nam (≈ 01:10 UTC), cuối phiên 43.
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_43.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5).
  - Đường dẫn local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_43.md`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 44. File này tự đủ.
  - Lịch sử phiên 5–43: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md).
  - Chi tiết kỹ thuật Q161 (topology Render, thiết kế, test, cách xác minh): [`HANDOFF_SESSION_42.md`](HANDOFF_SESSION_42.md) mục 4, 5, 8.
  - Chi tiết N3a (proxy Nutrition của Core, biến môi trường): [`HANDOFF_SESSION_41.md`](HANDOFF_SESSION_41.md).
  - Nhật ký phiên 43: [`docs/session-logs/2026-12-13-SESSION-43-PR64-MERGE-SYNC.md`](../../session-logs/2026-12-13-SESSION-43-PR64-MERGE-SYNC.md).
- **Quy tắc:** GitHub luôn thắng file này; kiểm lại bằng `gh` trước khi làm. ChatGPT không truy cập được máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.
- **Giờ:** máy local theo giờ Việt Nam (UTC+7); mốc GitHub ghi theo UTC.

## 0. Tóm tắt

**Phiên 43 chỉ đồng bộ tài liệu, không sửa code. Người dùng đã merge BE PR #64 (Q161): Q161 HOÀN THÀNH trên `main`. Q162, Q164, Q165 đã quyết định. Không còn PR code nào mở.**

- **BE PR #64** (Q161, IP client cho rate limit sau proxy Render) được `thienthiencute` merge lúc 2026-12-13 00:59:45 UTC.
  - BE `main` = **`9b494df`** (`9b494df3e7f3f1f3a2031d89de05380cbf7521d5`), merge commit, cha `ec50f56` + `8f0b74c`. Cây trùng head `8f0b74c` (0 file khác).
  - CI `main` run 49048647340 (push): 2 job success.
  - `main` có đủ N3a (#63) và Q161 (#64). Giới hạn nutrition vẫn 60/30 mỗi phút.
- **Render chưa chạy N3a lẫn Q161:** lúc 01:05 UTC `GET /api/v1/nutrition/dishes` vẫn **404** (Q167).
- **Quyết định người dùng (phiên 43):** Q162, Q164, Q165 (mục 7).
- **Phát hiện:** prompt task Q161 được dán lại đầu phiên dù Q161 đã làm ở phiên 42. Claude dừng, không làm lại (tránh PR trùng như #61 ở phiên 29).
- **Deploy production: vẫn NOT READY.** Lý do: sao lưu MongoDB fail, issue #60 mở, quán demo hiển thị công khai.

**Việc tiếp theo** (mọi bước đều phải được duyệt):
1. Người dùng deploy BE `main` `9b494df` trên Render (Render không tự deploy cả #63 lẫn #64).
2. Claude chỉ GET để xác minh, người dùng gửi 2 dòng log Render (mục 8).
3. Q163: deploy Modal nutrition + đặt biến `NUTRITION_*` trên Render (người dùng làm).
4. N4 FE `/ai-nutri` khi người dùng chọn thời điểm (Q169).

## 1. Dự án và mục tiêu

GastroWise là khoá luận nhóm 123: tìm quán, gợi ý cá nhân hoá, Copilot, nhận diện món qua ảnh, lộ trình ẩm thực, đánh giá cộng đồng, cổng quản trị.

Hai nghiệp vụ AI độc lập:
- **A. Image-based Food Recommendation:** AI `POST /predict-food` → Core `/restaurants/search-by-image`. **Giữ nguyên.**
- **B. AI Nutrition:** app AI riêng `nutrition_main.py` (Modal `gastrowise-ai-nutrition`, **chưa deploy**) + Core `/api/v1/nutrition/*` (N3a, trên `main`, **chưa chạy trên Render**).

**Lộ trình AI Nutrition:** N0 ✅ → N1 ✅ → N2a ✅ → N2b ✅ → N3a ✅ (merge #63) → **N4 (FE `/ai-nutri`, chưa bắt đầu)** → Mobile.
- Q161 (hardening Core) ✅ merge #64.

## 2. Kiến trúc repository

| Thành phần | Repo | Công nghệ | Deploy |
|---|---|---|---|
| Core API + Planning API | `maanxx/KLTN-123-GastroWise-BE` | NestJS 11 (Express 5) + Mongoose | Render (free) |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 | Vercel |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15 | Vercel |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo | EAS |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI, YOLO11m | Modal: `gastrowise-ai` (production), `gastrowise-ai-nutrition` (**chưa deploy**) |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown | không CI |

- `/Users/thin/Developer/Gastrowise/` là thư mục cha, **không phải Git repo**.
  - Clone `KLTN-123-GastroWise-<Repo>` đang ở nhánh cũ (BE `feature/phase-2-3-1-auth-hardening`, Admin `feat/phase-2-2-rbac-alignment`, Docs `docs/m13-product-gap-audit`, AI/FE/Mobile `main` cũ), sạch, không dùng để code. Ref `main` local của các clone đều cũ: luôn so với `main` trên GitHub.
  - Mỗi task dùng một worktree `wt-<repo>-<task>` tạo từ `main` mới nhất trên GitHub.
- Push qua URL sạch `https://github.com/<owner>/<repo>.git`, vì `origin` của các clone có nhúng credential. **Không in URL remote, secret hay mật khẩu demo.**

## 3. Trạng thái thực tế (kiểm cuối phiên 43, 2026-12-13 ≈ 01:05 UTC)

| Repo | `main` HEAD | CI `main` | PR mở | Ghi chú |
|---|---|---|---|---|
| BE | **`9b494df`** (merge #64) | success (run 49048647340) | không | Issue **#60** mở. Nhánh remote đã merge `fix/q161-core-trust-proxy`, `feat/ai-nutrition-n3a-proxy` chưa xoá (repo để `delete_branch_on_merge=false`) |
| AI | `c0d8124` | success | không | không đổi từ phiên 41 |
| FE | `6459537` | success | không | không đổi |
| Admin-FE | `edd6714` | success | không | không đổi |
| Mobile | `5019d76` | success | không | không đổi |
| Docs | `74d7ea5` | không CI | #4, **#5 (handoff)**, #6, #7, #8 | #5 `CLEAN`, 0 review |

**Ngoài GitHub:**
- **Render (chỉ GET, 01:05 UTC):** avatar `bad-id` → 400 (có #62); `GET /api/v1/nutrition/dishes` → **404** (chưa có #63, nên cũng chưa có #64).
- **Sao lưu MongoDB:** lần chạy cuối 2026-12-12 10:00 UTC, **fail** (chưa có secret).
- **Worktree:** tất cả `wt-*` sạch, trừ 2 symlink `node_modules` đã biết (`wt-fe-card-redesign`, `wt-fe-honest-detail`).
  - `wt-be-q161-trust-proxy` (`8f0b74c` == remote) và `wt-be-nutrition-n3a` (`76facf0`): đã merge, giữ chờ Q144.
  - `wt-docs-m13-3`: nhánh Docs #5, == remote sau commit bàn giao này.
- Container `gastrowise-*` (không phải của Claude) không bị đụng.

## 4. Mục tiêu và diễn biến phiên 43

| Bước | Nội dung | Kết quả |
|---|---|---|
| 1 | Khôi phục theo `HANDOFF_SESSION_42.md` | Khớp hoàn toàn với `5040b85`; test local 912/912 |
| 2 | Người dùng dán lại prompt task Q161 (giống phiên 42) | Claude **dừng**: Q161 đã có ở BE #64; không tạo nhánh/PR trùng |
| 3 | Người dùng quyết định Q162/Q164/Q165, cho phép commit tài liệu | Docs commit `9aa68de` `[feat]: thien record q162 q164 q165 decisions` |
| 4 | Người dùng merge BE #64, yêu cầu đồng bộ tài liệu | Kiểm `main` `9b494df`; Docs commit `d8b001e` `[docs]: thien update handoff after BE PR64 merge` |
| 5 | MASTER SESSION HANDOFF PROTOCOL | File này + log phiên 43 + cập nhật `HANDOFF_SESSION.md` |

**Phân loại phiên 43: PASS** (chỉ tài liệu; mọi trạng thái đều kiểm bằng `gh`/`git`/GET).
**Phân loại Q161: PASS WITH CONDITIONS → code HOÀN THÀNH trên `main`**; điều kiện còn lại: xác minh trên Render sau khi deploy.

## 5. File thay đổi trong phiên 43 (chỉ repo Docs)

| Commit | File |
|---|---|
| `9aa68de` | `HANDOFF_SESSION.md`, `HANDOFF_SESSION_42.md`, log phiên 42: ghi Q162/Q164/Q165 đã quyết định |
| `d8b001e` | cùng 3 file: ghi #64 merge, BE `main` `9b494df`, Q161 hoàn thành |
| commit bàn giao này | **mới** `HANDOFF_SESSION_43.md`, **mới** `docs/session-logs/2026-12-13-SESSION-43-PR64-MERGE-SYNC.md`; sửa `HANDOFF_SESSION.md` (đầu file, 5.41, 6, 11, 17, 18) |

- **Code:** không sửa repo nào. **API/database:** không đổi (N3a/Q161 đã mô tả ở bàn giao 41/42). Không đụng production DB/Atlas.

## 6. Kiểm thử (bằng chứng)

| Lệnh | Kết quả |
|---|---|
| `npm run test:microservices` trong `wt-be-q161-trust-proxy` (cây == BE `main` `9b494df`) | 71 suite / **912 pass**, 0 fail (đầu phiên 43) |
| `gh pr checks 64` (trước merge) | 4/4 pass |
| `gh run view 49048647340` (CI `main` `9b494df`) | `Build, Typecheck, Lint & Test (NestJS Monorepo)` success; `Python Utility Scripts Syntax Check` success |
| `gh api compare 8f0b74c...9b494df` | 0 file khác; cây `dc29b79…` trùng |
| `gh api contents …?ref=9b494df` | có `client-ip.ts`, `client-ip.spec.ts`, `nutrition/*`, `docs/CORE-TRUST-PROXY.md`; `nutrition-request.guards.ts` `limit: 60` / `limit: 30` |
| GET Render | avatar 400, nutrition 404 |
| So blob GitHub và local sau mỗi push Docs | trùng |

- Không chạy lại typecheck/lint/build trong phiên 43 (không có code mới; CI `main` đã chạy). Số liệu typecheck/lint/mutation/E2E của Q161 ở `HANDOFF_SESSION_42.md` mục 5.
- **Chưa kiểm thử:** hành vi Q161 và N3a trên Render thật; luồng nutrition qua Modal thật; FE N4 (chưa có).

## 7. Nghiệp vụ và quyết định đã thống nhất

| Câu | Quyết định |
|---|---|
| **Q161** | **HOÀN THÀNH** (BE #64). Resolver riêng `auth/guards/client-ip.ts`; không dùng `app.set('trust proxy')`. Trên Render (`RENDER=true`): tin loopback/private + tối đa 1 hop Cloudflare. Ngoài Render: TCP peer. `CORE_TRUST_PROXY=none` là công tắc tắt. |
| **Q162** | **Đã quyết định:** giữ 60 request/phút cho GET và 30 request/phút cho POST serving (`/nutrition/dishes/:key/portion`), theo IP và route. Code đúng như vậy. |
| **Q164** | **Đã quyết định:** UI Nutrition (N4) hiển thị trạng thái "chưa có dữ liệu chính thức" khi chưa có số chính thức; **không tự tạo số kcal/macros** (không tính lại, không đổi `null` thành `0`). Phần còn mở chuyển sang Q169. |
| **Q165** | **Đã quyết định:** giữ `INTERNAL_AI_KEY` phía app AI nutrition (secret riêng `gastrowise-ai-nutrition-secrets`); Core dùng `NUTRITION_INTERNAL_AI_KEY` (phải khác key của app production). Không đổi tên, không PR AI. |
| Trước đó | Q155/Q155c: BE chuyển nguyên payload AI, không tạo `available`. Q156b: dữ liệu `team_weighed_recipes` chưa verified → mọi món bị chặn. Q157b: key riêng cho app nutrition. Q160b: N3a chỉ có 4 endpoint text. |

## 8. Lỗi tồn tại và rủi ro

- **Render chưa deploy `main`** (#63, #64): production chưa có nutrition, rate limit vẫn chung bucket theo proxy. Chưa rõ Render có tắt auto-deploy không (Q167).
- **Q161 chưa xác minh trên Render thật.** Nếu chuỗi proxy thực tế khác giả định, key rơi về IP proxy (chung bucket, không giả mạo được). Cách xác minh: `HANDOFF_SESSION_42.md` mục 8.
- **Sao lưu MongoDB fail** (không có secret `BACKUP_MONGO_URI` …).
- **Issue BE #60** (dò email qua register/reset) mở.
- **Quán demo** (30 quán "(Demo)") hiển thị công khai; `publicVisibilityFilter` thiếu `isDemo`.
- **Dữ liệu dinh dưỡng:** mọi món bị chặn (Q151/Q156), nên N4 hiện chỉ hiển thị trạng thái "chưa có dữ liệu chính thức".
- Giới hạn Q161: dải IP Cloudflare ghi cứng; IPv6 tính theo địa chỉ đầy đủ (Q166); rate limit in-memory theo instance.
- Credential nhúng trong URL `origin` của các clone (Q6 cũ: đề xuất thu hồi token). Không in ra.

## 9. Phụ thuộc và thứ tự triển khai

1. Người dùng deploy BE `main` `9b494df` trên Render (#64 chỉ cần `RENDER=true`, Render tự đặt).
2. Xác minh Q161 + N3a (mục 10).
3. Q163: người dùng tạo secret `gastrowise-ai-nutrition-secrets` (`INTERNAL_AI_KEY` mới) → `modal deploy modal_nutrition_app.py` (repo AI) → đặt `NUTRITION_AI_SERVICE_URL` + `NUTRITION_INTERNAL_AI_KEY` cho Core trên Render → Claude probe chỉ GET (`/nutrition/dishes` phải 200).
4. N4 FE (`maanxx/KLTN-123-GastroWise-FE`) gọi Core `/api/v1/nutrition/*`; phụ thuộc bước 3 để thử trên production, nhưng có thể làm và E2E local với Core + `nutrition_main.py` (kit N3a `wt-be-nutrition-n3a/.temp/n3a-e2e`).
5. Mobile sau N4.

## 10. Xác minh sau khi deploy (người dùng deploy, Claude chỉ GET)

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes   # 404 = chưa có N3a; 503 = có N3a, chưa đặt biến; 200 = đủ
```
- Log Render cần có: `Rate limit client IP: trust proxy mode "render" (RENDER=true (set by Render)).` và, sau request đầu vào route có rate limit, `Client IP chain …` mong đợi `loopback > private > cloudflare > [public]`.
- Kiểm hành vi 61 request (chỉ khi người dùng đồng ý; chiếm bucket nutrition của IP người chạy 1 phút): xem `HANDOFF_SESSION_42.md` mục 8. **Không thử trên route login** (khoá 15 phút).

## 11. Đã làm, chưa làm

**Đã hoàn thành (không làm lại):** F1 avatar GridFS (#62); N0, N1, N2a, N2b (AI #8–#11); N3a (BE #63); **Q161 (BE #64)**; các audit phiên 30/32/33/35; quyết định Q162/Q164/Q165.

**Chưa làm:**
- deploy Render (N3a + Q161) và xác minh;
- Q163 deploy Modal nutrition + biến Render;
- N4 FE `/ai-nutri` (Q169), Mobile;
- dữ liệu dinh dưỡng (Q148–Q156, Q159);
- hardening A (Q143/Q158);
- IPv6 `/64` (Q166);
- dọn worktree và nhánh remote đã merge (Q144);
- sao lưu, issue #60, ẩn quán demo.

## 12. Tuyệt đối không

- **Không làm ảnh hưởng nghiệp vụ A:** không đổi `/predict-food`, `best.pt`, `main.py`, `modal_app.py`, `restaurants.service.ts`, `search-by-image`.
- **Không tạo dữ liệu dinh dưỡng giả:** không đổi `null` thành `0`, không tạo `available`, UI không tự tính kcal/macros (Q164).
- **Không merge PR, không deploy** (Modal/Render/Vercel/EAS), không đặt biến Render, không đụng production DB/Atlas.
- **Không thử rate limit trên production** (login khoá 15 phút).
- **Không in** secret, URL remote có credential, mật khẩu demo, IP thật.
- **Git:** add từng file; không `git stash` trần; không commit `node_modules`, `.temp`, `dist`; không force push.
- **BE:** không thêm dependency khi chưa duyệt.
- Không đụng container `gastrowise-*`.
- **Không làm lại task đã xong** chỉ vì prompt cũ được dán lại: kiểm GitHub trước (bài học phiên 29 và 43).

## 13. Trạng thái câu hỏi

| Câu | Trạng thái |
|---|---|
| Q161 | **Hoàn thành** (BE #64 merge). |
| Q162, Q164, Q165 | **Đã quyết định** (mục 7). |
| Q163 | Mở: thứ tự deploy nutrition (mục 9). |
| Q166 | Mở: gom IPv6 theo `/64` cho key rate limit? Đề xuất PR nhỏ riêng nếu cần. |
| Q167 | Mở: Render có tự deploy BE `main` không? Sau khi deploy, gửi 2 dòng log (mục 10). |
| Q168 | Mở: sau khi xác minh, giữ log dạng chuỗi không? Kiểm định kỳ dải IP Cloudflare? |
| **Q169 (mới)** | Phần còn mở của Q164: làm N4 FE ngay (UI chỉ hiển thị "chưa có dữ liệu chính thức" vì mọi món đang bị chặn) hay chờ món `recipe_derived` đầu tiên? Có hiện nút "xem tham khảo" FNDDS (kèm `reference_notice`) không? |
| Còn mở | Q143, Q144 (thêm `wt-be-q161-trust-proxy`, `wt-be-nutrition-n3a` và 2 nhánh remote đã merge), Q145, Q147–Q151, Q152b, Q154b, Q158, Q159; ngoài AI: Q125–Q135; Q6 (thu hồi token trong URL `origin`). |

## 14. Cách khôi phục phiên 44

1. **Đọc file này**, rồi (nếu cần) `HANDOFF_SESSION_42.md` (Q161) và `HANDOFF_SESSION_41.md` (N3a).
2. **Kiểm GitHub** (GitHub thắng file này):
   ```
   cd /Users/thin/Developer/Gastrowise
   for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
   for r in BE FE Admin-FE Mobile; do echo "$r: $(gh pr list -R maanxx/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
   for r in AI Docs; do echo "$r: $(gh pr list -R thienthiencute/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
   gh run list -R maanxx/KLTN-123-GastroWise-BE -b main -L 1
   gh issue view 60 -R maanxx/KLTN-123-GastroWise-BE --json state
   gh run list -R maanxx/KLTN-123-GastroWise-BE --limit 40 --json workflowName,conclusion,createdAt --jq '[.[]|select(.workflowName|test("(?i)backup"))][0]'
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/media/avatars/bad-id   # 400
   curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/api/v1/nutrition/dishes      # 404 / 503 / 200
   ```
   Mong đợi lúc bàn giao: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`; PR code mở: không; Docs #4–#8 mở.
3. **`git status` mọi `wt-*`.** Ngoài 2 symlink `node_modules` đã biết, có gì lạ thì báo, không xoá.
4. **Test local (tuỳ chọn):** `cd /Users/thin/Developer/Gastrowise/wt-be-q161-trust-proxy && npm run test:microservices` → 912 (cây == `9b494df`). Nếu BE `main` có commit mới, tạo worktree mới từ `main` thay vì dùng worktree này.
5. **Báo cáo khôi phục**, rồi **chờ người dùng xác nhận.** Không code, không tạo branch, không commit trước khi được duyệt.
6. **Nếu làm N4** (sau khi người dùng trả lời Q169 và duyệt): worktree mới `wt-fe-ai-nutrition-n4` từ FE `main` mới nhất (fetch qua URL sạch), nhánh `feat/ai-nutrition-n4-ui`; đọc trước BE `docs/AI-NUTRITION-N3A-PROXY.md` (contract), AI `docs` N2b; lập kế hoạch trước khi code; E2E local với Core N3a + `nutrition_main.py`.
7. **Cuối phiên:** cập nhật Docs PR #5 (đầu `HANDOFF_SESSION.md`, mục 5.x/6/11/17/18, log phiên, `HANDOFF_SESSION_<n>.md` mới). Commit lên `docs/m13-3-session-handoff`, không tạo PR Docs mới, quy ước `[feat]: thien ...`.

**Prompt khôi phục** (dán cho Claude Code hoặc ChatGPT ở phiên 44):
> GASTROWISE — SESSION RECOVERY (sau phiên 43). Đọc `docs/development/handoffs/HANDOFF_SESSION_43.md` trên nhánh `docs/m13-3-session-handoff` (Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`). Kiểm GitHub thực tế của 6 repo, đặc biệt:
> - BE `main` (`9b494df` lúc bàn giao, đã có N3a #63 và Q161 #64); có PR/commit mới không;
> - Render đã deploy chưa (`/api/v1/nutrition/dishes`: 404 / 503 / 200);
> - Q161, N0–N3a đã xong, Q162/Q164/Q165 đã quyết định: không làm lại, không hỏi lại.
>
> Đối chiếu branch, commit, PR, CI và working tree. Chỉ khôi phục và lập kế hoạch. Không sửa code, tạo branch, commit, push, merge hay deploy cho tới khi tôi xác nhận. Không in secret, URL remote hay mật khẩu demo.
