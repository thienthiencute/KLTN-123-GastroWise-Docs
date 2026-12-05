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
