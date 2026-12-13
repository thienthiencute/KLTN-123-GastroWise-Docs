# GastroWise — Bàn giao phiên 46 (điểm vào khôi phục)

- **Thời điểm:** 2026-12-13, cuối phiên 46 (≈ 23:20 giờ Việt Nam, ≈ 16:20 UTC). Phiên 46 có 2 phần:
  - **46a** (15:23–15:35 UTC): khôi phục, kiểm trạng thái, review dở; người dùng dừng phiên, bàn giao viết dở và **chưa commit**.
  - **46b** (16:04–16:20 UTC): khôi phục lại từ phiên 45, giữ và hoàn thiện bàn giao 46a, review hết code #19 + đối chiếu AI/Core, chuẩn bị Q163. Người dùng dừng phiên vì context còn ít.
  - GitHub kiểm lúc 16:05 và 16:13 UTC (không đổi). Render GET lúc 16:06 UTC.
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_46.md`, nhánh `docs/m13-3-session-handoff`, [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5). Local: `/Users/thin/Developer/Gastrowise/wt-docs-m13-3/docs/development/handoffs/HANDOFF_SESSION_46.md`.
- **Dành cho:** Claude Code và ChatGPT ở phiên 47. File này tự đủ.
  - Lịch sử phiên 5–46: [`HANDOFF_SESSION.md`](HANDOFF_SESSION.md). Code N4, E2E: [`HANDOFF_SESSION_45.md`](HANDOFF_SESSION_45.md). Contract N4: [`HANDOFF_SESSION_44.md`](HANDOFF_SESSION_44.md) mục 6.1.
  - Nhật ký: [`docs/session-logs/2026-12-13-SESSION-46-N4-REVIEW.md`](../../session-logs/2026-12-13-SESSION-46-N4-REVIEW.md).
- **Quy tắc:** GitHub luôn thắng file này; kiểm lại bằng `gh` trước khi làm. ChatGPT không truy cập được máy: hãy yêu cầu người dùng dán kết quả `gh`/`git`.

## 0. Tóm tắt

**Phiên 46 = khôi phục + kiểm trạng thái thật + review FE PR #19 (xong ở mức code) + soạn hướng dẫn Q163. Không sửa code, không merge, không deploy, không đổi Render/Modal/biến môi trường.**

- **GitHub không đổi so với phiên 45:** `main` BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`. PR mở: FE #19, Docs #4–#8.
- **FE PR #19:** OPEN, `CLEAN`, `MERGEABLE`, head `28052e0`, 0 review, 4 check success. **Chưa merge.**
- **Review #19 (mục 4): không có lỗi chặn về contract hay an toàn số liệu.** Tìm thêm **2 lỗi tiềm ẩn nên sửa trước khi merge (R1, R2)**; chưa sửa vì người dùng yêu cầu báo cáo trước khi thay đổi và đã dừng phiên → **Q177**.
- **Render:** Core `/health` 200; `/api/v1/nutrition/dishes` **503** trả về trong ≈ 0.2 s khi instance ấm ⇒ Core **chưa có 2 biến nutrition** (không gọi upstream).
- **Modal:** app `gastrowise-ai-nutrition` **chưa deploy** (không có ghi nhận deploy; Claude không probe Modal). Máy local có Modal CLI 1.2.6 và `~/.modal.toml` (không đọc).
- **Q163:** hướng dẫn từng bước + tiêu chí nghiệm thu ở **mục 6**. Người dùng tự thao tác.
- **Kiểm thử phiên 46:** `npm test` 173/173 (46a và 46b); type-check 0, lint 0 error/447 warning, build OK (46a).
- **Phân loại phiên 46: PASS WITH CONDITIONS** (review xong mức code; chưa mở Vercel Preview, chưa chạy lại UI/E2E; R1/R2 chờ Q177; Q163 chờ người dùng).
- **Deploy production vẫn NOT READY:** sao lưu MongoDB fail (07:51 UTC hôm nay), issue #60 mở, quán demo công khai.

## 1. Quyết định

