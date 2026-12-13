# Nhật ký phiên 2026-12-05/06 — AI Integration Stability & API Repair

Phiên 5. Người dùng dừng giữa chừng để bàn giao. Đánh giá: **PARTIAL**. Có code BE commit ở local, **chưa push, chưa có PR**. Chưa có thay đổi ở AI, FE, Mobile, Admin.

## Mục tiêu
Audit và sửa lỗi tích hợp AI (Weather, Copilot, Recommend, Predict Food) trên BE, AI, Web, Admin và Mobile. Yêu cầu đầy đủ nằm ở mục "Task hiện tại" trong `docs/development/handoffs/HANDOFF_SESSION.md`.

## Đã làm
1. **Khôi phục ngữ cảnh** (chỉ đọc). GitHub khớp với handoff phiên 4. Phát hiện mới: lần CI đỏ trên BE `main` (`b7b16c4`) là workflow **Scheduled MongoDB Encrypted Backup**, lỗi `Missing required environment variable BACKUP_MONGO_URI`. Workflow này fail mọi lần chạy từ 2026-11-30.
2. **Tạo worktree detached từ `origin/main`:** `wt-ai-ai-fix`, `wt-be-ai-fix`, `wt-fe-ai-fix`, `wt-mobile-ai-fix`, `wt-admin-ai-fix` (trong `GastroWise/`). Đã prune hai worktree `prunable` cũ trong scratchpad (AI, FE).
3. **Audit luồng gọi** client → gateway → core → AI cho 4 nghiệp vụ (bảng endpoint ở handoff mục 7).
4. **Probe thực tế trên stack local `gastrowise-*`** của người dùng, qua gateway `127.0.0.1:8080`. Chỉ gửi request, không restart hay sửa container. Kết quả ở mục "Bằng chứng".
5. **Thử probe backend deploy** (`api-gastrowise.onrender.com`): bị auto-mode **từ chối quyền**, không thử lại. Môi trường deploy **chưa kiểm chứng**.
6. **So sánh gói giữa lần CI AI xanh (main, 2026-12-02) và lần đỏ (PR #6)**, lấy từ log GitHub Actions.
7. **Tái hiện AI bằng Python 3.12** (máy chỉ có 3.9): dựng container tạm `gw-aifix-py312`. Lần cài quá 10 phút. Container **đã bị gỡ khi bàn giao, trước khi chạy test**, nên **chưa tái hiện được lỗi AI ở local**. Volume `gw-aifix-pipcache` vẫn giữ (pip cache, không chứa secret).
8. **Sửa BE** trên nhánh `fix/ai-integration-stability` (worktree `wt-be-ai-fix`), commit local `6b5e87c`, **chưa push**:
   - Thêm `apps/core-service/src/restaurants/ai-integration.util.ts`: bảng timeout, kiểm tra MIME ảnh, ánh xạ lỗi upstream → 400/503, mô tả lỗi để log mà không có header.
   - `search-by-image`: thiếu file hoặc sai định dạng → 400. AI 400/413/415/422 → 400. Timeout, mất kết nối, 5xx, 401/403 → 503. Timeout 20 giây, multer 8 MB (vượt → 413). Trả thêm `confidence`, `isConfident`, `nutrition`. Bỏ `console.log` in URL.
   - `weather-recommend`: lat/lon sai hoặc chỉ có một trong hai → 400. Timeout 8 giây. AI lỗi → 503, **không còn trả thời tiết bịa 28°C với HTTP 200**.
   - `recommended`: ngữ cảnh thời tiết thành tùy chọn (timeout 4 giây, lỗi thì bỏ qua thay vì mặc định `cool`/28). Fallback **không còn gán `aiScore: 0.85`, `tasteScore: 0.8` giả**. Thêm `degraded: true`, `fallbackSource: 'nearby' | 'top_rated'`.
   - `chat` (Copilot): bỏ kết quả AI không khớp quán công khai (trước đây trả nguyên bản ghi thô của AI). Fallback thêm `degraded: true`.
   - Cập nhật 2 test cũ trong `restaurants.service.spec.ts` theo contract mới (thêm `mimetype`; thiếu file → `BadRequestException`). Không xoá hay tắt test nào.
9. Đang viết spec mới `restaurants.ai-integration.spec.ts` thì người dùng dừng. **File chưa được tạo.**

## Bằng chứng

**Probe stack local** (image build 2026-11-29 từ các clone chính, không phải `main` hiện tại):

| Request | Kết quả |
|---|---|
| `GET /api/v1/restaurants/weather-recommend` (có và không có lat/lon) | 200, khoảng 0,7 giây, thời tiết thật (27°C, code 3) |
| `GET /api/v1/restaurants/recommended?lat&lon&limit=3` | 200, `isColdStart: true` |
| `GET /api/v1/recommendations/food?limit=3` | 200 |
| `POST /restaurants/chat`, payload kiểu Admin, Web (lat rỗng) và Mobile (lat chuỗi) | 201, intent `search_food`, `find_nearby`, `plan_journey` |
| `POST /restaurants/chat` với lat là số | 400 `userLat must be a string` (không client nào gửi số) |
| `POST /restaurants/search-by-image` với ảnh jpg thật | 201, `detectedFood: "Phở"`. Key trả về: `data, detectedFood, englishName, similarDishes, total, touristGuide`, **không có `food_name`, `confidence`** |
| `search-by-image` không có file | **201** `{"data":[],"message":"Lỗi xử lý hình ảnh"}` |
| `search-by-image` file rác | **201** cùng body, sau 14,7 giây. Log core: `Request failed with status code 500` từ AI |

Log của container `gastrowise-ai-service` dừng ghi từ 11:05 (Docker Desktop), nên không dùng làm bằng chứng được.

**So sánh gói CI AI** (run `main` 2026-12-02 xanh, so với run PR #6 47398774700 đỏ): `fastapi 0.165.0→0.165.1`, `opentelemetry-api 1.45.3→1.46.0`, `httpx2`/`httpcore2 2.17→2.18`, `huggingface-hub 2.5→2.6`, `transformers 5.25→5.26`, `ultralytics 8.4.225→8.4.227`, `ultralytics-platform 0.1.127→0.1.135`, `idna 3.20→3.21`, `regex 2026.11.30→2026.12.2`. Lỗi trên CI: `TypeError: get_logger() takes 1 positional argument but 3 positional arguments (and 1 keyword-only argument) were given` tại `fastapi/telemetry/_asgi.py`, nên `GET /` và `/openapi.json` trả 500. App không tự import opentelemetry. **Chưa cô lập được gói gây lỗi.**

**Test BE sau khi sửa** (`wt-be-ai-fix`, commit `6b5e87c`):
- `npx tsc -p tsconfig.build.json --noEmit`: sạch.
- `npx jest apps/core-service/src/restaurants`: **10 suites / 99 tests pass**. Trước khi cập nhật 2 test cũ: 2 fail, do test mô tả hành vi cũ.
- `npx eslint` trên file mới: không báo lỗi.
- **Chưa chạy:** `npx jest apps libs` toàn bộ, spec mới cho các nhánh lỗi, E2E qua gateway với code mới, CI.

## Thất bại và sự cố
- Vòng lặp `for p in "A b"` trong zsh không tách từ, nên lần tạo worktree đầu thất bại. Đã sửa bằng `pair=A:b`.
- Probe backend deploy bị từ chối quyền. Không thử cách khác.
- Lần cài pip trong container Python 3.12 chậm (torch CPU, transformers). Lệnh chờ hết thời gian 600 giây. Container bị gỡ khi bàn giao.
- `gh api ... --jq .sha[0:7]` lỗi do zsh glob; đã sửa bằng cách đặt trong dấu nháy.

## Trạng thái máy local
- Commit local chưa push: BE `fix/ai-integration-stability` `6b5e87c` (worktree `wt-be-ai-fix`, `node_modules` là symlink sang clone BE chính, đã được gitignore).
- Worktree detached, sạch: `wt-ai-ai-fix` (`3f56549`), `wt-fe-ai-fix` (`a106c33`), `wt-mobile-ai-fix` (`16144fe`), `wt-admin-ai-fix` (`ae89789`).
- Không đụng container `gastrowise-*`. Không kết nối Atlas hay production DB. Không ghi secret vào file nào.
- Remote `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI) vẫn chứa token GitHub dạng plaintext. **Cần thu hồi.**

## Dang dở
Xem handoff mục 17.

---

# Phiên 6 (2026-12-06): Phase A, hoàn tất BE

Đánh giá phase: **XONG, chờ review** ([BE PR #51](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/51)). Task tổng thể vẫn PARTIAL.

## Khôi phục
- GitHub khớp với handoff phiên 5: `main` các repo không đổi, không PR mới; Docs #4, #5 mở; AI #6 draft, 4 check đỏ.
- Worktree `wt-be-ai-fix` còn `6b5e87c`, sạch. Các worktree `*-ai-fix` khác detached ở `origin/main`, sạch.
- Stack `gastrowise-*` được khởi động lại lúc 22:37 ngày 05/12 (Docker Desktop), vẫn image ngày 29/11. Không đụng tới.

## Đã làm
1. Đọc lại diff `6b5e87c`. Đọc code client trên `main`:
   - Web: weather card `catch` rồi giữ card mặc định (F8); `RestaurantList`/`SearchFilterBar` `catch` rồi hiện toast; `ImageSearchModal` đọc sai key (F3).
   - Mobile: weather `catch` thì ẩn card; badge "Hợp gu" chỉ hiện khi có `tasteScore`.
   - Admin: chỉ dùng chat.
   - Kết luận: giữ status 400/413/503, vì chúng đúng với lỗi thực tế và mọi client đều xử lý được.
2. Viết `restaurants.ai-integration.spec.ts` (38 test):
   - tầng service: mock `HttpService` với lỗi kiểu axios (status/code);
   - tầng HTTP: controller thật + supertest, kiểm tra multer sai MIME → 400 và > 8 MB → 413.
3. Kiểm tra spec có tác dụng: tạm đặt service và controller về bản `ab5daaf`, chạy spec thì **33/38 fail**; sau đó khôi phục từ bản sao lưu, diff xác nhận đã khôi phục đúng.
4. Thêm type `AiPredictFoodResponse`, `AiWeatherResponse` thay cho `any`; bỏ biến `aiBaseUrl` thừa trong `chatWithAI`.
5. E2E local, không đụng stack `gastrowise-*`:
   - core build từ nhánh (port 3111) và từ `ab5daaf` (port 3112, lấy bằng `git archive` vào scratchpad);
   - MongoDB test `gw-m13-3-e2e-mongo` (port 27117), 2 DB mới chỉ insert: 1 quán mở, 1 quán đóng, 1 quán cách ly;
   - AI giả lập `stub-ai.mjs` (port 5199), kiểm tra khóa nội bộ như AI thật;
   - secret ngẫu nhiên dùng một lần, quyền 600, không in ra.
6. Commit `ffc9b55` phía trên `6b5e87c` (không amend). Push qua URL sạch, credential từ `gh`. Mở PR #51, base `main`.

## Bằng chứng E2E (core `main` → core nhánh mới)
| Case | `main` | Nhánh mới |
|---|---|---|
| P2 không gửi file | 201 `Lỗi xử lý hình ảnh` | 400 |
| P3 gửi PDF | 201, PDF được chuyển sang AI | 400, không gọi AI |
| P4 ảnh 9 MB | 201, ảnh được chuyển sang AI | 413, không gọi AI |
| P5 AI không nhận diện được | 201 `{data:[],message}` | 201 `detectedFood:null, isConfident:false, confidence:0.18` |
| P6/P7/P9 AI 422/500/401 | 201 `Lỗi xử lý hình ảnh` | 400 / 503 / 503 |
| P8 AI treo | không phản hồi sau 40 giây | 503 sau 20,0 giây |
| P1 thành công | 201 | 201, có thêm `confidence:0.93`, `nutrition` |
| W3/W4 `lat=abc` / chỉ có lat | 200, AI vẫn được gọi | 400, không gọi AI |
| W5 AI 500 | **200, 28°C "Trời nắng mát" (bịa)** | 503 |
| W6 AI treo | không phản hồi sau 40 giây | 503 sau 8,0 giây |
| W7 AI thiếu `weather` | 200, không có thời tiết | 503 |
| W1/W2 AI OK | 200, chỉ quán mở | 200, chỉ quán mở |
| R1 AI OK | 200, chỉ quán mở, `aiScore 0.88` | giống `main` |
| R2 weather 500, hybrid OK | hybrid nhận `weather_type`/`temperature` mặc định | hybrid được gọi không kèm weather |
| R3/R5 hybrid 500/treo (có tọa độ) | 200, `aiScore 0.85`/`tasteScore 0.8` giả | 200, `degraded`, `fallbackSource:nearby`, không có điểm |
| R4 hybrid 500 (không tọa độ) | 200, điểm giả | 200, `degraded`, `top_rated`, chỉ quán công khai |
| C1/C4 AI trả quán đóng + cách ly | **201, lộ 2 quán không công khai** (tái hiện F7) | 201, chỉ quán mở |
| C2/C3 AI 500/treo | 201 fallback | 201 fallback, `degraded:true` (treo: 5,0 giây) |

- Mọi lời gọi sang AI đều gửi đúng khóa (`keyOk=true`).
- Grep log core mới, core base và log AI giả lập bằng giá trị khóa: 0 lần xuất hiện.
- C4 (Bearer giả): chat vẫn chạy ở chế độ ẩn danh, đúng với hành vi optional-auth hiện có.

## Test
- `npx tsc -p tsconfig.build.json --noEmit`: sạch.
- `npx jest apps libs`: 53 suites / 507 tests pass. Module restaurants: 11 suites / 137 tests.
- ESLint: 2 file mới sạch; `restaurants.service.ts` 509 → 477 lỗi. 10 lỗi prettier trong file này có sẵn từ `main`.
- CI PR #51: 4/4 check pass (Build, Typecheck, Lint & Test; Python syntax check), mergeable.

## Sự cố
- `prettier --write` trên cả `restaurants.service.ts` định dạng lại 9 đoạn không liên quan, vì file trên `main` chưa theo prettier. Đã khôi phục file về HEAD rồi áp dụng lại đúng các thay đổi chủ động.
- Formatter kết quả viết bằng f-string có `\`, lỗi trên Python 3.9. Đã chuyển sang file `fmt.py`.
- **Credential:** `git fetch --all` ở bước khôi phục chạy qua `origin`, nên đã ngầm dùng credential nhúng của 5 clone (chỉ đọc). Sau khi nhận ra, push dùng URL sạch với `gh`.

## Chưa kiểm thử
E2E với AI thật (chờ Phase B), qua nginx gateway, deploy Render/Modal, UI Web/Mobile.

## Rủi ro còn lại
- Không có tọa độ thì recommend vẫn gọi weather không GPS. AI dùng vị trí mặc định, đây là hành vi có từ trước, không đổi.
- `6b5e87c` còn chữ "WIP, not pushed" trong message.
- Web vẫn hiện thời tiết hardcode khi nhận 503, cho tới khi xong Phase C.

## Bàn giao cuối phiên 6
- Audit lại qua URL sạch: `main` các repo không đổi (BE `ab5daaf`, FE `a106c33`, Admin `ae89789`, Mobile `16144fe`, AI `3f56549`, Docs `74d7ea5`). 6 clone chính sạch, không có commit chưa push. Mọi worktree sạch. Nhánh BE trên remote bằng `ffc9b55`.
- PR: BE #51 mở, CI xanh, chưa có review. AI #6 draft, CI đỏ. Docs #4, #5 mở.
- Người dùng dừng sau Phase A. Phase B, C, D **chưa bắt đầu**; chưa có worktree hay nhánh nào cho chúng.
- Còn lại ở máy local (ngoài repo, không commit):
  - `GastroWise/ai-fix-e2e/`: script E2E, `core.env` (secret tạm), log, `results.jsonl`;
  - `gw-m13-3-e2e-mongo`: đã dừng; giữ DB `gw_aifix_e2e_new`, `gw_aifix_e2e_base`;
  - bản base trong scratchpad (có thể mất khi khởi động lại máy).

---

# Phiên 7 (2026-12-06): Phase B, ghim dependency AI

## Khôi phục
- Qua `gh api`: BE #51 **đã được người dùng merge** 2026-12-05 17:30 UTC (`main` = `b116ca4`, Backend CI xanh). Handoff phiên 6 vẫn ghi "mở". `main` các repo khác không đổi. Mọi clone và worktree sạch.
- AI #6 vẫn draft, CI đỏ. Docs #4, #5 mở.

## Đã làm
1. Tải log Actions của run xanh `main` (46852266470, 2026-12-02) và run đỏ #6 (47398774700, 2026-12-04). Diff "Successfully installed": 9 gói lệch: fastapi 0.165.0→0.165.1, opentelemetry-api 1.45.3→1.46.0, transformers 5.25.0→5.26.0, ultralytics 8.4.225→8.4.227, huggingface-hub, httpx2/httpcore2, idna, regex, ultralytics-platform. Job quality của run đỏ: 33 test, 20 fail, 2 error. Job smoke: `GET /` 500, `TypeError get_logger()` trong `fastapi/telemetry/_asgi.py:332`.
2. Container `gw-aipin-py` (`python:3.12-slim`, worktree mount read-only, pip cache `gw-aifix-pipcache`). Cài như CI, không ghim. Hôm nay bản mới nhất là fastapi **0.165.2** + otel-api **1.46.1**: mọi bước CI và smoke **pass**, tức upstream đã tự sửa.
3. Ma trận `pip install --no-deps fastapi==X opentelemetry-api==Y` (9 tổ hợp): chỉ 0.165.0/0.165.1 × 1.46.0 lỗi. In `inspect.signature(get_logger)`: 1.46.0 keyword-only, 1.45.3 và 1.46.1 nhận tham số vị trí. Ràng buộc của fastapi là `opentelemetry-api>=1.44.0`.
4. Ghim theo run xanh `main` (bảng ở handoff mục 5.4). Ghim thêm opentelemetry-api, starlette, numpy, torchvision. Ghim bước cài torch CPU của CI.
5. Venv sạch, cài đúng lệnh workflow mới: không tải lại torch từ PyPI; `pip check` sạch. Syntax, ruff fatal, 28 + 10 + 24 test OK; smoke với `mongo:7.0` cô lập (`--network container:gw-aipin-py`) PASSED. `pip install --dry-run -r requirements.txt` từ PyPI mặc định resolve đúng bản ghim.
6. Commit `fe5817c` `[feat]: thien pin ai service dependencies to fix ci`, push qua `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git`. Mở **PR #7** (không dùng #6: #6 là thay đổi nghiệp vụ M13.3 A8, và từ phiên 4 đã quyết định sửa CI bằng PR riêng).
7. CI PR #7: push run 47549492284 và PR run 47549525000 đều **4/4 pass**. Log xác nhận cài fastapi 0.165.0, opentelemetry-api 1.45.3, starlette 1.10.0, torch 2.15.0+cpu, torchvision 0.29.2+cpu.
8. Gỡ container `gw-aipin-py`, `gw-aipin-mongo`. Giữ volume `gw-aifix-pipcache`. Không đụng `gastrowise-*`, Atlas, Render, Modal.

## Chưa kiểm chứng
- Build Docker image AI thật, deploy Modal (deploy hiện tại có thể đã build với bộ gói bất kỳ: chưa kiểm tra vì không được gọi Modal).
- CI của #6 sau khi merge `main`.

## Rủi ro còn lại
- 6 gói gián tiếp vẫn trôi (handoff mục 5.4). Một lock/constraints đầy đủ sẽ triệt để hơn, nhưng cần đổi lệnh cài ở CI, Dockerfile và Modal: để người dùng quyết định.
- Ghim cũ hơn bản mới nhất: fastapi 0.165.0 thay vì 0.165.2. Muốn nâng cấp sau này phải nâng theo bộ và có CI chứng minh.

## Bàn giao cuối phiên 7
- AI `fix/ai-ci-pin-dependencies` = `fe5817c` trên remote, PR #7 mở, CI xanh, chưa merge.
- Tiếp theo: người dùng review/merge #7 → cập nhật #6 → Phase C (Web FE `fix/ai-integration-ui`).

## Audit bàn giao cuối phiên 7
- Qua `gh api` (không dùng `origin` có token): `main` BE `b116ca4`, FE `a106c33`, Admin `ae89789`, Mobile `16144fe`, AI `3f56549`, Docs `74d7ea5`. PR mở: AI #7 (`fe5817c`, 4/4 pass, chưa review), AI #6 (draft), Docs #4, #5.
- 6 clone chính: nhánh hiện tại trùng commit remote, sạch. 8 worktree sạch. Không có thay đổi chưa commit hay chưa push.
- Container tạm của phiên 7 đã gỡ. Còn `gw-m13-3-e2e-mongo` (dừng) và volume `gw-aifix-pipcache`. Stack `gastrowise-*` vẫn chạy, không đụng.
- Phân loại: task PARTIAL; Phase A PASS (merged); Phase B PASS WITH CONDITIONS (chưa merge, chưa build Docker thật, chưa deploy Modal).
- Thất bại nhỏ trong phiên: `grep --include=*.py` lỗi glob của zsh, chuyển sang `git grep`. Không có sự cố nào khác.

---

# Phiên 8 (2026-12-06): Phase C, Web FE

## Khôi phục
- Qua `gh api`: AI #7 **đã được người dùng merge** 2026-12-05 17:54 UTC (AI `main` = `9932854`, CI xanh run 47550538353). Handoff phiên 7 vẫn ghi "mở". `main` các repo khác không đổi. Mọi clone và worktree sạch.
- AI #6 draft, CI đỏ, đi trước `main` 1 commit và sau 2 commit. Docs #4, #5 mở.
- BE `main` `b116ca4` so với `ffc9b55`: chỉ thêm merge commit, không đổi file. Contract đọc từ `wt-be-ai-fix`.
- Phát hiện thêm: `.agents/AGENTS.md` của FE yêu cầu đọc `docs/01…08`, nhưng thư mục này không tồn tại trong repo FE.

## Đã làm
1. Người dùng giao Phase C, phạm vi chỉ F3, F4, F8. Kiểm tra lại điều kiện: #7 MERGED.
2. Worktree `wt-fe-ai-fix`: tạo nhánh `fix/ai-integration-ui` từ `a106c33`, chạy `npm ci`.
3. Viết `src/lib/api/aiIntegration.ts` (parser + phân loại lỗi + kiểm tra file) và sửa 3 component (bảng ở handoff mục 5.5). 22 test `node:test` mới.
4. Kiểm thử: type-check sạch; `npm test` 29/29; lint 0 error, warning từ 463 (đo trên worktree tạm của `a106c33`, đã gỡ) xuống 445; `npm run build` pass với env CI.
5. UI E2E thật: chạy lại stack riêng của phiên 6 (`docker start gw-m13-3-e2e-mongo`, AI giả lập 5199, `core.sh new gw_aifix_e2e_new 3111`), FE production build trỏ `127.0.0.1:3111`, `next start` port 3000 (khớp `FRONTEND_URL` CORS của core). `playwright-core` cài trong scratchpad, Edge headless. **44/44 pass**, xem lại ảnh chụp desktop/mobile. Sau lần chạy đầu: chỉnh modal để không toast "thành công" khi `isConfident=false`, rồi chạy lại toàn bộ kiểm thử (vẫn 44/44).
6. Commit `de1b52b` `[feat]: thien fix ai integration ui states`, push qua `https://github.com/maanxx/KLTN-123-GastroWise-FE.git` (không dùng `origin` có token). Mở **FE PR #16**. CI: push run 47552061740, PR run 47552103132 đều pass; Vercel preview build tự động pass.
7. Dọn dẹp: dừng FE, core, AI giả lập; `docker stop gw-m13-3-e2e-mongo`. Không đụng `gastrowise-*`, Atlas, Render, Modal.

## Sự cố
- W5 fail ở lần chạy đầu: assertion "không có chữ Hồ Chí Minh" bắt nhầm địa chỉ ở footer. Đã giới hạn assertion vào nhãn của card; component vốn đúng.
- `NEXT_PUBLIC_API_GATEWAY_URL` được nhúng lúc build, nên phải build lại với URL core E2E trước khi chạy UI.
- `git fetch` nhánh Docs bị auto-mode chặn; đã xác minh head bằng `gh api` thay thế.

## Chưa kiểm chứng
AI thật qua nginx gateway (Phase D), Safari/iOS, bản deploy. Các component Web khác (`RestaurantList`, `SearchFilterBar`, `GastroBotWidget`, `searchRestaurantsByImage` trong `axios.ts`) nằm ngoài phạm vi người dùng giao, nên chưa rà.

## Bàn giao cuối phiên 8
- FE `fix/ai-integration-ui` = `de1b52b` trên remote, PR #16 mở, CI xanh, chưa review.
- Tiếp theo: người dùng review/merge #16 → Việc 4 (AI #6) → Phase D.

## Audit bàn giao cuối phiên 8
- Qua `gh api` (không dùng `origin` có token): `main` BE `b116ca4`, FE **`d61ae37`** (người dùng merge FE #16 lúc 18:17 UTC; merge commit không đổi file so với `de1b52b`; CI `main` run 47552774266 xanh), Admin `ae89789`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5`.
- PR mở: AI #6 (draft, `bdc21f8`, CI đỏ), Docs #4 (`8258316`), Docs #5 (nhánh handoff). Không có review chính thức nào; FE #16 chỉ có comment của Vercel bot.
- 6 clone chính sạch, nhánh không đổi. 8 worktree sạch; `wt-fe-ai-fix` ở `de1b52b` (đã merge). Không có commit chưa push.
- Container: `gw-m13-3-e2e-mongo` dừng (Claude dừng sau E2E). **Cả 5 container `gastrowise-*` dừng lúc 18:23 UTC**, core/planning exit 137, không OOM. Không phải do Claude; không khởi động lại.
- Phân loại: task tổng PARTIAL; Phase A PASS (merged); Phase B, C PASS WITH CONDITIONS (merged; chưa kiểm chứng với AI thật và deploy).
- File local ngoài repo: `ai-fix-e2e/` (có `core.env` chứa secret ngẫu nhiên chỉ dùng cho E2E local, quyền 600; `stub-ai.mjs` có 2 mode mới); script UI E2E và ảnh chụp trong scratchpad phiên 8 (có thể mất).
