# Nhật ký phiên 9 (2026-12-06): Mobile ↔ Backend (Render) connectivity

Phiên trước: phiên 5–8 ở `2026-12-06-AI-INTEGRATION.md`. Handoff: `docs/development/handoffs/HANDOFF_SESSION.md`.

## 1. Khôi phục (đầu phiên)
- Đọc handoff phiên 8 và session log. Kiểm tra qua `gh api` (không dùng `origin` có token):
  - `main` BE `b116ca4`, FE `d61ae37`, Admin `ae89789`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5`. Tất cả khớp handoff.
  - PR mở: AI #6 (draft, CI đỏ), Docs #4, #5.
- Mọi clone và worktree sạch.
- AI #6 chỉ sửa `app/db/mongo.py` và `tests/test_verified_data_only.py`, còn #7 sửa requirements và CI. Hai PR không sửa chung file, nên merge `main` vào #6 dự kiến không conflict.
- Báo cáo khôi phục, đề xuất Việc 4. Người dùng **không** chọn Việc 4 mà giao task mới (bên dưới).

## 2. Audit Mobile ↔ Render (chỉ đọc)
- Người dùng cung cấp:
  - Core `https://gastrowise-core.onrender.com`;
  - Planning `https://gastrowise-planning.onrender.com`;
  - EAS project `d70c9ec7-…`, update group `620628fb-…`.
- Người dùng cho phép audit 2 host trên. Probe chạy lúc 04:35–04:38 UTC, chỉ dùng GET/OPTIONS, không có token.
- Kết quả: báo cáo `docs/audit/MOBILE_BACKEND_CONNECTIVITY_AUDIT.md`.
  - Prefix `/api/v1`, health nằm ngoài prefix, routing (itinerary → Planning, còn lại → Core), CORS (app native không gửi Origin) và JWT guard (401): đúng hoặc tương thích.
  - **Cold start: Core 32,8 s, Planning 28,0 s**, dài hơn timeout Mobile (15/20/30 s). Đây là nguyên nhân chính khiến Mobile "không kết nối được".
  - Core trên Render chạy code sau #51 (thông báo 503 và cờ `degraded` khớp). `weather-recommend` luôn 503 (lỗi trả về nhanh, 0,7–2 s). `recommended` luôn `degraded`/`fallbackSource:nearby`. Lỗi nằm ở đường Core → AI (Modal); **chưa rõ gốc**.
  - EAS manifest: publish 2026-12-05 18:38:44 UTC, branch `preview`, SDK 58, runtime `1.0.0`.
  - Bundle trong `KLTN-123-GastroWise-Mobile/dist/` có hash SHA-256 **khớp** launchAsset đã publish (iOS và Android). Bundle nhúng cả 2 URL Render; source của app giống `main` `16144fe`.
  - Planning bỏ qua biến `PORT` (`PLANNING_SERVICE_PORT || 3003`), hiện vẫn chạy được.
- Thất bại và hạn chế:
  - Tải asset từ `assets.eascdn.net` bị trả "Unauthorized asset request". Lần thử lại kèm header bị auto-mode chặn; không vượt qua mà dùng `dist/` local có hash khớp.
  - Tài liệu Expo không nói rõ Expo Go có mở được update runtime `1.0.0` không: ghi là rủi ro chưa kiểm chứng.
  - Không gọi luồng cần JWT, không gọi chat/search-by-image, không probe Modal.

## 3. Task A: Mobile `fix/mobile-render-cold-start`
- Đọc tài liệu Expo (configuration, eas.json, environment variables) theo yêu cầu của `AGENTS.md`.
- Đọc mã nguồn eas-cli 27.11 trên máy:
  - `eas update --environment X` đặt `EXPO_NO_DOTENV=1` và chỉ dùng biến môi trường trên EAS;
  - SDK ≥ 55 bắt buộc có `--environment`.
  - Vì vậy nếu môi trường EAS `preview` chưa có biến, bundle sẽ âm thầm dùng `127.0.0.1`/`10.0.2.2`.