| Câu | Quyết định |
|---|---|
| **Q175** | **DECIDED (đầu phiên 46):** chỉ merge FE PR #19 **sau khi** Q163 xong và `GET /api/v1/nutrition/dishes` trên Render Core trả **HTTP 200**. Không merge chỉ vì CI xanh. |
| **Q176** | **DECIDED:** hoãn danh sách nguyên liệu đầy đủ; sau khi N4 ổn định trên Production mới tạo task riêng AI + BE. **Không mở rộng N4.** |
| Giữ nguyên | Q162 (60/30), Q164 (không tạo số, `null` ≠ 0), Q165, Q169a/b (FNDDS chỉ khi bấm xem), Q170–Q174 (`HANDOFF_SESSION_45.md` mục 5). |

## 2. Trạng thái thực tế (16:05–16:13 UTC)

| Repo | `main` | CI `main` | PR mở |
|---|---|---|---|
| BE `maanxx/KLTN-123-GastroWise-BE` | `9b494df` | "Build, Typecheck, Lint & Test" success; 2 job sao lưu theo lịch fail | không; issue **#60** OPEN, 0 comment |
| AI `thienthiencute/KLTN-123-GastroWise-AI` | `c0d8124` | success | không |
| FE `maanxx/KLTN-123-GastroWise-FE` | `6459537` | success | **#19** |
| Admin-FE `maanxx/KLTN-123-GastroWise-Admin-FE` | `edd6714` | success | không |
| Mobile `maanxx/KLTN-123-GastroWise-Mobile` | `5019d76` | success | không |
| Docs `thienthiencute/KLTN-123-GastroWise-Docs` | `74d7ea5` | không có CI | #4, **#5**, #6, #7, #8 |

- **[FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19):** nhánh `feat/ai-nutrition-n4-ui`, 1 commit `28052e0` (38 file, +5204/−3), không draft, `CLEAN`, `MERGEABLE`, `reviewDecision` rỗng, 0 review, 0 comment inline, 1 comment `vercel[bot]`; check: 2 × "Lint, Typecheck, Test & Build (Next.js Web User)" (run 49077407037, 49077576673), Vercel, Vercel Preview Comments đều pass. `updatedAt` 06:37 UTC.
- **Docs #5:** head trước commit bàn giao phiên 46 = `53f095d` (GitHub == local).
- **Vercel:** Production `6459537` (12-12 04:26 UTC); Preview `28052e0` (12-13 06:36 UTC).
- **Sao lưu:** "Scheduled MongoDB Encrypted Backup" fail 4 lần gần nhất (12-10, 12-11, 12-12, 12-13 07:51 UTC run 49083993386).
- **Render (chỉ GET, 16:06 UTC):** `/health` 200 (cold 27.7 s, ấm 0.24 s); `/api/v1/nutrition/dishes` 503 `{"message":"Dịch vụ dinh dưỡng tạm thời không khả dụng",...}` (lần đầu 7 s do cold start, 3 lần sau 0.17–0.27 s); `/nutrition/dishes/com_tam` 503.
- **Local:** 6 clone + 40 worktree sạch (trừ bàn giao này trong `wt-docs-m13-3`). `wt-fe-ai-nutrition-n4` = `28052e0` == GitHub. Commit chỉ có ở local giữ nguyên: `wt-be-avatar-normalization` `75760b9`, `wt-be-e2e-rbac-owner` `f8400e2`. Cây `wt-ai-nutrition-n2b` == AI `main` (tree `9ce090a`); cây `wt-be-q161-trust-proxy` == BE `main` (tree `dc29b79`). 5 clone (trừ Docs) vẫn có credential trong URL `origin` (Q6; không in).

## 3. Diễn biến phiên 46

