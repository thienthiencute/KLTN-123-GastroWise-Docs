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