- Worktree mới `wt-mobile-cold-start` (từ `main` `16144fe`, fetch qua URL sạch; `node_modules` clone APFS từ clone chính, cùng lockfile).
- Baseline trên `main`: type-check sạch, `npm test` 12/12.
- Thay đổi (commit `33bad9b`):
  - `src/lib/api/warmup.ts` (mới):
    - gọi health song song cho Core và Planning;
    - mỗi service có ngân sách 60 s, tối đa 3 lần thử, nghỉ 3 s giữa các lần thử (chỉ khi lỗi nhanh);
    - mỗi health URL chỉ có 1 request đang chạy; chạy 1 lần mỗi phiên app;
    - trạng thái `ready` được tin trong 10 phút; mọi response API thật cũng đánh dấu service là `ready`.
  - `src/components/BackendStatusBanner.tsx` (mới): banner nổi, không chặn thao tác. Hiện "Đang kết nối máy chủ GastroWise...", sau 4 s đổi thành "Máy chủ đang khởi động...", lỗi thì hiện "Thử lại".
  - `src/app/_layout.tsx`: gọi `warmUpBackends()` song song với `checkAuth()`.
  - `src/lib/api/client.ts`:
    - retry 1 lần, backoff 0,8 s, chỉ cho GET/HEAD khi không có response (timeout hoặc lỗi mạng);
    - không retry bất kỳ HTTP status nào, request bị huỷ, hay POST/PUT/PATCH/DELETE;
    - `resolveServiceForPath` dùng chung cho routing (hành vi không đổi);
    - response đánh dấu service là reachable.
  - Itinerary:
    - tab danh sách: chờ Planning (có giới hạn), có trạng thái lỗi và "Thử lại" (trước đây lỗi hiện thành danh sách rỗng);
    - `ai-planner`: **không gửi POST generate khi Planning chưa sẵn sàng**;
    - màn chi tiết: chờ Planning trước khi GET.
  - `eas.json` (mới): profile `preview` (internal, channel `preview`, environment `preview`) và `production`. `cli.appVersionSource: local`. Không đổi runtimeVersion.
  - `app.config.js` và `scripts/public-api-env.js` (mới): chặn export do EAS quản lý (`EXPO_NO_DOTENV=1` hoặc `EAS_BUILD=true`) khi 2 URL bị thiếu, không phải https, hoặc trỏ vào localhost/LAN. Có thể bỏ qua bằng `GASTROWISE_ALLOW_LOCAL_API=1`. Local dev và CI không bị ảnh hưởng.
  - `package.json`: thêm script `update:preview` và `env:check:preview`.
  - README và `.env.example`: thêm hướng dẫn.
  - `tsconfig.test.json`: thêm `warmup.ts`.
  - Test mới `src/lib/__tests__/backend-cold-start.test.mjs`.
- Kiểm thử (đã chạy thật):

  | Lệnh | Kết quả |
  |---|---|
  | `npm run type-check` | sạch |
  | `npm test` | **46/46** (34 mới + 12 cũ) |
  | Mutation: cho phép retry POST/PATCH/PUT/DELETE | 8 test fail, phát hiện đúng (đã khôi phục) |
  | Mutation: bỏ dải 192.168 khỏi kiểm tra LAN | 1 test fail, phát hiện đúng (đã khôi phục) |
  | `expo export` iOS/Android, env giống CI (`127.0.0.1`) | exit 0 |
  | `expo config`: so với clone chính (cùng app.json, chưa có app.config.js) | **giống hệt** |
  | Guard, 6 trường hợp: thiếu biến, 127.0.0.1, URL Render, IP LAN, cờ bỏ qua, giống CI | đúng kỳ vọng (fail / fail / pass / fail / pass / pass) |
  | Export giả lập EAS (`EXPO_NO_DOTENV=1`) không có biến | bị chặn, exit 1 |
  | Export giả lập EAS với URL Render | exit 0; bundle iOS và Android nhúng cả 2 URL |
  | Module warm-up đã biên dịch, gọi Render thật lúc 05:19 UTC | Core 200 sau 27,8 s, Planning 200 sau 28,1 s, **song song 28,1 s tổng**, cả hai `ready` |
  | CI GitHub nhánh (run 47612562453, `33bad9b`) | **success**: type-check, test, export iOS/Android, expo-doctor |

- Push qua `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git`, nhánh `fix/mobile-render-cold-start` = `33bad9b`.
- **Chưa tạo PR:** người dùng ngắt ngay sau bước push và chuyển sang bàn giao.