| Bước | Nội dung | Kết quả |
|---|---|---|
| 46a | Khôi phục, kiểm GitHub/Render/Vercel/worktree, review code + contract, chạy test/type-check/lint/build | khớp phiên 45; 5 nhận xét N1–N5; bàn giao viết dở, chưa commit |
| 46b-1 | Đọc memory, bàn giao 45, log 45, phát hiện bàn giao 46a chưa commit; sao lưu sang scratchpad | giữ nguyên, hoàn thiện ở phiên này |
| 46b-2 | Kiểm lại GitHub, 46 checkout local, Render (GET, đo độ trễ 503), sao lưu, issue #60, Vercel | không đổi; 503 = thiếu biến |
| 46b-3 | Đọc lại toàn bộ code #19 (10 file dữ liệu, 14 component, page/package/tsconfig/test-alias), 2 test đầy đủ + tên mọi test | R1, R2 mới; N3 rút lại |
| 46b-4 | Đối chiếu AI `service/router/engine/dataset/schemas`, Core `controller/service/config/guards` | contract khớp |
| 46b-5 | Q163: đọc `modal_nutrition_app.py`, `nutrition_main.py`, `requirements-nutrition.txt`, `app/core/auth.py`, `--help` của Modal CLI | hướng dẫn mục 6 |
| 46b-6 | `npm test` trên `28052e0` | 173/173 |
| 46b-7 | Người dùng dừng phiên (context còn ít) → bàn giao | file này |

## 4. Review FE PR #19

**Đạt (chi tiết bảng 46a, vẫn đúng):** kiến trúc theo `.agents/AGENTS.md`; 4 route đúng path; `include_reference_values` chỉ `true` khi bấm xem; body khẩu phần đúng dạng; câu 404 khớp hằng số Core; 429 đọc `retryAfterSeconds`/`Retry-After`; axios riêng (không `Authorization`, `withCredentials: false`, không chuyển `/login`); retry tự động 1 lần chỉ cho mạng/timeout/5xx, mutation `retry: 0`; zod chặn mọi response sai contract; `null` → "Chưa có", không tính toán; FNDDS tách panel, không quy đổi khẩu phần; dịch đủ 13 mẫu blocker; luồng A chỉ +1 import, +1 dòng; link nguồn chỉ `https:`.

**Phát hiện (vị trí theo `28052e0`):**

| # | Mức | Mô tả | Đề xuất sửa |
|---|---|---|---|
| **R1** (mới, xác nhận N1) | thấp–trung bình, tiềm ẩn | AI `TeamRecipe` **không cấm** một `ingredient_id` lặp ở nhiều dòng (`app/nutrition/dataset.py`, không có kiểm unique). Khi có món chính thức có nguyên liệu lặp: `OfficialNutritionPanel.tsx:120` `key={line.ingredient_id}` trùng key React; `getMentionedIngredients` (`nutritionDisplay.ts:182-184`) nhánh chính thức không khử trùng → `Ingredients.tsx:69` trùng key, 2 mục cùng mở/đóng. Dữ liệu hiện tại: 5 món, 0 dòng lặp. | key `${index}-${id}` cho bảng đóng góp; khử trùng id (giữ thứ tự) ở nhánh chính thức; thêm test. |
| **R2** (mới) | thấp–trung bình, nhập liệu | `parseDecimalText` (`nutrition.schema.ts:296-299`) coi `.` là dấu thập phân, nhưng helper text `PortionForm.tsx:101` hiển thị `formatNutritionNumber(5000)` = **"5.000"** (kiểu Việt Nam, dấu chấm hàng nghìn). Người dùng gõ "1.500" (ý 1500 g) → gửi **1,5 g**. Hiện không ra số sai (mọi món chưa chính thức); khi có món chính thức sẽ tính cho 1,5 g (UI có ghi "Khẩu phần: 1,5 g"). | helper text không nhóm hàng nghìn ("5000 g"); từ chối mẫu `^\d{1,3}(\.\d{3})+$` kèm câu "Không dùng dấu chấm ngăn cách hàng nghìn, hãy nhập 1500"; thêm test. |
| N2 | thấp | Nhãn "FDC"/"Mã FDC" ghi cứng, `source_id` sau này có thể khác. | để sau |
| N4 | thấp | Câu 401 nói "phiên đăng nhập" dù nutrition không gửi token. | để sau |
| N5 | thấp | Lỗi khi tải lại nền thay dữ liệu cũ bằng thông báo lỗi (trung thực). | chấp nhận |
| ~~N3~~ | rút lại | AI bắt buộc tham chiếu có `per_100g` không rỗng và nguồn `usable_for_values` → `reference_values_included=false` kèm `portions` không thể xảy ra. | không cần |

