# GastroWise — Bàn giao phiên làm việc

Cập nhật: 2026-12-06 (cuối phiên 8, audit bàn giao sau khi FE #16 merge).

**Task hiện tại:** AI Integration Stability & API Repair (Weather, Copilot, Recommend, Predict Food). Đánh giá: **PARTIAL**. Phase A (BE) xong và **đã merge** ([BE PR #51](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/51), `main` = `b116ca4`). Phase B (AI CI) xong và **đã merge** ([AI PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/7), `main` = `9932854`). Phase C (Web FE) xong và **đã merge** ([FE PR #16](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/16), `main` = `d61ae37`). Phase D (integration với AI thật) chưa làm.

**Milestone trước:** M13.3 (Admin Data Quality). Admin FE #5 và BE #50 đã merge. AI #6 vẫn draft, CI đỏ.

| Phần | Trạng thái |
|---|---|
| BE sửa tích hợp AI | **Đã merge** 2026-12-05 (`b116ca4`): PR #51, nhánh `fix/ai-integration-stability` (`6b5e87c` + `ffc9b55`). Spec riêng 38 test, `jest apps libs` 507/507, E2E 25 case với AI giả lập |
| AI ghim dependency (sửa CI) | **Đã merge** 2026-12-05 17:54 UTC (`9932854`): PR #7. CI `main` xanh (run 47550538353) |
| Web FE (F3, F4, F8) | **Đã merge** 2026-12-05 18:17 UTC (`d61ae37`): PR #16, nhánh `fix/ai-integration-ui` (`de1b52b`). Unit test 29/29, UI E2E 44/44 với AI giả lập. CI `main` xanh (run 47552774266) |
| Mobile, Admin | Không thấy lỗi cần sửa; chỉ cần kiểm thử lại sau khi BE đổi status code |
| M13.3 Admin FE #5, BE #50 | Đã merge (`ae89789`, `ab5daaf`), CI `main` xanh |
| AI #6 (M13.3 A8) | Draft, CI đỏ vì dependency. #7 đã merge nên giờ có thể merge `main` vào nhánh (Việc 4) |

**Phân loại nghiệm thu (cuối phiên 8):**

| Hạng mục | Phân loại | Căn cứ |
|---|---|---|
| Task tổng "AI Integration Stability" | **PARTIAL** | A, B, C đã merge; D (AI thật, Mobile/Admin) chưa làm |
| Phase A (BE #51) | **PASS** (đã merge) | jest 507/507, spec 38/38, E2E 25 case với AI giả lập, CI xanh trên `main` |
| Phase B (AI #7) | **PASS WITH CONDITIONS** (đã merge) | CI xanh trên `main`. Điều kiện còn lại: chưa build Docker thật, chưa redeploy Modal |
| Phase C (FE #16) | **PASS WITH CONDITIONS** (đã merge) | type-check sạch, test 29/29, lint 0 error, build pass, UI E2E 44/44 (desktop + mobile), CI `main` xanh. Điều kiện còn lại: chưa thử với AI thật, chưa kiểm tra bản deploy (Phase D) |
| Phase D (integration, AI thật) | Chưa bắt đầu | |

GitHub là nguồn đúng nhất: kiểm tra PR và `main` trước khi tin file này. Nhật ký:
- `docs/session-logs/2026-12-06-AI-INTEGRATION.md` (phiên 5–8, bằng chứng chi tiết)
- `docs/session-logs/2026-12-05-M13.3.md` (phiên 1–4)

---

## 1. Tổng quan đồ án
GastroWise (KLTN nhóm 123): tìm quán ăn, gợi ý cá nhân hoá (Taste DNA, collaborative filtering, thời tiết), Copilot hội thoại, nhận diện món ăn qua ảnh, lập lộ trình ẩm thực tối ưu theo thời gian và ngân sách; có đánh giá cộng đồng và cổng quản trị.

## 2. Kiến trúc và repository

| Thành phần | Repo | Công nghệ |
|---|---|---|
| Core API | `maanxx/KLTN-123-GastroWise-BE`, `apps/core-service` | NestJS + Mongoose |
| Planning API | cùng repo, `apps/planning-service` | NestJS |
| Thư viện chung | cùng repo, `libs/shared` | TS |
| Admin portal | `maanxx/KLTN-123-GastroWise-Admin-FE` | Next.js 15, React 19 |
| Web người dùng | `maanxx/KLTN-123-GastroWise-FE` | Next.js 14 |
| Mobile | `maanxx/KLTN-123-GastroWise-Mobile` | Expo |
| AI | `thienthiencute/KLTN-123-GastroWise-AI` | FastAPI (YOLO, scikit-learn, transformers) |
| Docs | `thienthiencute/KLTN-123-GastroWise-Docs` | Markdown |

- Thư mục `GastroWise/` ở máy local là thư mục cha, **không phải** Git repo.
- Luồng gọi: client → nginx gateway `/api/v1` (proxy_read_timeout 30 giây, `client_max_body_size 10M`) → core-service → AI (`AI_SERVICE_URL`, header `X-Internal-AI-Key`).
- AI từ chối mọi request thiếu hoặc sai key (401/403). Nếu chưa cấu hình `INTERNAL_AI_KEY`, AI trả 500 (fail-closed).
- AI deploy bằng Modal (`modal_app.py`, thêm ngày 2026-12-02): `scaledown_window=60`, image cài từ `requirements.txt` không ghim phiên bản.
- Backend deploy trên Render (`api-gastrowise.onrender.com`, theo cấu hình FE).

## 3. Milestone hiện tại
Task "AI Integration Stability & API Repair", do người dùng giao trong phiên 5. Task này không nằm trong roadmap M13.0. Nó gần nhất với M13.2 (AI) cộng một phần M13.1 (fallback trung thực).

## 4. Mục tiêu task
Khôi phục hoạt động ổn định của Weather, Copilot, Recommend, Predict Food trên Web, Admin, Mobile. Yêu cầu:
- Sửa đúng nguyên nhân gốc. Không trả HTTP 200 cho request thất bại.
- Có timeout và xử lý lỗi nhất quán.
- Không log secret.
- Không đổi thuật toán hay trọng số khi chưa có bằng chứng.
- Không tắt test hay guard.
- Mỗi repo có thay đổi thì một branch và một PR riêng, ghi rõ thứ tự phụ thuộc. Không tự merge, không deploy.
- Bảng kết quả theo nghiệp vụ; không ghi PASS khi chưa chạy.

## 5. Đã hoàn thành

### 5.1 Phiên 5: audit (chi tiết ở session log)

| # | Lỗi | Bằng chứng | Trạng thái |
|---|---|---|---|
| F1 | AI `requirements.txt` không ghim phiên bản. Build mới cài `fastapi 0.165.1` + `opentelemetry-api 1.46.0` (và 7 gói khác), nên mọi request trả 500: `TypeError get_logger()` trong `fastapi/telemetry/_asgi.py`. Đây là nguyên nhân CI #6 đỏ | Log CI (danh sách gói xanh/đỏ) | **Chưa sửa**, chưa cô lập gói gây lỗi |
| F2 | BE `POST /restaurants/search-by-image` nuốt mọi lỗi và trả **201** `{data:[],message:'Lỗi xử lý hình ảnh'}`, kể cả khi thiếu file hoặc AI trả 500. Không có timeout | Probe local; E2E phiên 6 | **Đã sửa**, PR #51 |
| F3 | Web `ImageSearchModal.tsx` đọc `data.food_name`/`data.confidence`, nhưng BE trả `detectedFood`, nên modal **luôn báo lỗi** kể cả khi nhận diện đúng | Probe local (key response) + code | **Chưa sửa** (FE) |
| F4 | Web `app/(main)/ai-nutri/page.tsx`: khi lỗi hoặc không nhận diện được, hiển thị món giả "Phở Bò Tái Nạm" và dinh dưỡng mock | Code | **Chưa sửa** (FE) |
| F5 | BE `GET /restaurants/weather-recommend`: không có timeout. AI lỗi thì trả thời tiết bịa 28°C với 200. Lat/lon sai thành `NaN` rồi gửi sang AI | Code; E2E phiên 6 (W5: 200 + 28°C bịa) | **Đã sửa**, PR #51 |
| F6 | BE `GET /restaurants/recommended`: fallback gán `aiScore 0.85`/`tasteScore 0.8` giả, nên Mobile hiện "80% Hợp gu". Hàm này gọi weather nội bộ không timeout, và khi lỗi dùng mặc định `cool`/28 | Code (Mobile `(tabs)/index.tsx:331-347`); E2E phiên 6 (R3) | **Đã sửa**, PR #51 |
| F7 | BE `POST /restaurants/chat`: khi kết quả AI không khớp quán công khai, BE trả nguyên bản ghi thô của AI. AI `main` vẫn nạp cả quán pending/closed vì #6 chưa merge, nên đây là lỗ hổng hiển thị | Code; **E2E phiên 6 tái hiện được** (C1: `main` trả cả quán đóng và cách ly) | **Đã sửa**, PR #51 |
| F8 | Web `AiWeatherRecommendationCard.tsx`: trạng thái mặc định/fallback hardcode "Mưa rào nhẹ 24°C". Card còn hiển thị tên quán dưới nhãn "món" | Code | **Chưa sửa** (FE) |
| F9 | AI `weather_service.py`: gọi `requests.get` chặn (timeout 3 giây) bên trong handler async. Open-Meteo lỗi thì im lặng dùng 28°C, code 0 | Code | **Chưa sửa** (AI) |
| F10 | AI `predict-food`: ảnh hỏng trả 500 kèm `str(e)` thay vì 400 | Log core: AI 500 với file rác | **Chưa sửa** (AI); BE đã ánh xạ 5xx thành 503 |
| F11 | Modal `scaledown_window=60` gây cold start. Timeout của BE (recommend 2,5 giây, hybrid 3,5, copilot 5) có thể ngắn hơn thời gian cold start | Suy luận; deploy chưa probe được | Chưa xác minh |
| F12 | Workflow backup BE fail từ 2026-11-30: thiếu secret `BACKUP_MONGO_URI` | Log Actions | Cấu hình repo, người dùng tự xử lý |
| F13 | `route_optimizer.py` import `ortools`, nhưng `requirements.txt` không có gói này | Code | Chưa kiểm tra fallback |

**Đã xác nhận đang chạy được trên stack local `gastrowise-*`** (image build 2026-11-29, tức trước khi dependency lệch):
- weather-recommend: 200
- recommended: 200
- recommendations/food: 200
- chat: 201 với cả 3 kiểu payload của client
- search-by-image với ảnh thật: 201

Vì vậy lỗi người dùng gặp nhiều khả năng xuất hiện ở các bản build mới (Docker, Modal) do F1, cộng với các lỗi contract F2–F4. Đây là suy luận, chưa kiểm chứng trên deploy.

### 5.2 Phiên 6: Phase A (BE) hoàn tất
- Đọc lại diff `6b5e87c`, đánh giá ảnh hưởng client (Web, Mobile, Admin trên `main`): mọi nơi gọi đều `catch` lỗi; Mobile chỉ hiện "Hợp gu" khi có `tasteScore`. Giữ nguyên status 400/413/503.
- Commit `ffc9b55` (không amend `6b5e87c`):
  - spec `restaurants.ai-integration.spec.ts`, 38 test, có tầng HTTP thật cho multer 400/413. Trên code `main`, 33/38 test fail;
  - thêm type `AiPredictFoodResponse`/`AiWeatherResponse` thay cho `any`;
  - bỏ biến `aiBaseUrl` thừa.
- E2E local, so sánh core `main` và core nhánh mới với cùng MongoDB test và AI giả lập: 25 case. Bảng kết quả nằm trong PR #51 và session log.
- Push qua URL sạch `https://github.com/maanxx/...`, credential lấy từ `gh` (keyring), **không dùng token nhúng trong `origin`**. Mở PR #51.

### 5.4 Phiên 7: Phase B (AI CI) hoàn tất
**Nguyên nhân gốc (đã tái hiện bằng Python 3.12.16 trong `python:3.12-slim`):** `requirements.txt` không ghim phiên bản. `fastapi` chỉ yêu cầu `opentelemetry-api>=1.44.0`. **`opentelemetry-api 1.46.0`** đổi `get_logger()` thành `(name, *, version, schema_url, attributes, logger_provider)` (keyword-only). `fastapi` ≤ 0.165.1 gọi theo vị trí `get_logger("fastapi", __version__, provider, schema_url=...)` trong `fastapi/telemetry/_asgi.py:332`, nên mọi request ném `TypeError` và trả 500. `opentelemetry-api 1.46.1` đã trả lại tham số vị trí; `fastapi 0.165.2` đã đổi cách gọi.

Ma trận (TestClient, `GET /openapi.json` + `GET /`):

| fastapi \ otel-api | 1.45.3 | 1.46.0 | 1.46.1 |
|---|---|---|---|
| 0.165.0 | 200 | TypeError | 200 |
| 0.165.1 | 200 | TypeError | 200 |
| 0.165.2 | 200 | 200 | 200 |

Run đỏ của #6 (2026-12-04) cài 0.165.1 + 1.46.0. Run xanh `main` (2026-12-02, run 46852266470) cài 0.165.0 + 1.45.3.

**Thay đổi (commit `fe5817c`, chỉ file dependency và bước cài của CI):**

| Gói | Trước | Sau |
|---|---|---|
| fastapi | không ghim | 0.165.0 |
| starlette (mới, transitive của FastAPI) | — | 1.10.0 |
| opentelemetry-api (mới, gói gây lỗi) | — | 1.45.3 |
| uvicorn | không ghim | 0.55.0 |
| pandas | không ghim | 3.1.2 |
| numpy (mới, code import trực tiếp) | — | 2.5.4 |
| pymongo | không ghim | 4.20.2 |
| scikit-learn | không ghim | 1.9.1 |
| transformers | không ghim | 5.25.0 |
| torch | không ghim | 2.15.0 |
| torchvision (mới) | — | 0.29.2 |
| ultralytics | không ghim | 8.4.225 |
| pydantic | không ghim | 2.14.4 |
| python-multipart | không ghim | 0.0.34 |
| Pillow | không ghim | 13.0.0 |
| opencv-python-headless | không ghim | 5.1.0.95 |
| requests | không ghim | 2.34.2 |
| httpx (`requirements-dev.txt`) | `>=0.27.0` | 0.29.0 |
| `ai-ci.yml`, bước cài torch CPU (2 job) | `torch torchvision` | `torch==2.15.0 torchvision==0.29.2` |

**Lý do chọn phiên bản:** đúng bộ gói của run CI xanh cuối cùng trên `main`, tức bộ đã được CI thật kiểm chứng. Không nâng cấp gói nào. Bước cài torch CPU trong CI phải ghim cùng phiên bản; nếu không, khi có bản CPU mới hơn, `pip install -r requirements-dev.txt` sẽ thay torch bằng wheel PyPI.

**Kiểm thử đã chạy:**

| Lệnh | Bộ mới nhất, không ghim (fastapi 0.165.2, otel 1.46.1) | Bộ đã ghim |
|---|---|---|
| `py_compile` mọi file `.py` | OK | OK |
| `ruff check --select E9,F63,F7,F82 …` | pass | pass |
| `unittest discover -s tests` | 28 OK | 28 OK |
| `unittest discover -s evaluation/tests` | 10 OK | 10 OK |
| `unittest test_internal_auth.py test_m7_… test_routing_contract.py` | 24 OK | 24 OK |
| Smoke (script nguyên văn từ workflow, `mongo:7.0` cô lập) | PASSED | PASSED |
| `pip check` | — | không lỗi |
| `pip install --dry-run -r requirements.txt` từ PyPI mặc định (đường Docker/Modal) | — | resolve đúng bản đã ghim |
| **CI GitHub PR #7** (push run 47549492284, PR run 47549525000) | — | **4/4 pass**; log xác nhận cài fastapi 0.165.0, otel-api 1.45.3, torch 2.15.0+cpu |

**Còn lệch** so với run xanh (gói gián tiếp, không liên quan đến lỗi, vẫn pass): httpx2/httpcore2 2.18.0, huggingface-hub 2.6.0, idna 3.21, regex 2026.12.2, ultralytics-platform 0.1.135. Muốn khoá hết thì cần thêm file constraints/lock riêng (chưa làm, cần người dùng quyết định).

**Chưa kiểm chứng:** build Docker image thật (sẽ tải torch CUDA từ PyPI, nhiều GB), deploy Modal, AI #6 sau khi merge `main`.

### 5.5 Phiên 8: Phase C (Web FE) hoàn tất
**Khôi phục:** qua `gh api` thấy AI #7 đã được người dùng merge 2026-12-05 17:54 UTC (`9932854`, CI `main` xanh); handoff phiên 7 vẫn ghi "mở". BE `main` `b116ca4` có nội dung giống hệt `ffc9b55` (merge commit không đổi file). Contract dùng để sửa FE đọc trực tiếp từ code BE đó và schema AI (`app/schemas/vision.py`, `weather.py`).

**Nguyên nhân và cách sửa (commit `de1b52b`, nhánh `fix/ai-integration-ui`, PR #16):**

| # | File | Nguyên nhân | Sửa |
|---|---|---|---|
| F3 | `src/components/layout/ImageSearchModal.tsx` | Đọc `data.food_name` (Core trả `detectedFood`) → luôn báo lỗi; gán `confidence || 0.92` giả | Đọc `detectedFood`/`confidence`/`isConfident`; trạng thái: nhận diện được, độ tin cậy thấp (cảnh báo, không toast thành công), không nhận diện được (rỗng), ảnh không hợp lệ 400/413 (không retry), dịch vụ lỗi 503/mạng (nút Thử lại) |
| F4 | `src/app/(main)/ai-nutri/page.tsx` | Lỗi hoặc không nhận diện được → món "Phở Bò Tái Nạm" + `getMockNutrition` (cả khi thành công, dinh dưỡng cũng là mock) | Bỏ toàn bộ mock/fallback. Dinh dưỡng chỉ lấy từ `nutrition` Core (`calories`, `protein_g`, `carbs_g`, `fat_g`, `serving_desc`); thiếu → "Chưa có dữ liệu dinh dưỡng". Bỏ ô chất xơ và "tư vấn AI" vì Backend không trả. State machine idle/analyzing/recognized/unrecognized/error, retry gửi lại cùng file |
| F8 | `src/components/features/restaurant/AiWeatherRecommendationCard.tsx` | State mặc định "Mưa rào nhẹ, Se lạnh 24°C" + "Hồ Chí Minh" hardcode; `catch` nuốt 503 nên card giả vẫn hiện; danh sách món fallback giả; tên quán hiện dưới nhãn "món" | Skeleton khi tải; lỗi/503/thiếu `weather` → "Chưa lấy được thời tiết hiện tại" + Thử lại (giữ tọa độ); thành công: nhiệt độ/banner từ Core, quán là link chi tiết dưới nhãn "Quán phù hợp"; nhãn vị trí nói đúng là GPS hay vị trí mặc định |
| — | `src/lib/api/aiIntegration.ts` (mới), `src/lib/api/__tests__/ai-integration.test.ts` (mới), `tsconfig.test.json` | | Parser response, phân loại lỗi theo status, kiểm tra MIME + 8MB phía client (khớp Core). 22 test mới |

**Kiểm thử (đã chạy thật):**

| Lệnh | Kết quả |
|---|---|
| `npm run type-check` | sạch |
| `npm test` | 29/29 pass (22 mới + 7 cũ) |
| `npm run lint` | exit 0, 0 error; 445 warning (FE `main` `a106c33`: 463) |
| `npm run build` với env CI | pass |
| UI E2E: FE production build + Edge headless (playwright-core, channel `msedge`), viewport 1280 và 390. FE → core build từ BE `main` (port 3111) → Mongo test `gw-m13-3-e2e-mongo` (27117) → AI giả lập (5199) | **44/44 pass** (weather 9, modal 16, ai-nutri 19). Gồm 200, 400, 503, thiếu dữ liệu, AI treo → timeout, retry sau khi hồi phục, chặn GIF/9MB phía client, không lỗi JS; ở mọi trạng thái không có "Phở Bò Tái Nạm", "Mưa rào nhẹ", "24°C", "92%" |
| CI GitHub PR #16 (push run 47552061740, PR run 47552103132) | **pass**; Vercel preview build tự động (integration của repo) pass |

Đã xem ảnh chụp desktop/mobile của các trạng thái chính: bố cục không vỡ.

**Chưa kiểm chứng:** AI thật (YOLO, Open-Meteo) qua nginx gateway; Safari/iOS; bản deploy. Prettier không chạy trên toàn bộ modal/ai-nutri vì bản `main` vốn chưa theo prettier (CI không chạy `format:check`); 3 file viết mới đã format.

**Ghi chú môi trường:** worktree `wt-fe-ai-fix` đã có `node_modules` (`npm ci`) và `.next` (build trỏ core E2E `127.0.0.1:3111`, không commit). AI giả lập `ai-fix-e2e/stub-ai.mjs` có thêm mode predict `full` (đúng schema `NutritionInfo`) và `lowconf`. Script UI E2E nằm trong scratchpad phiên 8 (có thể mất khi khởi động lại máy).

### 5.3 M13.3 (phiên 1–4, đã merge)
A1–A7, A9, A12, A14 đã sửa: preview data-quality có tra DB, duplicate exact/suspected, quyết định từng bản ghi, review queue + AuditLog, quy tắc hiển thị công khai, lọc endpoint nội bộ cho planning, route Admin `/data-quality`. Chi tiết bảng A1–A14, API, quy tắc quyết định: xem `docs/session-logs/2026-12-05-M13.3.md` và bản trước của file này (commit `1c43ecc`).

Còn mở:
- A8: AI chỉ nạp quán đã xác minh (#6).
- A10: endpoint món công khai không lọc theo trạng thái nhà hàng.
- A11, A13: giá trị tự điền, form gửi điểm 5.0. Thuộc M13.1.

## 6. Chưa hoàn thành
Người dùng yêu cầu làm theo phase A → B → C → D, báo cáo sau mỗi phase, và chỉ chuyển phase khi phase trước đã có báo cáo.

1. **Phase A, BE:** xong, **đã merge** (#51, `b116ca4`). Còn E2E với AI thật (Phase D).
2. **Phase B, AI CI:** **đã merge** (#7, `9932854`). Còn: chưa build Docker image thật, chưa redeploy Modal. F9, F10 vẫn để PR AI riêng.
3. **Phase C, Web FE:** **xong ở phiên 8, đã merge** ([PR #16](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/16), `d61ae37`; mục 5.5). Người dùng giới hạn phạm vi ở 3 lỗi F3, F4, F8, nên **chưa rà** `RestaurantList`, `SearchFilterBar`, `GastroBotWidget` và hàm `searchRestaurantsByImage` trong `lib/api/axios.ts` (nuốt lỗi, trả `null`; hiện không component nào trong 3 luồng đã sửa dùng hàm này). Để Phase D hoặc PR sau.
4. **Phase D, integration:**
   - GET/POST Weather, Copilot, Recommend, Predict Food qua FE ↔ BE ↔ AI thật;
   - JWT và khóa nội bộ;
   - timeout, lỗi provider, input sai;
   - luồng UI Web và Mobile nếu môi trường cho phép.
5. **AI #6:** merge `main` sau khi PR ghim dependency được merge, chạy lại test, chờ CI.
6. Kiểm thử Mobile và Admin với BE mới (weather 503 → app ẩn card; chat fallback): thuộc Phase D.
7. Bảng trước/sau cho BE đã có (E2E với AI giả lập, mục 10 và session log). Bảng với AI thật chưa có.

## 7. File và module đã thay đổi (phiên 5–8)
**FE phiên 8** (`de1b52b`): mới `src/lib/api/aiIntegration.ts`, `src/lib/api/__tests__/ai-integration.test.ts`; sửa `ImageSearchModal.tsx`, `ai-nutri/page.tsx`, `AiWeatherRecommendationCard.tsx`, `tsconfig.test.json`.

**AI phiên 7** (`fe5817c`): sửa `requirements.txt`, `requirements-dev.txt`, `.github/workflows/ai-ci.yml` (chỉ bước cài torch CPU). Không sửa code ứng dụng.

**BE phiên 6** (`ffc9b55`): mới `restaurants.ai-integration.spec.ts`; sửa `ai-integration.util.ts` (type response AI), `restaurants.service.ts` (dùng type, bỏ biến thừa).

**BE phiên 5** (`6b5e87c`, base `ab5daaf`, 4 file):
- mới: `apps/core-service/src/restaurants/ai-integration.util.ts`
- sửa: `restaurants.service.ts` (`searchByImage`, `fetchAiWeather` mới, `getWeatherRecommendation`, `getPersonalizedRecommendations`, `getFallbackRecommendations`, `chatWithAI`), `restaurants.controller.ts` (multer limit + fileFilter cho `search-by-image`), `restaurants.service.spec.ts` (2 test cập nhật theo contract mới)

Không xoá file nào. Mobile, Admin chưa thay đổi.

## 8. API và database

**Thay đổi API (PR #51):**

| Endpoint | Trước | Sau |
|---|---|---|
| `POST /restaurants/search-by-image` | Luôn 201; lỗi trả `{data:[],message}` | Thiếu file hoặc sai MIME → 400. File > 8 MB → 413. AI 4xx (dữ liệu) → 400. AI timeout, 5xx, mất kết nối, sai key → 503. Không nhận diện được → 201 với `detectedFood:null, isConfident:false`. Thành công trả thêm `confidence`, `isConfident`, `nutrition` (chỉ thêm key, key cũ giữ nguyên) |
| `GET /restaurants/weather-recommend` | Luôn 200; AI lỗi trả thời tiết mặc định | Lat/lon sai hoặc thiếu một trong hai → 400. AI lỗi → 503. Thành công giữ nguyên shape `{weather,data,total}` |
| `GET /restaurants/recommended` | Fallback có `aiScore`, `tasteScore` giả | Fallback bỏ hai trường đó, thêm `degraded:true`, `fallbackSource`. Vẫn 200 vì danh sách dự phòng là dữ liệu thật |
| `POST /restaurants/chat` | Có thể trả bản ghi AI thô của quán không công khai | Chỉ trả quán công khai. Fallback thêm `degraded:true` |

**Ảnh hưởng client đã đánh giá:**
- Web weather card: từ FE #16 hiện trạng thái lỗi + Thử lại (trước đó giữ card giả).
- Mobile weather bắt lỗi, không hiện card.
- Web `RestaurantList`/`SearchFilterBar` bắt lỗi rồi hiện toast.
- `ImageSearchModal` hiện thông báo lỗi từ BE.
- `ai-nutri`: từ FE #16 không còn món giả.

**Database:** không đổi schema, không migration, không kết nối DB thật.

## 9. Nghiệp vụ và quyết định
- Lỗi AI hoặc upstream thì trả 4xx/5xx đúng nghĩa. Fallback chỉ dùng khi nó là dữ liệu thật (danh sách quán gần, quán đánh giá cao, tìm theo từ khóa), và phải có cờ `degraded`.
- Không bịa điểm AI, không bịa thời tiết. Thời tiết chỉ là tín hiệu phụ cho gợi ý cá nhân hóa: lỗi thì bỏ qua.
- Không đổi thuật toán hay trọng số recommendation (không có bằng chứng cho thấy chúng gây lỗi).
- Sửa CI AI bằng PR riêng, không sửa trong #6 (người dùng đã quyết định ở phiên 4).
- Các quyết định M13.3 vẫn giữ: quán owner tạo vào `pending`; quán `closed` vẫn xem được theo ID; giới hạn body 3 MB. **Ba thay đổi hành vi này vẫn chờ người dùng xác nhận** (mục 18).
- Quy tắc hiển thị công khai: `status ∈ {open, null}` AND `requiresManualReview ≠ true` AND `reviewStatus ≠ 'rejected'` (BE `restaurant-visibility.ts`).

## 10. Kết quả kiểm thử

| Hạng mục | Kết quả | Áp dụng cho |
|---|---|---|
| BE `npx tsc -p tsconfig.build.json --noEmit` | sạch | `6b5e87c` |
| BE `npx jest apps/core-service/src/restaurants` | 10 suites / 99 tests pass. Trước khi cập nhật 2 test cũ: 2 fail (test mô tả hành vi cũ) | `6b5e87c` |
| ESLint file mới | không báo lỗi | `6b5e87c` |
| Probe local trước khi sửa (stack `gastrowise-*`, image cũ) | Xem mục 5.1 và session log | image 2026-11-29 |
| BE tsc build | sạch | `ffc9b55` |
| BE `npx jest apps libs` | **53 suites / 507 tests pass** | `ffc9b55` |
| Spec mới `restaurants.ai-integration.spec.ts` | 38/38 pass; chạy trên code `main`: 33 fail | `ffc9b55` |
| ESLint | 2 file mới sạch; `restaurants.service.ts` 509 → 477 lỗi (legacy `no-unsafe-*`, CI lint advisory) | `ffc9b55` |
| E2E core + MongoDB test + AI giả lập (25 case × 2 bản build) | Hành vi đúng kỳ vọng ở mọi case; log không chứa khóa nội bộ | `ffc9b55` vs `ab5daaf` |

| AI unittest (28 + 10 + 24), smoke, `pip check` | pass (chi tiết mục 5.4) | `fe5817c` |
| CI AI PR #7 / `main` | 4/4 pass / xanh (run 47550538353) | `fe5817c` / `9932854` |
| FE `npm run type-check` | sạch | `de1b52b` |
| FE `npm test` | 29/29 pass (22 mới + 7 cũ) | `de1b52b` |
| FE `npm run lint` | 0 error; 445 warning (FE `main` `a106c33`: 463) | `de1b52b` |
| FE `npm run build` (env CI) | pass | `de1b52b` |
| FE UI E2E (Edge headless, 1280 + 390px, FE → core BE `main` → Mongo test → AI giả lập) | **44/44 pass** (weather 9, modal 16, ai-nutri 19) | `de1b52b` |
| CI FE PR #16 / `main` | pass / xanh (run 47552774266) | `de1b52b` / `d61ae37` |

**Chưa chạy:**
- E2E BE và Web với AI thật, qua nginx gateway;
- (Đã chạy ở phiên 7: test AI Python 3.12 và tái hiện F1, xem mục 5.4.) Còn thiếu: build Docker image AI thật;
- deploy Render/Modal (probe bị từ chối quyền);
- UI Mobile, Admin (UI Web đã chạy với AI giả lập ở phiên 8); Safari/iOS.

**Lỗi cũ trên main:** 4 suite legacy trong `src/` của BE; lỗi tsc trong 7 file spec BE; 11 warning lint của Admin FE; 463 warning lint của Web FE `a106c33` (giảm còn 445 sau #16, không có error). Không có lỗi mới do phiên 5–8 gây ra.

## 11. Branch, commit, PR

| Repo | Branch | Commit | PR |
|---|---|---|---|
| BE | `fix/ai-integration-stability` (worktree `wt-be-ai-fix`) | `ffc9b55` | [#51](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/51) **đã merge** (`b116ca4`) |
| AI (Phase B) | `fix/ai-ci-pin-dependencies` (worktree `wt-ai-ai-fix`) | `fe5817c` | [#7](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/7) **đã merge** (`9932854`) |
| FE (Phase C) | `fix/ai-integration-ui` (worktree `wt-fe-ai-fix`) | `de1b52b` | [#16](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/16) **đã merge** (`d61ae37`) |
| AI | `feat/m13-3-ai-verified-data-only` | `bdc21f8` | [#6](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/6) draft, CI đỏ |
| Docs (M13.0) | `docs/m13-product-gap-audit` | `8258316` | [#4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4) mở |
| Docs (handoff) | `docs/m13-3-session-handoff` | commit mới nhất trên nhánh | [#5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| Admin FE / BE (M13.3) | `feat/m13-3-admin-data-quality` | `4299161` / `db86458` | #5 / #50 **đã merge** |

`origin/main` lúc bàn giao (phiên 8): BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5`.

## 12. Review và merge
BE #51 được người dùng merge 2026-12-05 17:30 UTC (sau phiên 6). AI #7 merge 17:54 UTC (sau phiên 7). FE #16 mở ở phiên 8, người dùng merge 18:17 UTC (merge commit, không squash). Chưa PR nào có review chính thức trên GitHub (FE #16 chỉ có comment tự động của Vercel bot). AI #6 draft. Docs #4, #5 mở. Không có review chính thức trên GitHub.

## 13. Lỗi tồn tại và rủi ro
1. F1 (AI dependency): đã merge (#7). Modal deploy hiện tại chưa được kiểm tra xem đã build với bộ gói nào; cần redeploy (người dùng quyết định).
2. F3, F4, F8 (Web): đã merge (FE #16). Bản deploy production Web chưa được kiểm tra xem đã lên `d61ae37` chưa.
3. (Đã xử lý phiên 6) Commit BE đã được push (PR #51). Commit `6b5e87c` còn chữ "WIP, not pushed" trong message; không rewrite, có thể squash khi merge.
4. BE trả 503 khi AI lỗi; Web từ `d61ae37` hiện trạng thái lỗi + Thử lại. Mobile ẩn card thời tiết khi lỗi (chưa kiểm thử lại, Phase D).
5. **Bảo mật:** URL `origin` của 5 clone local BE, FE, Admin-FE, Mobile, AI chứa credential GitHub dạng plaintext (đã kiểm tra lại ở phiên 6, không in giá trị). Docs sạch. Lệnh `git fetch --all` ở đầu phiên 6 đã ngầm dùng các credential này để đọc. Từ phiên 6, push/fetch dùng URL sạch với `gh` làm credential helper. Cần: thu hồi token trên GitHub, rồi `git remote set-url origin https://github.com/<owner>/<repo>.git` ở 5 clone.
6. Backup MongoDB theo lịch không chạy từ 2026-11-30 (F12).
7. Stack local `gastrowise-*` chạy image build ngày 2026-11-29 từ các clone chính ở nhánh cũ, nên không phản ánh `main` hiện tại. **Cuối phiên 8, cả 5 container `gastrowise-*` đã dừng lúc 2026-12-05 18:23 UTC** (core/planning exit 137, không OOM). Claude **không** gây ra việc này (lệnh docker duy nhất của Claude là start/stop `gw-m13-3-e2e-mongo`); có thể do người dùng hoặc Docker Desktop. Không tự khởi động lại.
8. Rủi ro M13.3 còn mở:
   - A10: món của quán bị ẩn vẫn lộ qua endpoint món;
   - Admin chỉ tải 100 quán đầu;
   - owner không thấy quán chờ duyệt của mình;
   - deploy sau merge chưa kiểm chứng.

## 14. Phụ thuộc giữa repository
- BE PR (sửa tích hợp) độc lập về build. Nhưng Web FE cần sửa F3/F4 để tận dụng `confidence`/`nutrition` và xử lý 400/503. FE PR nên merge **sau hoặc cùng lúc** với BE PR.
- AI PR ghim dependency phải merge trước khi cập nhật AI #6.
- BE đã lọc hiển thị khi hydrate ID từ AI. Sau khi sửa F7, quán chưa xác minh không lộ ra kể cả khi #6 chưa merge.

## 15. Thứ tự triển khai và merge đề xuất
1. BE #51: **đã merge**.
2. AI #7: **đã merge**.
3. FE #16 (Phase C): **đã merge**.
4. AI #6: merge `main` vào nhánh, CI xanh. Sau đó PR AI riêng cho F9/F10.

Người dùng tự merge. Rollback: revert merge commit; không có migration.

## 16. Tuyệt đối không
- Không merge PR. Không push thẳng `main`. Không deploy production.
- Không kết nối MongoDB Atlas hoặc production. Không migration, import hay xoá dữ liệu thật.
- Không đụng container `gastrowise-*` (không restart, không rebuild) nếu người dùng chưa cho phép.
- Không chuyển nhánh các clone chính; dùng worktree.
- Không tắt test, guard, validation. Không ghi PASS khi chưa chạy.
- Không ghi secret vào tài liệu, log hay commit.
- Không làm lại phần audit phiên 5 (mục 5.1), M13.3 (#5, #50), hay M13.0.
- Không gọi backend deploy khi chưa có quyền rõ ràng (đã bị từ chối một lần).

## 17. Phiên tiếp theo

**Trước khi code:**
1. Đọc file này và `docs/session-logs/2026-12-06-AI-INTEGRATION.md` từ nhánh `docs/m13-3-session-handoff` (nếu Docs #5 chưa merge).
2. Kiểm tra bằng `gh` (hoặc fetch qua URL sạch): AI #6, #7; Docs #4, #5; `main` của các repo (commit mới, CI). Cuối phiên 7: BE `b116ca4`, FE `a106c33`, Admin `ae89789`, Mobile `16144fe`, AI `3f56549`, Docs `74d7ea5`; mọi clone và worktree sạch, không có commit chưa push.
3. Kiểm tra AI PR #7 (CI, review, đã merge chưa). BE #51 đã merge. **Không fetch/push qua `origin` của 5 clone có credential nhúng**: dùng `git fetch https://github.com/<owner>/<repo>.git` hoặc `gh`.
4. E2E local của phiên 6: `GastroWise/ai-fix-e2e/` (không commit). Gồm `setup.sh <db_mới>` (secret tạm, quyền 600; seed chỉ insert), `core.sh <new|base> <db> <port>`, `stub-ai.mjs` (port 5199), `run_e2e.py`. Mongo test là `gw-m13-3-e2e-mongo` (port 27117), đang dừng.

**Việc 1: hoàn tất BE: XONG ở phiên 6 (PR #51).** Nội dung bên dưới giữ để tham khảo.
- Viết `apps/core-service/src/restaurants/restaurants.ai-integration.spec.ts`, dựa theo mẫu của `restaurants.recommendation.spec.ts`:
  - search-by-image: thiếu file → 400; sai MIME → 400; AI 422 → 400; AI 500 hoặc timeout → 503; không nhận diện được → `isConfident:false`; thành công có `confidence`/`nutrition`; có truyền timeout.
  - weather: lat sai hoặc thiếu lon → 400; AI lỗi → 503; thiếu `weather` → 503; chỉ hydrate quán công khai.
  - recommended: weather lỗi thì hybrid vẫn được gọi mà không có `weather_type`; fallback có `degraded` và không có `aiScore`/`tasteScore`.
  - chat: id quán không công khai bị loại; fallback có `degraded`.
- Chạy `npx jest apps libs`, tsc, eslint.
- E2E: core build từ worktree, MongoDB Docker mới (giống `m13-3-e2e/session3/README.md`, chỉ insert), AI chạy local. Lập bảng trước/sau theo nghiệp vụ.
- Push, mở PR với commit message `[feat]: thien fix AI integration stability`. Có thể amend để bỏ chữ "(WIP, not pushed)" trước khi push.

**Việc 2: AI ghim dependency: XONG ở phiên 7 (PR #7).** Nội dung bên dưới giữ để tham khảo; kết quả ở mục 5.4.
- Cần Python 3.12. Máy chỉ có 3.9, nên dùng container `python:3.12-slim` (đặt tên riêng, mount worktree read-only). Pip cache có sẵn trong volume `gw-aifix-pipcache`. Cài như CI: torch CPU từ `download.pytorch.org/whl/cpu`, rồi `requirements-dev.txt`. Mất hơn 10 phút: chạy nền.
- Tái hiện `TypeError get_logger` với gói mới nhất. Thử hạ riêng `fastapi==0.165.0`, hoặc `opentelemetry-api==1.45.3`, để tìm gói gây lỗi.
- Ghim phiên bản trong `requirements.txt`, dựa trên bộ gói của lần CI xanh (`fastapi 0.165.0`, `opentelemetry-api 1.45.3`, `starlette 1.10.0`, `pydantic 2.14.4`, `uvicorn 0.55.0`, `transformers 5.25.0`, `ultralytics 8.4.225`, `scikit-learn 1.9.1`, `pandas 3.1.2`, `numpy 2.5.4`, `pymongo 4.20.2`). Danh sách đầy đủ lấy lại từ log Actions của run `main` 2026-12-02.
- **Không gộp F9, F10** (người dùng đã quyết định ở phiên 6). Không tắt test, không bỏ bước CI, không ghim phiên bản tùy tiện: mỗi bản ghim phải có bằng chứng (tái hiện lỗi hoặc khớp với run xanh).
- Fetch/push qua `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git`, không qua `origin`.
- Nghiệm thu: `python -m unittest` (các bước trong `.github/workflows/ai-ci.yml`), smoke test với MongoDB cô lập, CI xanh.

**Thứ tự ưu tiên phiên tiếp theo (cập nhật phiên 8):**
1. Kiểm tra lại GitHub (A, B, C đã merge cuối phiên 8; AI #6 draft; Docs #4, #5 mở). Không làm lại Phase A, B, C.
2. **Việc 4** (cập nhật AI #6): #7 đã merge nên làm được ngay. Tạo worktree mới cho nhánh `feat/m13-3-ai-verified-data-only` (vd. `wt-ai-m13-3-a8`), fetch qua `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git`, `git merge main` (không rebase, không force-push), chạy test trong container `python:3.12-slim` (pip cache `gw-aifix-pipcache`) gồm 3 bộ unittest của CI + `tests/test_verified_data_only.py` + smoke với Mongo cô lập, push vào nhánh #6, chờ CI. Không bỏ draft hay merge nếu người dùng chưa cho phép.
3. **Phase D**: AI build từ bộ gói đã ghim (local container riêng, không phải `gastrowise-*`), FE ↔ BE ↔ AI thật; kiểm thử lại Mobile/Admin. Có thể tái dùng script UI E2E (mục 5.5).
4. PR AI riêng F9/F10; rà các component Web còn lại (mục 6.3); M13.1.

**Việc 3: Web FE (Phase C): XONG ở phiên 8 (PR #16).** Nội dung bên dưới giữ để tham khảo. (worktree `wt-fe-ai-fix`, tạo nhánh `fix/ai-integration-ui`; fetch/push qua `https://github.com/maanxx/KLTN-123-GastroWise-FE.git`).
- Lưu ý: `.agents/AGENTS.md` của FE yêu cầu đọc `docs/01…08` của FE và đối chiếu BE. Đường dẫn BE trong file đó (`/Users/thin/Developer/KLTN-123-GastroWise-BE`) **sai**. Clone BE chính đang ở nhánh cũ, nên phải đọc contract mới ở BE `main` `b116ca4` (qua `gh api`, hoặc nhánh `fix/ai-integration-stability` trong `wt-be-ai-fix`, cùng nội dung). Contract ở mục 8.
- Kiểm thử bắt buộc: lint, typecheck, build và test hiện có của FE. Không ghi PASS khi chưa chạy.
- F3: `src/components/layout/ImageSearchModal.tsx` đọc `detectedFood`/`confidence`.
- F4: `src/app/(main)/ai-nutri/page.tsx` bỏ "Phở Bò Tái Nạm", dùng `nutrition` từ BE, hiện thông báo lỗi thật.
- F8: `src/components/features/restaurant/AiWeatherRecommendationCard.tsx` bỏ thời tiết hardcode.
- Chạy test, lint, build của FE.

**Việc 4:** cập nhật AI #6 sau khi #7 được merge: merge `main` vào `feat/m13-3-ai-verified-data-only` (qua URL sạch), chạy lại CI. Sau đó PR AI riêng cho F9/F10. **Việc 5:** M13.1 (A10, A11, A13).

**Worktree hiện có** (trong `GastroWise/`):

| Worktree | Trạng thái | Ghi chú |
|---|---|---|
| `wt-be-ai-fix` | nhánh `fix/ai-integration-stability` `ffc9b55`, **đã merge** (PR #51) | `node_modules` symlink sang clone BE chính, cùng lockfile |
| `wt-ai-ai-fix` | nhánh `fix/ai-ci-pin-dependencies` `fe5817c`, đã push (PR #7), sạch | dùng lại khi cần sửa #7 |
| `wt-fe-ai-fix` | nhánh `fix/ai-integration-ui` `de1b52b`, **đã merge** (PR #16), sạch | có `node_modules`, `.next` (không commit). Việc FE mới: tạo nhánh mới từ FE `main` `d61ae37` |
| `wt-mobile-ai-fix` | detached `16144fe`, sạch | |
| `wt-admin-ai-fix` | detached `ae89789`, sạch | |
| `wt-docs-m13-3` | nhánh handoff | còn dùng |
| `wt-admin-m13-3`, `wt-be-m13-3` | nhánh đã merge | không commit vào đây; xoá khi người dùng đồng ý |

**Phase D (gợi ý cách làm):** build image AI từ AI `main` `9932854` thành container riêng (tên `gw-phaseD-*`, không dùng `gastrowise-*`), cần model YOLO và Mongo test có dữ liệu. Chạy core từ BE `main` trỏ vào AI thật, FE build từ FE `main` trỏ vào core, rồi tái dùng kịch bản UI E2E của phiên 8 (thay AI giả lập bằng AI thật: chỉ các ca thành công, ảnh rác và mất kết nối AI). Weather thật cần gọi Open-Meteo (Internet công cộng, không phải dịch vụ production của dự án). Ghi bảng kết quả theo nghiệp vụ.

**Clone chính** (không chuyển nhánh): BE `feature/phase-2-3-1-auth-hardening`, Admin-FE và Mobile `feat/phase-2-2-rbac-alignment`, Docs `docs/m13-product-gap-audit`, FE và AI `main`. Tất cả sạch.

**E2E:** script M13.3 ở `GastroWise/m13-3-e2e/session3/` (có README). `reset-seed.sh` cũ **xoá dữ liệu**: không dùng. `make-env.sh` tạo file secret tạm: xoá sau khi dùng.

## 18. Câu hỏi cần người dùng xác nhận
1. (Đã trả lời ở phiên 6: được push và mở PR, đã làm #51.)
2. Ba thay đổi status code (search-by-image 400/413/503, weather 400/503, cờ `degraded`): người dùng yêu cầu chỉ giữ khi đúng nghĩa và client xử lý được. Phiên 6 đã đánh giá là giữ được (mục 5.2). Cần người dùng xác nhận khi review #51.
3. (Đã trả lời ở phiên 6: không gộp F9, F10 vào PR CI.)
4. Có cho phép probe backend deploy (Render) và AI (Modal) bằng request chỉ đọc để xác minh F11 không? (Đã bị auto-mode từ chối.)
5. (Đã trả lời ở phiên 6: không đụng `gastrowise-*`; E2E dùng stack riêng, như `GastroWise/ai-fix-e2e/`.)
6. Thu hồi token GitHub trong URL `origin` của 5 clone, và cấu hình secret `BACKUP_MONGO_URI`?
7. Ba thay đổi hành vi M13.3 đã merge (owner tạo quán vào `pending`; giới hạn body 3 MB; planning không thêm quán `closed`) có giữ không?
8. Có xoá worktree `wt-admin-m13-3`, `wt-be-m13-3` không?
9. Có xoá file secret tạm `GastroWise/ai-fix-e2e/core.env` (secret ngẫu nhiên chỉ dùng cho E2E local, quyền 600, ngoài mọi repo) khi không cần E2E nữa không?
10. (Đã ngoài tầm: #51 merge không squash, `6b5e87c` đã nằm trong lịch sử `main`. Không rewrite.)
11. AI: có muốn khoá cả gói gián tiếp bằng file constraints/lock (phải đổi lệnh cài ở CI, Dockerfile, `modal_app.py`) không, hay giữ mức ghim trực tiếp như #7?
12. Sau khi merge #7, có redeploy Modal để bản deploy dùng bộ gói đã ghim không? (Claude không được gọi Modal khi chưa có quyền.)