## 4. Chưa làm hoặc chưa kiểm chứng
- Mobile PR cho nhánh trên (chưa tạo).
- Chưa tạo biến môi trường EAS `preview`, chưa chạy `eas update`: cần người dùng (tài khoản Expo của owner `minhman910`).
- UI trên thiết bị thật: banner, màn itinerary, hành vi khi Planning ngủ. Luồng cần đăng nhập. Expo Go hay development build.
- Task B (BE planning `PORT`): người dùng yêu cầu chỉ làm sau khi PR Task A đã được review.
- Gốc lỗi 503 phía AI trên Render: cần log của Core trên Render hoặc quyền probe Modal.
- Việc 4 (AI #6) và Phase D của task AI Integration: vẫn chờ.

## 5. Ghi chú môi trường cuối phiên
- Cả 5 container `gastrowise-*` **đang chạy** lúc 05:20 UTC. Cuối phiên 8 chúng đã dừng; Claude không khởi động lại, nhiều khả năng do người dùng.
- `wt-docs-m13-3` có file audit mới. `wt-mobile-cold-start` sạch, đã push.
- File tạm của phiên này (probe, manifest, script live warm-up) nằm trong scratchpad, không commit.

## 6. Phiên 10: tạo Mobile PR cho Task A
- Khôi phục qua `gh api`: mọi `main` khớp handoff phiên 9; nhánh `fix/mobile-render-cold-start` = `33bad9b`, ahead 1 / behind 0 so với `main`; không có PR trùng; mọi clone và worktree sạch.
- Rà diff (15 file, +1242/−8): đúng phạm vi cold start + guard EAS + tài liệu; không sửa `.github/`, không có secret.
- Chạy lại trên `33bad9b`: `npm run type-check` sạch, `npm test` 46/46.
- Tạo [Mobile PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6) `[fix]: thien handle mobile render cold start` (base `main`). Trạng thái: mở, mergeable, chưa review. Không merge.
- CI của PR:
  - Mobile Quality CI (run 47615043398): **success**.
  - End-to-End Integration Tests (run 47615043339): **failure, lỗi có sẵn**. Core build từ BE `main` thoát ngay: `AUTH_ENCRYPTION_KEY must be set`. Workflow `e2e-integration.yml` không đặt biến này, còn BE bắt buộc từ #49 (2026-12-04). E2E xanh cuối: 2026-12-03. Đã comment giải thích trên PR #6. Chưa sửa workflow (ngoài phạm vi).
- Không chạy Render/Modal/EAS, không làm Task B.

## 7. Phiên 10: sửa Mobile CI E2E (`AUTH_ENCRYPTION_KEY`)
- Nguyên nhân: (1) BE #49 bắt Core có `AUTH_ENCRYPTION_KEY` (32 bytes, 64 hex hoặc base64); (2) `docker-compose.yml` của BE `main` không truyền biến này vào `core-service`, nên chỉ thêm vào `--env-file` là không đủ. Đã đối chiếu các biến bắt buộc khác (JWT, 2 key nội bộ, Mongo): đủ. CORS production không làm crash; thiếu `REDIS_URL` chỉ cảnh báo.
- Sửa (chỉ `.github/workflows/e2e-integration.yml`, worktree `wt-mobile-e2e-key`, nhánh `fix/mobile-e2e-auth-encryption-key` = `446ffa1`):
  - sinh key mỗi lần chạy bằng `openssl rand -hex 32`, `::add-mask::`, kiểm tra định dạng, chỉ ghi vào `.env.docker.ci` tạm;
  - file override tạm `docker-compose.ci-auth.yml` thêm `AUTH_ENCRYPTION_KEY=${…:?}` vào `core-service`;
  - build/up/logs/down đều dùng override; teardown xoá cả hai file tạm.
- Kiểm thử local: parse YAML, `actionlint` 1.7.12 sạch; chạy đúng 3 script sinh file trích từ workflow + `docker compose config` với compose của BE `main`: chỉ core có key (64 hex); bỏ override thì thiếu key (tái hiện lỗi); xoá key thì compose fail-fast. Không chạy full stack local (tên container `gastrowise-*` cố định, trùng stack của người dùng).
- [Mobile PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/7). CI: Mobile Quality CI success. E2E run 47616241293: core Healthy, planning Healthy, seed 2 quán, AUTH-01..04 + REST-01..02 PASS, **REST-03 FAIL** (mong 200, nhận 503; log core `EAI_AGAIN ai-service`: stack CI không có AI; trước BE #51 Core trả thời tiết bịa 200). PLAN-01..03, AUTH-05 chưa chạy. Teardown success.
- Kiểm tra lộ secret: log không có giá trị key (14 chuỗi hex64 đều là digest sha256 image/artifact); artifact không có hex64 hay `AUTH_ENCRYPTION`.
- Không sửa REST-03 (người dùng yêu cầu báo cáo riêng). Không đụng PR #6, Backend, Render, EAS.

## 8. Phiên 10: bàn giao cuối phiên (06:30 UTC)
- Audit lại qua `gh`: `main` BE `b116ca4`, FE `d61ae37`, Admin `ae89789`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5` (không đổi trong phiên). PR mở: Mobile #6 (`33bad9b`), #7 (`446ffa1`), AI #6 (draft), Docs #4, #5. Không PR nào có review; không có merge mới.
- Local: 6 clone chính và 10 worktree (thêm `wt-mobile-e2e-key`) đều sạch; mọi nhánh của phiên đã push. Clone chính không bị chuyển nhánh.
- Credential nhúng trong `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI) vẫn còn (kiểm tra có che giá trị). Docs sạch. Chưa được thu hồi.
- Dang dở: quyết định REST-03 (câu hỏi 19), BE compose (câu hỏi 20), review #6/#7, Task B, biến môi trường EAS, gốc 503 AI trên Render, Việc 4 (AI #6), Phase D.
- Không chạy Render deploy, Modal, EAS; không đụng container `gastrowise-*`; không kết nối DB thật.

## 9. Phiên 11: REST-03 theo contract 503 (Mobile PR #7)
- **Khôi phục (đầu phiên):** đọc handoff và session log, đối chiếu với `gh`: khớp hoàn toàn với cuối phiên 10. Mọi worktree sạch; head local trùng head PR (#6 `33bad9b`, #7 `446ffa1`, Docs #5 `24609fe`). Báo cáo và lập kế hoạch, chờ người dùng xác nhận.
- **Yêu cầu của người dùng:** REST-03 chấp nhận 503 đúng contract, không chấp nhận 200 với thời tiết giả, không sửa Backend, không `|| true`, chạy tiếp PLAN-01..03 và AUTH-05, giữ cơ chế key/mask/teardown, commit `[fix]: thien align weather e2e contract` trên nhánh PR #7.
- **Contract thực tế:** BE `main` `b116ca4`: `getWeatherRecommendation` ném `ServiceUnavailableException('Dịch vụ gợi ý theo thời tiết tạm thời không khả dụng')` khi gọi AI lỗi hoặc AI thiếu `weather`. Không có global filter; nginx không có `proxy_intercept_errors`. Log CI run 47616241293 xác nhận body `{"message":"…","error":"Service Unavailable","statusCode":503}`. Stack CI cố ý không chạy `ai-service`.
- **Đối chiếu trước PLAN/AUTH-05:** Planning `POST /itineraries/generate` (không `@HttpCode`, nên 201), `GET /itineraries/:id`, `PATCH /itineraries/:id` (status), Core `POST /auth/logout` (`@HttpCode(200)`). Generate gọi AI optimizer trong `try`, có fallback.
- **Sửa** `scripts/e2e.sh` (+31/−5), commit `d616d3f`:
  - cờ `E2E_AI_SERVICE_AVAILABLE` (mặc định `false`);
  - `false`: 200 → fail "fabricated weather"; khác 503 → fail; 503 phải có `statusCode` 503, `error` "Service Unavailable", `message` không rỗng, không có `weather`/`data`;
  - `true`: 200 + `weather` object + `data` mảng;
  - giá trị khác → fail.
- **Kiểm thử local:** `bash -n`, `shellcheck` sạch. Gateway giả lập (Node, scratchpad, không commit), 8 kịch bản, tất cả đúng kỳ vọng (xem handoff mục 5.8).
- **Push** qua `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git`. CI: Mobile Quality CI success (47624063019, 47624066946); **E2E success (47624066895), 11/11 PASS**: AUTH-01 201, AUTH-02 200, AUTH-03 200, AUTH-04 401, REST-01 200, REST-02 200, REST-03 503 (contract), PLAN-01 201, PLAN-02 200, PLAN-03 200, AUTH-05 200.
- **Quét secret:** 0 giá trị `AUTH_ENCRYPTION_KEY`; 13 hex64 = digest sha256 image; 0 JWT; 0 Atlas; 0 artifact.
- Comment kết quả lên PR #7. Dừng để người dùng review.
- **Sau đó người dùng merge #7 lúc 07:54 UTC** (`6d5b003`). CI `main`: Quality 47625138344 success, E2E 47625138356 success.

## 10. Phiên 11: bàn giao cuối phiên (~08:10 UTC)
- Audit qua `gh`: `main` BE `b116ca4`, FE `d61ae37`, Admin `ae89789`, **Mobile `6d5b003`**, AI `9932854`, Docs `74d7ea5`. PR mở: Mobile #6 (`33bad9b`, ahead 1 / behind 3, `MERGEABLE`/`UNSTABLE`, E2E đỏ ở run cũ 47615043339), AI #6 (draft), Docs #4, #5.
- Local: 6 clone chính + 10 worktree sạch, mọi nhánh đã push; clone chính không bị chuyển nhánh. `.env` của clone Mobile được gitignore (không đọc nội dung).
- Credential nhúng trong `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI) **vẫn còn** (kiểm tra không in giá trị). Docs sạch.
- Dang dở / chưa xác minh: cập nhật nhánh PR #6 và chạy lại E2E (cần cho phép, câu hỏi 21); review #6; Task B; BE compose (câu hỏi 20); EAS env; gốc 503 AI trên Render; PLAN-01 AI hay fallback (câu hỏi 22); Việc 4 (AI #6); Phase D.
- Không chạy Render deploy, Modal, EAS; không đụng container `gastrowise-*`; không kết nối DB thật.

## 11. Phiên 12: hoàn thiện Mobile PR #6 (Task A)
- **Khôi phục (đầu phiên):** đọc handoff và log, đối chiếu với `gh`: khớp với cuối phiên 11 (Mobile `main` `6d5b003`; #6 `33bad9b`, nhánh hơn `main` 1 commit và thiếu 3; không có review hay merge mới). Mọi clone và worktree sạch. Báo cáo, chờ người dùng xác nhận.
- **Người dùng cho phép:** cập nhật PR #6 từ `main`, chạy lại CI/E2E, kiểm tra fallback của Planning, rà warm-up/retry/banner/lỗi itinerary (chỉ sửa khi có bằng chứng), chuẩn bị checklist thiết bị và cấu hình EAS. Không sửa BE, không đụng Atlas, không merge, không deploy.
- **Merge `main`:** `8790507` (`Merge branch 'main' into fix/mobile-render-cold-start`), không có xung đột (hai bên sửa các file khác nhau). Baseline sau merge: type-check sạch, test 46/46.
- **Lỗi 1, có bằng chứng (đọc BE `main` `b116ca4`):** `apps/planning-service/src/auth/jwt.strategy.ts` gọi Core `GET /api/v1/internal/users/:id/auth-status` (timeout 3000 ms, `acl/core-api.client.ts`) ở mọi request Planning có JWT, sau đó dùng `.catch(() => null)` và ném `UnauthorizedException` (401). Khi Core ngủ trên Render, Planning trả 401; `apiClient` của Mobile coi 401 (với request không phải login/register) là hết phiên, nên xoá token và gọi handler đăng xuất. Commit `23a6941` `[fix]: thien wake core before planning requests`: thêm `ensurePlanningReady()` (kiểm tra Core và Planning song song), dùng ở màn danh sách, generate và chi tiết. Test 49/49; mutation (bỏ Core) làm 3 test fail.
- **Planning: AI hay fallback?** Theo code: `ai-api.client.ts` gọi AI `POST /routes/optimize` (timeout 3500 ms). Lỗi 5xx, timeout hoặc mất kết nối → `solveGreedyHeuristic` (`optimizedBy = 'Gastronomic Greedy Fallback'`). AI trả 0 stop → `'Gastronomic Progression Heuristic'`. Lỗi 401/403/400/422 → ném lỗi, không fallback. `optimizedBy` được lưu trong itinerary và trả về client. Commit `8d60ea4` `[fix]: thien log planning solver in e2e`: PLAN-01 in thêm `optimizedBy` và số stop (chỉ log, không đổi điều kiện pass/fail). **Kết quả CI: `optimizedBy="Gastronomic Greedy Fallback" stops=2`**, nghĩa là itinerary trong CI không phải do AI tối ưu.
- **Phát hiện UI (có sẵn trên `main`, chưa sửa):** `itinerary/[id].tsx` luôn ghi "Hành Trình Tối Ưu Hóa Tuyến Đường AI" kèm `🤖 {optimizedBy}`; `ai-planner.tsx` luôn alert "AI đã tối ưu hóa xong", kể cả khi BE dùng fallback. Đề xuất PR riêng.
- **Lỗi 2, có bằng chứng (EAS):** `eas whoami` cho thấy máy đang đăng nhập bằng tài khoản owner của project. `npm run env:check:preview` (`eas env:list --environment preview`) fail: `expo config --json exited with non-zero code: 1`. Tái hiện bằng `EXPO_NO_DOTENV=1 npx expo config`: guard trong `app.config.js` chặn. Chạy với cờ thoát `GASTROWISE_ALLOW_LOCAL_API=1` (chỉ để đọc) thì ra "No variables found": **môi trường `preview` chưa có biến nào**. Commit `ff68337` `[fix]: thien move preview env guard to metro config`: guard chuyển sang `metro.config.js`; `app.config.js` trả về config, không kiểm tra gì; README cập nhật. Kiểm chứng:
  - `expo config` ở chế độ EAS: exit 0;
  - `eas env:list`: chạy được;
  - export ở chế độ EAS thiếu biến, URL LAN, hoặc `EAS_BUILD=true`: exit 1;
  - export với URL https (`--clear`): exit 0 và URL có trong file `.hbc`;
  - export kiểu CI: exit 0.
  
  Test mới (guard nằm ở Metro, không ở app config): 50/50; mutation (đưa guard về `app.config.js`) làm 1 test fail.
- **Phát hiện Metro cache:** lần export đầu không có `--clear` vẫn ra bundle không chứa URL https đã đặt (dùng lại transform cũ). Khi publish nên dùng `eas update … --clear-cache`.
- Docs Expo (AGENTS.md yêu cầu đọc bản v57) không mô tả cơ chế `process.env` lúc `eas update` bundle; phần guard dựa trên kiểm chứng thực nghiệm ở trên.
- CI `8d60ea4` và `ff68337`: Quality ×2 success, E2E success, 11/11 PASS. Comment lên PR: issuecomment-7454427071.
- **Review của người dùng trên `ff68337`:** màn chi tiết bỏ qua kết quả của `ensurePlanningReady()`. Commit `2d9dbc8` `[fix]: thien gate itinerary detail on planning readiness`:
  - mới `src/lib/api/planning.ts` (`withPlanningReady`, `fetchItineraryDetail`, `PlanningUnavailableError` không có `statusCode`);
  - màn chi tiết có trạng thái lỗi kèm "Quay lại" và "Thử lại" (force);
  - **7 thao tác** (reorder ×2, xoá stop, thêm stop, recalculate, status, xoá itinerary) đều đi qua gate;
  - 6 test mới (không gửi request, phiên giữ nguyên, GET có JWT khi sẵn sàng, force retry, timeout không xoá phiên).

  Test 56/56; mutation (bỏ `if (!ready)`) làm 4 test fail.
- **CI `2d9dbc8`:** Mobile Quality CI success (push 47628856752, PR 47628859899); **E2E success (47628859883) 11/11 PASS**; log không có JWT hay chuỗi Atlas; PR CLEAN. Comment: issuecomment-7454561548.
- Không sửa BE, không đụng Render, Modal, Atlas hay container `gastrowise-*`; không tạo biến EAS, không build, không publish, không merge.

## 12. Phiên 12: bàn giao cuối phiên
- Audit qua `gh`: `main` BE `b116ca4`, FE `d61ae37`, Admin `ae89789`, Mobile `6d5b003`, AI `9932854`, Docs `74d7ea5` (không đổi trong phiên). PR mở: **Mobile #6 `2d9dbc8`** (hơn `main` 6 commit, không thiếu commit nào, CLEAN, 0 review, 3 comment), AI #6 (draft), Docs #4, #5.
- Local: 6 clone chính + 10 worktree sạch; nhánh `fix/mobile-render-cold-start` đã push tới `2d9dbc8`. Clone chính không bị chuyển nhánh. Không đọc `.env`.
- Credential nhúng trong `origin` của 5 clone **vẫn còn**. Trong phiên này, lệnh kiểm tra remote ở đầu phiên đã in URL có token ra output terminal local (không gửi đi đâu, không ghi vào tài liệu). Cần thu hồi token.
- Dang dở: review và merge #6; BE PR cho `jwt.strategy` (401 → 503); Task B; BE compose; biến EAS và publish; test thiết bị thật; PR UI nhãn "AI tối ưu"; Việc 4 (AI #6); Phase D.

## 13. Phiên 13: Task B, Planning đọc `PORT` (BE PR #52)
- **Khôi phục:** GitHub khớp cuối phiên 12; `main` các repo không đổi; Mobile #6 `2d9dbc8` (0 review, `CLEAN`); AI #6 draft `bdc21f8`; mọi clone và worktree sạch, không có commit chưa push. Remote có token được che khi in.
- **Người dùng giao Task B**, cho làm trước khi #6 có review chính thức. Phạm vi: chỉ BE và Docs; không Render, không Docker up, không Atlas, không merge.
- Worktree `wt-be-planning-port` từ BE `main` `b116ca4` (fetch qua URL sạch), nhánh `fix/planning-render-port`.
- Baseline `jest apps/planning-service`: 57/57.
- Commit `6887463` `[fix]: thien support render planning port`: `planning-port.util.ts` (`resolvePlanningPort(env)`: `PLANNING_SERVICE_PORT` → `PORT` → `3003`, rỗng/khoảng trắng coi như chưa đặt, giá trị sai thì dừng khi khởi động), `main.ts` +2/−1, spec 7 test.
- Typecheck lần đầu báo TS2559 (kiểu `Partial<Record<...>>` không nhận `ProcessEnv`); đổi sang `Record<string, string | undefined>` giống `cors-origins.util.ts`.
- Kết quả:
  - Planning **64/64**; `test:microservices` **514/514**; tsc sạch; `build:shared` + `build:all` thành công; prettier sạch;
  - eslint: file mới sạch, `main.ts` còn 1 error và 1 warning có sẵn trên `b116ca4` (đã đối chiếu);
  - `jest src`: 10 test fail ở cây `src/` cũ (ngoài CI, không liên quan).
- Mutation: bỏ `PORT` thì 4/7 fail; đảo thứ tự thì 1/7 fail; khôi phục xong thì 7/7.
- Docker/local/CI: compose đặt cả hai biến = 3003; Dockerfile `ENV PORT=3003`; CI không đặt port, nên kết quả không đổi.
- [BE PR #52](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/52): CI pass (47630166517, 47630201489), `CLEAN`, chưa review, không merge.
- Chưa kiểm chứng: Render thật; `HEALTHCHECK`/`EXPOSE` 3003 trong Dockerfile nếu Render chạy bằng Docker; không được đặt `PLANNING_SERVICE_PORT` trên Render.
- Dang dở: review #52 và #6; BE `jwt.strategy` 503; BE compose; EAS; thiết bị thật; nhãn AI; AI #6; Phase D.

## 14. Phiên 13: bàn giao cuối phiên (audit 08:58 UTC)
- Audit qua `gh`: `main` BE `b116ca4`, FE `d61ae37`, Admin `ae89789`, Mobile `6d5b003`, AI `9932854`, Docs `74d7ea5` (không đổi). PR mở:
  - BE #52 `6887463`: `CLEAN`, check SUCCESS, 0 review;
  - Mobile #6 `2d9dbc8`: `CLEAN`, check SUCCESS, 0 review;
  - AI #6 `bdc21f8`: draft, `UNSTABLE`, check FAILURE;
  - Docs #4 `8258316`, Docs #5 (nhánh handoff).
- Local: 6 clone chính và 11 worktree sạch; clone chính không bị chuyển nhánh; local và GitHub khớp ở `wt-be-planning-port`, `wt-docs-m13-3`, `wt-mobile-cold-start`, `wt-ai-ai-fix`, clone Docs. Không có thay đổi chưa commit hay chưa push.
- Credential trong `origin` của 5 clone vẫn còn (không in giá trị). File secret tạm `ai-fix-e2e/core.env` vẫn còn (quyền 600).
- Thất bại trong phiên, đã xử lý:
  - typecheck đầu tiên TS2559, sửa trước commit;
  - một lần chạy Jest với `--testPathPatterns` không lọc được, chạy cả repo và làm lộ 10 test fail sẵn ở `src/` cũ; kết quả mutation vẫn đọc được, sau đó chạy lại đúng file spec;
  - lệnh prettier đầu tiên sai vì zsh không tách biến danh sách file.
- Không chạy Render, Modal, EAS, Docker up; không kết nối Atlas; không merge.
- Dang dở: review/merge BE #52 và Mobile #6; câu hỏi 23 (`jwt.strategy` 503), 24, 20, 14, 26–28; AI #6 (Việc 4); Phase D.