**Giới hạn test:** test UI là render SSR (`renderToStaticMarkup`), không có DOM: deep link/`replaceState`/cuộn, đếm ngược theo thời gian, mutation → kết quả chỉ được kiểm bằng E2E phiên 45 (bộ E2E không nằm trong repo).

**Kết luận:** #19 an toàn về contract và số liệu; **đề xuất sửa R1 + R2 trước khi merge (Q177)**, 1 commit `[fix]: thien handle duplicate recipe ingredients and thousand separators` trên `feat/ai-nutrition-n4-ui`. Merge vẫn chờ Q175.
**Chưa làm:** mở Vercel Preview `28052e0`; chạy lại UI/E2E; type-check/lint/build không chạy lại ở 46b (46a đã chạy).

## 5. Kiểm thử

| Lệnh (local, Node v26.14.0, npm 11.21.3, `wt-fe-ai-nutrition-n4` @ `28052e0`) | Kết quả |
|---|---|
| `npm test` (46a và 46b) | **173 pass / 0 fail**, 45 suite |
| `npm run type-check` (46a) | exit 0 |
| `npm run lint` (46a) | 0 error, 447 warning (16 ở file mới) |
| `npm run build` env như CI (46a) | OK; `/ai-nutri` 22.9 kB, first load 245 kB |
| CI GitHub #19 | 4 check pass (không chạy lại) |

Không chạy: E2E, Vercel Preview, production (Render chỉ GET).

## 6. Q163 — hướng dẫn từng bước (người dùng thao tác; Claude không deploy, không đặt biến)

### 6.1 Dữ kiện đã xác minh từ code (AI `main` `c0d8124`, BE `main` `9b494df`)

- **App Modal:** `modal_nutrition_app.py` → app **`gastrowise-ai-nutrition`**, function `fastapi_app` (`@modal.asgi_app()`), 512 MB, `scaledown_window=60` (tự về 0 khi rảnh), secret **`gastrowise-ai-nutrition-secrets`** chỉ cần `INTERNAL_AI_KEY`. Tách hẳn app nghiệp vụ A `gastrowise-ai` (`modal_app.py`).
- **Image:** `debian_slim` Python 3.12 + `requirements-nutrition.txt` (`fastapi==0.165.0`, `starlette==1.10.0`, `opentelemetry-api==1.45.3`, `pydantic==2.14.4`) + `nutrition_main.py` + `app/` + `data/nutrition/`. **Không dùng `Dockerfile`** (Dockerfile của repo là cho nghiệp vụ A). Chuỗi import chỉ cần 4 gói trên (module dùng PIL không bị import). Đường dẫn trong image là **tương đối** → phải chạy `modal deploy` **tại thư mục gốc** của checkout AI `main`.
- **Entrypoint:** `nutrition_main.py` (FastAPI); khi khởi động nạp và kiểm dataset (sai thì dừng). **Health:** `GET /` **không cần key** → `{"status":"GastroWise AI Nutrition Running","dishes":5,"ingredients":38,"recipe_provenance_verified":false}`. Route `/nutrition/*` cần header `X-Internal-AI-Key`: thiếu → 401, sai → 403, server chưa có key → 500.
- **Core (`nutrition-ai.config.ts`):**
  - `NUTRITION_AI_SERVICE_URL`: URL gốc của app Modal; http(s), không user/password, query, fragment; `/` cuối bị bỏ; Core tự ghép `/nutrition/...`.
  - `NUTRITION_INTERNAL_AI_KEY`: **đúng bằng** `INTERNAL_AI_KEY` trong secret Modal; **phải khác** `INTERNAL_AI_KEY` của Core (trùng → proxy tắt, 503). Core **không trim** → không được có dấu cách/xuống dòng.
  - `NUTRITION_AI_TIMEOUT_MS`: tuỳ chọn, mặc định 10000 (1000–25000). Không cần đặt.
  - Thiếu/sai biến: mọi route nutrition 503 ngay, log cảnh báo chỉ ghi tên biến. AI 401/403/5xx/timeout → Core 503; AI 404 "…: not in dataset" → Core 404; 404 khác (sai URL) → 503. Core không theo redirect.
- **Dataset:** 5 món (`pho_bo`, `goi_cuon` có tham chiếu FNDDS = `reference_proxy`; `banh_mi_thit`, `bun_thit_nuong`, `bot_chien` = `no_data`), 38 nguyên liệu, mọi công thức `pending_weighing` ⇒ không món nào chính thức (đúng thiết kế).

### 6.2 Các bước

**Bước 0 — checkout đúng AI `main` (không tạo nhánh).** Clone AI đã có commit `c0d8124`:
```
git -C /Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI worktree add --detach /Users/thin/Developer/Gastrowise/wt-ai-nutrition-deploy c0d8124
cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-deploy
git log -1 --format=%h      # c0d8124
git status --short          # rỗng
```
(Thay thế: `wt-ai-nutrition-n2b` có cây trùng `main`, nhưng là nhánh feature; nên dùng worktree detached ở trên.)

**Bước 1 — kiểm CLI và workspace (chỉ đọc):**
```
M=/Users/thin/Developer/Gastrowise/KLTN-123-GastroWise-AI/.venv/bin/modal
$M profile current          # đúng workspace của dự án
$M app list                 # có gastrowise-ai (A); chưa có gastrowise-ai-nutrition
$M secret list              # chưa có gastrowise-ai-nutrition-secrets
```

**Bước 2 — tạo key mới, không in ra màn hình:**
```
mkdir -p ~/.config/gastrowise && chmod 700 ~/.config/gastrowise
( umask 077; python3 -c 'import secrets; print("INTERNAL_AI_KEY=" + secrets.token_urlsafe(48))' > ~/.config/gastrowise/nutrition-ai-key.env )
ls -l ~/.config/gastrowise/nutrition-ai-key.env     # -rw------- ; KHÔNG cat file
```

**Bước 3 — tạo secret Modal từ file (key không vào lịch sử shell):**
```
$M secret create gastrowise-ai-nutrition-secrets --from-dotenv ~/.config/gastrowise/nutrition-ai-key.env
$M secret list              # thấy gastrowise-ai-nutrition-secrets
```
Không sửa secret của app A.

**Bước 4 — deploy (tại thư mục gốc checkout bước 0):**
```
cd /Users/thin/Developer/Gastrowise/wt-ai-nutrition-deploy
$M deploy modal_nutrition_app.py
```
Output có dòng web function `fastapi_app` kèm URL `https://….modal.run` → **đó là giá trị `NUTRITION_AI_SERVICE_URL`** (chép nguyên, không đoán, không thêm `/nutrition`).

**Bước 5 — kiểm app Modal (không cần key):**
```
U='https://<URL từ bước 4>'
curl -s --max-time 90 "$U/"                                        # status Running, dishes 5, ingredients 38
curl -s -o /dev/null -w "%{http_code}\n" "$U/nutrition/dishes"     # 401 = key đang được bắt buộc
```

**Bước 6 — Render Core** (Dashboard → service Core `gastrowise-core` → Environment):
1. Thêm `NUTRITION_AI_SERVICE_URL` = URL bước 4.
2. Thêm `NUTRITION_INTERNAL_AI_KEY`: chép key vào clipboard mà không in: `cut -d= -f2- ~/.config/gastrowise/nutrition-ai-key.env | tr -d '\n' | pbcopy` → dán vào ô Value → xoá clipboard `pbcopy < /dev/null`.
3. **Không sửa** `AI_SERVICE_URL`, `INTERNAL_AI_KEY` (nghiệp vụ A).
4. Lưu và deploy lại (chọn lưu + deploy; không cần rebuild vì code không đổi). Chờ trạng thái Live. Log không còn dòng "AI Nutrition proxy disabled".

**Bước 7 — nghiệm thu (chỉ GET; Claude chạy được khi người dùng báo xong):**
```
C=https://gastrowise-core.onrender.com/api/v1/nutrition
curl -s -o /dev/null -w "%{http_code}\n" --max-time 90 "$C/dishes"                       # 200
curl -s "$C/dishes" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(len(d["dishes"]),{x["official"] for x in d["dishes"]})'   # 5 {False}
curl -s "$C/dishes/pho_bo" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["official"],d["nutrition"]["per_100g"],len(d["nutrition"]["blockers"])>0)'   # False None True
curl -s "$C/dishes/pho_bo?include_reference_values=true" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["reference_values_included"],bool(d["reference_notice"]))'   # True True
curl -s -o /dev/null -w "%{http_code}\n" "$C/dishes/com_tam"                            # 404
curl -s "$C/ingredients/beef_broth" | python3 -c 'import sys,json;print(json.load(sys.stdin)["official"])'   # False
curl -s -o /dev/null -w "%{http_code}\n" https://gastrowise-core.onrender.com/health     # 200
```
Đạt đủ → Q163 xong → theo Q175 người dùng có thể merge #19 (nên làm Q177 trước).

**Xử lý sự cố:**
- 503 tức thì (≈ 0.2 s): Core chưa nhận biến (chưa deploy lại, sai tên biến, URL có query/credential, key trùng `INTERNAL_AI_KEY`). Xem log Render dòng "AI Nutrition proxy disabled … <lý do>".
- 503 sau vài giây: Core gọi AI lỗi (key lệch → AI 403; URL sai → 404; Modal cold start quá 10 s). Log: "AI nutrition GET /nutrition/dishes failed: …". Kiểm lại bước 5 và key (không dấu cách).
- Modal `/` lỗi: `$M app logs gastrowise-ai-nutrition`.

**Rollback:** xoá 2 biến trên Render + deploy lại (về 503 như cũ) và/hoặc `$M app stop gastrowise-ai-nutrition`. #19 chưa merge nên người dùng cuối không thấy gì. Nghiệp vụ A không bị ảnh hưởng vì không đụng `gastrowise-ai`, `modal_app.py`, `AI_SERVICE_URL`, `INTERNAL_AI_KEY`.

**Sau khi xong:** giữ file key (0600) tới khi nghiệm thu đạt, rồi có thể xoá `rm ~/.config/gastrowise/nutrition-ai-key.env` (key đã nằm trong secret Modal và Render). Đổi key = tạo key mới, cập nhật cả 2 nơi. Có thể xoá worktree `wt-ai-nutrition-deploy` (`git -C …/KLTN-123-GastroWise-AI worktree remove …`).

## 7. File thay đổi trong phiên 46

- **Code:** không (BE, FE, Admin, Mobile, AI không đổi).
- **Docs** (1 commit trên `docs/m13-3-session-handoff`): mới `docs/development/handoffs/HANDOFF_SESSION_46.md`, `docs/session-logs/2026-12-13-SESSION-46-N4-REVIEW.md`; sửa `docs/development/handoffs/HANDOFF_SESSION.md`.
- **Không đụng:** Render, Modal, Vercel, Atlas, biến môi trường, container `gastrowise-*`. Bản sao bàn giao 46a chỉ nằm trong scratchpad (có thể mất).

## 8. Lỗi tồn tại và rủi ro

- 🟠 Q163 chưa làm → Render nutrition 503; #19 bị chặn merge (Q175).
- 🟡 R1, R2 trên #19 (mục 4) chờ Q177.
- 🟡 Chưa mở Vercel Preview; bộ E2E N4 không có trong repo.
- 🟡 Nguyên liệu món bị chặn chỉ hiện id (Q176, hoãn). `/ai-nutri` first load +29 kB.
- Cũ: Q161 chưa xác minh log (Q167); sao lưu fail; issue #60; 30 quán "(Demo)" công khai; credential trong `origin` 5 clone (Q6); card A hiện số ước tính (Q171).

## 9. Đã làm, chưa làm

**Xong (không làm lại):** F1 (#62); N0–N2b (AI #8–#11); N3a (BE #63); Q161 (BE #64); code N4 + E2E local + PR #19 (phiên 45); Q162/Q164/Q165/Q169/Q170–Q176; kiểm trạng thái + review #19 mức code + hướng dẫn Q163 (phiên 46).

**Chưa làm:** Q177 (sửa R1+R2, chờ người dùng); Q163 (người dùng) → GET 200 → merge #19 (người dùng, Q175) → kiểm Vercel Production; Vercel Preview/UI; Q167; N4b Mobile; Q176 (sau khi N4 ổn định); dữ liệu dinh dưỡng (Q148–Q156, Q159), N5/N6; hardening A (Q143/Q158); IPv6 (Q166); dọn worktree (Q144); sao lưu; issue #60; ẩn quán demo.

## 10. Tuyệt đối không

- Không merge #19 (người dùng merge, sau Q163 + GET 200); không deploy Modal/Render/Vercel/EAS; không đặt/sửa biến môi trường.
- Không mở rộng N4 (Q176); không làm lại N0–N3a, Q161, code N4.
- Nghiệp vụ A: không đổi `/predict-food`, `best.pt`, `main.py`, `modal_app.py`, `search-by-image`, luồng ảnh/card A (Q171).
- Client Nutrition: không dùng `axiosClient`/`axios.ts`, không thêm `Authorization`, không đổi timeout chung.
- Dữ liệu: không tự tính kcal/macros, không `null` → `0`, không nhân FNDDS, không bỏ nhãn "(không đầy đủ)", không dùng `SYNTHETIC_*` ngoài test, không đụng Atlas/production DB.
- Bảo mật: không in secret, key, URL remote có credential, mật khẩu demo; không ghi key vào Git/tài liệu; chỉ GET khi probe Render; không thử rate limit production.
- Git: add từng file; không `git stash` trần; không force push; không xoá `75760b9`, `f8400e2`; không đổi trạng thái Docs PR; không đụng container `gastrowise-*`.

## 11. Câu hỏi

| Câu | Nội dung | Đề xuất |
|---|---|---|
| **Q177** (cập nhật) | Sửa **R1** (trùng nguyên liệu trong công thức → trùng key/mục) và **R2** ("1.500" bị hiểu là 1,5 g) trên nhánh #19 trước khi merge? | **Có.** 1 commit `[fix]: thien ...`, thêm test, chạy lại test/type-check/lint/build, push (không force). N2/N4/N5 để sau. |
| Q163 | Người dùng deploy Modal nutrition + đặt 2 biến Render theo mục 6. | Làm theo mục 6.2, báo Claude để GET nghiệm thu. |
| Q167 | Thiếu 2 dòng log Q161 trên Render; Render có auto-deploy không? | |
| Q6 | Credential trong URL `origin` của 5 clone. | `git remote set-url` sang URL sạch + credential helper; thu hồi token cũ. |
| Còn mở | Q143, Q144, Q145, Q147–Q151, Q152b, Q154b, Q158, Q159, Q166, Q168; Q125–Q135 | |

## 12. Khôi phục và task phiên 47

### 12.1 Kiểm trước khi làm (GitHub thắng file này)
```
cd /Users/thin/Developer/Gastrowise
for r in AI Docs; do echo "$r $(gh api repos/thienthiencute/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r $(gh api repos/maanxx/KLTN-123-GastroWise-$r/commits/main --jq '.sha[0:7]')"; done
for r in BE FE Admin-FE Mobile; do echo "$r: $(gh pr list -R maanxx/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
for r in AI Docs; do echo "$r: $(gh pr list -R thienthiencute/KLTN-123-GastroWise-$r --state open --json number --jq 'map(.number)|join(",")')"; done
gh pr view 19 -R maanxx/KLTN-123-GastroWise-FE --json state,headRefOid,mergeStateStatus,reviews,mergedAt
gh api repos/maanxx/KLTN-123-GastroWise-FE/pulls/19/comments --jq 'length'
git -C wt-fe-ai-nutrition-n4 status --short; git -C wt-fe-ai-nutrition-n4 log --oneline -2
git ls-remote https://github.com/thienthiencute/KLTN-123-GastroWise-Docs.git refs/heads/docs/m13-3-session-handoff
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" --max-time 90 https://gastrowise-core.onrender.com/api/v1/nutrition/dishes   # 503 nhanh = thiếu biến; 200 = Q163 xong
```
Mong đợi: mains như mục 2; PR mở FE #19 + Docs #4–#8; #19 head `28052e0`; Docs #5 head = commit bàn giao phiên 46; Render nutrition 503.

### 12.2 Task tiếp theo (theo thứ tự)
1. **Nếu người dùng chọn Q177 = có:** trong `wt-fe-ai-nutrition-n4` (nhánh `feat/ai-nutrition-n4-ui`) sửa R1 + R2 theo mục 4, thêm test; chạy `npm test`, `npm run type-check`, `npm run lint`, `npm run build` (env CI: `CI=true NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:8080/api/v1 API_GATEWAY_INTERNAL_URL=http://127.0.0.1:8080/api/v1`); commit `[fix]: thien ...`; push `https://github.com/maanxx/KLTN-123-GastroWise-FE.git` (không force); kiểm `git ls-remote` + CI; không merge.
2. **Nếu #19 có review mới:** sửa tương tự trên cùng nhánh.
3. **Q163 (người dùng, mục 6.2):** khi người dùng báo xong, Claude chạy bước 7 (chỉ GET) và báo kết quả.
4. **GET 200 đạt:** báo người dùng có thể merge #19 (Q175). Sau merge: kiểm Vercel Production (deployments API), GET `/ai-nutri` production, cập nhật Docs.
5. Sau khi N4 ổn định: lập kế hoạch Q176 (AI + BE danh sách nguyên liệu) hoặc N4b Mobile; chờ duyệt rồi mới code.

**Prompt khôi phục phiên 47** (dán cho Claude Code hoặc ChatGPT):
> GASTROWISE — SESSION 47: RECOVER FROM SESSION 46.
>
> **Đọc:** `docs/development/handoffs/HANDOFF_SESSION_46.md` (nhánh `docs/m13-3-session-handoff`, Docs PR #5, worktree `/Users/thin/Developer/Gastrowise/wt-docs-m13-3`), rồi `HANDOFF_SESSION.md` (mục 17–18) và log `docs/session-logs/2026-12-13-SESSION-46-N4-REVIEW.md`.
>
> **Kiểm thực tế (mục 12.1), không mặc định SHA trong bàn giao còn đúng:** 6 repo (lúc bàn giao BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`); FE PR #19 (`feat/ai-nutrition-n4-ui`, head `28052e0`): còn mở/đã merge, review mới; Docs #5 head; Render `/api/v1/nutrition/dishes` (503 = thiếu biến, 200 = Q163 xong; chỉ GET).
>
> **Đã xong, không làm lại:** N0–N3a, Q161, code N4 (PR #19), review #19 mức code (phiên 46), hướng dẫn Q163 (mục 6); quyết định Q162, Q164, Q165, Q169a/b, Q170–Q176.
>
> **Quyết định của tôi cho phiên 47:** Q177 (sửa R1 + R2 trên #19): <có/không>. Q163: <chưa làm / đã làm xong lúc ...>.
>
> **Việc:** theo mục 12.2. Báo cáo trước khi thay đổi: SHA 6 repo, trạng thái #19, Render nutrition, những việc chờ tôi.
>
> **Không:** merge PR, deploy Modal/Render/Vercel, đổi biến môi trường, đụng Atlas/production data, ảnh hưởng nghiệp vụ A, force push, xoá commit chỉ có ở local, tạo nhánh khi chưa cần. Không in secret, key, URL remote hay mật khẩu demo. Cuối phiên: cập nhật `HANDOFF_SESSION.md`, tạo `HANDOFF_SESSION_47.md` + log, push Docs (không force), xác nhận local == GitHub.
