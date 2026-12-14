# GastroWise — Bàn giao phiên làm việc

> **KHÔI PHỤC PHIÊN: bắt đầu từ [`HANDOFF_SESSION_54.md`](HANDOFF_SESSION_54.md)** (cùng thư mục, bàn giao phiên 54, đọc độc lập được, dành cho cả ChatGPT và Claude Code). File này là lịch sử đầy đủ phiên 5–54; GitHub luôn đúng hơn. Log phiên 54: `docs/session-logs/2026-12-14-SESSION-54-Q193-MOBILE-PR8.md`. Log phiên 53: `docs/session-logs/2026-12-14-SESSION-53-Q192-MOBILE-CI.md`. Log phiên 52: `docs/session-logs/2026-12-14-SESSION-52-RESTAURANT-IMPLEMENTATION.md`. Báo cáo audit phiên 51: `docs/audit/2026-12-14-restaurant-management-audit.md` (log `docs/session-logs/2026-12-14-SESSION-51-RESTAURANT-AUDIT.md`). Báo cáo triển khai phiên 50: `docs/session-logs/2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md`. Phiên 49: `docs/session-logs/2026-12-14-SESSION-49-TASTE-DNA-WEB.md`.

> **Phiên 56 (2026-12-14, ≈ 09:45–10:25 UTC, chạy song song với phiên 55 Modal), chuẩn bị bảo vệ khóa luận:** điểm vào là `docs/thesis/presentation/HANDOFF_PRESENTATION.md` trên nhánh `docs/thesis-presentation-prep` (**Docs PR #10**). Đã có outline slide VI/EN, kịch bản demo, bản đối chiếu bằng chứng. **PPTX chưa tạo** vì không có file mẫu `.pptx` (Q-P1). Phát triển nghiệp vụ (BE-1…BE-4, Admin-1) tạm dừng theo yêu cầu người dùng.

Cập nhật: 2026-12-14 ≈ 16:40 giờ VN (≈ 09:40 UTC, cuối phiên 54): **Người dùng merge Mobile PR #9 (Q192) lúc 09:26:06 UTC → Mobile `main` `2d4572c`. Q193 xong: merge `origin/main` vào Mobile PR #8 → head `9711ba2` (merge commit thường, không conflict, không force push). CI #8: Mobile Quality CI PASS (pull_request + push), End-to-End Integration Tests PASS; PR `CLEAN`, chưa merge. FE #21 vẫn 4/4. Cổng BE-1 ĐẠT; BE-1 chưa bắt đầu (chờ người dùng giao + Q194).**
- Diff PR #8 so với `main` trùng từng byte với diff Mobile-1 gốc; diff so với head cũ chỉ có `mobile-ci.yml`. Local: tsc 0, test 86/86.
- Không gọi production, không deploy.

Cập nhật: 2026-12-14 ≈ 16:10 giờ VN (≈ 09:10 UTC, cuối phiên 53): **Q192 = B, Q191 = CÓ (BE-4). Q192 xong: Mobile PR #9 `fix/mobile-ci-expo-doctor-warning` `248094d`, CI 3/3 xanh, `CLEAN`, chưa merge. DỪNG trước BE-1: Mobile PR #8 chỉ xanh sau khi người dùng merge Mobile #9 và nhánh #8 được cập nhật từ `main` (Q193).**
- **Mobile #9:** chỉ sửa `mobile-ci.yml`. Bước Expo Doctor vẫn chặn 19 check khác (tắt riêng check phiên bản bằng `EXPO_DOCTOR_SKIP_DEPENDENCY_VERSION_CHECK=1`); bước mới cho lệch minor/patch thành cảnh báo, lệch major hoặc lỗi lạ vẫn đỏ. Typecheck, test, export iOS/Android, E2E giữ nguyên. Không đổi dependency, không EAS.
- **Ghi chú:** doctor xếp `expo-router`, `react-native-screens` là lệch minor (4 gói còn lại là patch); cả 6 có trên `main` sạch `5019d76`.
- **BE-4 (Q191):** R04 (P0), R09, Q187 (upload GridFS), R14; sau BE-3, trước Admin-1.
- **Câu hỏi mới:** Q193 (cập nhật nhánh PR #8 sau khi merge #9), Q194 (BE-1 trả `rating: null` khi chưa có điểm). Không gọi production.

Cập nhật: 2026-12-14 ≈ 15:50 giờ VN (≈ 08:50 UTC, cuối phiên 52): **Mobile-1 → Mobile PR #8 `018af92`; Web-1 → FE PR #21 `3bcfe7b` (CI 4/4 xanh, `CLEAN`). Cả hai OPEN, không merge. DỪNG ở cổng BE-1: Mobile CI đỏ ở `expo-doctor` (lỗi có sẵn trên `main` do Expo SDK 58 ra bản vá mới) → Q192; Q191 vẫn chờ.**
- **Mobile-1** (R02, R20, Mobile R01, Q112): helper `src/lib/restaurant/display.ts`, bỏ SĐT `0912345678`, "Gò Vấp", Unsplash, điểm 4.8, giá mặc định, AI summary bịa; ẩn nút gọi/chỉ đường khi thiếu; badge đóng cửa. Test 86/86 (`main` 56), tsc 0, export iOS/Android OK, CI E2E PASS.
- **Web-1** (Web R01, Q112): ẩn điểm 3.0 mặc định của Core, dòng giá, `tel:` chỉ khi hợp lệ, bỏ 2 quán mẫu trong Yêu thích (+ migrate localStorage), không lưu giá trị giả khi khách bấm Yêu thích. Test 241/241 (`main` 220), lint = `main`, build OK, E2E Edge 30/30 × 2 (API giả lập cục bộ).
- **Production:** đúng 1 GET công khai không token; không ghi gì. Chưa bắt đầu BE-1/BE-2/BE-3/Admin-1.

Cập nhật: 2026-12-14 ≈ 15:30 giờ VN (≈ 08:30 UTC, đầu phiên 52): **Người dùng duyệt Q184–Q190, Q106, Q112 (APPROVED). Bắt đầu triển khai Restaurant Management & Data Governance: Mobile-1 → Web-1 → BE-1 → BE-2 → BE-3 → Admin-1, mỗi giai đoạn một PR, không merge, không deploy, không ghi Atlas.**
- **Khôi phục:** mọi `main` không đổi từ phiên 51 (BE `9b494df`, FE `9f326d4`, Admin `17b95ab`, Mobile `5019d76`, AI `c0d8124`, Docs `78bd74b`); chỉ Docs PR #9 mở; mọi worktree sạch; bằng chứng R01–R04, R06, R13 còn nguyên trên `main`.
- **Quyết định:** Q184 trả `null`; Q185 bản sửa chờ duyệt, bản công khai giữ nguyên tới khi duyệt; Q186 xoá mềm; Q187 upload ảnh qua BE; Q188 bỏ AI Tags & SEO giả; Q189 chặn khi thiếu tên/địa chỉ/toạ độ hoặc Demo, chỉ cảnh báo khi thiếu giá/giờ/ảnh/SĐT; Q190 thứ tự trên; Q106 BE ẩn Demo khỏi mọi API công khai; Q112 quán thiếu giá/ảnh vẫn công khai với nhãn "Chưa có …".
- **Câu hỏi mới:** Q191 (R04 BE, kiểm URL R09, endpoint upload Q187, R14 chưa thuộc giai đoạn nào → đề xuất BE-4 trước Admin-1).

Cập nhật: 2026-12-14 ≈ 15:25 giờ VN (≈ 08:25 UTC, cuối phiên 51, chỉ audit): **Admin PR #9 đã được người dùng merge (08:02:35 UTC → Admin `main` `17b95ab`, Vercel Production success 08:03 UTC). Đã audit toàn bộ nghiệp vụ Quản lý nhà hàng, Chất lượng dữ liệu và Duyệt quán. Kết luận: CHƯA ĐẠT, 5 P0 / 9 P1 / 8 P2. Không sửa code.**
- **P0:**
  - R01: BE `mapRestaurantToDTO` tự điền SĐT `0901 234 567`, giá, giờ, địa chỉ ([ĐO] 103/134 quán công khai hiện SĐT giả, 27 giá giả); form sửa của Admin ghi ngược các giá trị này vào DB;
  - R02: Mobile tự điền SĐT `0912345678`, ảnh Unsplash, địa chỉ "Gò Vấp";
  - R03: 30/134 quán công khai là demo (Q106);
  - R04: owner/admin chỉ có `restaurants.update` tự đặt được điểm đánh giá; Admin gửi cứng 5.0 khi tạo;
  - R05: admin có quyền duyệt tạo quán công khai ngay với giá/giờ/tags mặc định.
- **P1:** Admin chỉ tải 100 quán đầu; duyệt không có cổng chất lượng, hàng chờ không giải thích lỗi; món của quán ẩn lộ qua `/dishes`, `/dishes/:id`, `/restaurants/menu/all`; owner sửa quán đã duyệt lên ngay, `urlGoc` không kiểm URL; không audit sửa/xoá; xoá cứng; form thiếu ảnh/toạ độ/SĐT; Admin hiện ảnh picsum và "AI" giả; validation yếu.
- **Đúng:** RBAC ở BE (guard + kiểm sở hữu, quyền đọc từ DB mỗi request); bộ lọc công khai cho danh sách/chi tiết/nearby/gợi ý/chat/internal; duyệt/từ chối có audit và 409.
- **Kế hoạch (chờ duyệt):** Mobile-1, Web-1 → BE-1 → BE-2 → BE-3 → Admin-1. Câu hỏi mới **Q184–Q190**; cần thêm Q106, Q112.
- Đo production chỉ bằng `GET /restaurants` (2 trang) và `GET /dishes?limit=1`, không token. Không đụng DB, env hay code.

Cập nhật: 2026-12-14 ≈ 15:15 giờ VN (≈ 08:15 UTC, cuối phiên 50): **Hoàn thiện giao diện đăng nhập Web Admin → Admin FE PR #9 `feat/admin-login-ui-polish` `3331b7a` (từ `main` `edd6714`), CI 4/4 đạt, `CLEAN`, CHƯA merge, chờ người dùng review.**
- **Đầu phiên:** FE PR #20 đã được người dùng merge lúc 01:14:43 UTC → FE `main` `9f326d4`. Production `/profile/taste-dna` chưa được GET-kiểm.
- **A (2 con mắt):** trang chỉ render 1 nút; con mắt thứ hai là icon native `::-ms-reveal` của Microsoft Edge → ẩn bằng `.login-password-input::-ms-reveal` (rule đứng riêng, chỉ ô đăng nhập).
- **B:** xoá dòng `Gateway: <url>`; `axios.ts` và `NEXT_PUBLIC_API_URL` không đổi.
- **C:** bỏ `(Super Admin / Admin / Owner)` khỏi mô tả; logic role không đổi.
- **Validation:** lỗi theo từng ô (email trống, sai định dạng, mật khẩu trống, < 6 = `LoginDto`), `noValidate`, chặn submit lặp bằng `useRef`, giữ loading sau khi thành công, lỗi mạng/429 bằng câu tiếng Việt cố định. Luồng lưu token, kiểm role và điều hướng không đổi.
- **Kiểm thử:** `npm test` 213/213 (`main` 201); tsc 0 lỗi; lint 0 lỗi / 10 cảnh báo (bằng `main`); build OK; **E2E Edge 45/45 × 2** (Core local `9b494df` + Mongo tạm, không phải Atlas).
- Không đụng BE, AI, User FE, Mobile, DB, env.

Cập nhật: 2026-12-14 ≈ 08:15 giờ VN (≈ 01:15 UTC, cuối phiên 49): **Q182 = B (người dùng quyết định). Đã làm trang Thiết lập khẩu vị `/profile/taste-dna` → FE PR #20 `fix/web-taste-dna-navigation` `237ec6f`, CI 4/4 đạt, CHƯA merge, chờ người dùng review.**
- Dùng `GET`/`PATCH /api/v1/taste-dna/me` và `POST /api/v1/taste-dna/quiz` (không có endpoint mới). PATCH chỉ gửi trường đã đổi; payload và response được kiểm bằng zod.
- Navbar "Thiết lập khẩu vị AI" → `/profile/taste-dna`. `/preferences`, `/ai-planner`, `/itinerary` và wizard không đổi. Tab "Khẩu vị AI" giữ nguyên, thêm link "Chỉnh khẩu vị".
- Kiểm thử: `npm test` 220/220 (`main` 183); tsc 0 lỗi; lint 0 lỗi (474 cảnh báo, `main` 447); build OK; **E2E trình duyệt 45/45 × 2** (Core local `9b494df` + Mongo tạm, không phải Atlas).
- Không đụng BE, AI, Admin, Mobile, DB. Còn mở: Q183, tuỳ chọn C (`AiTasteDnaCard` có số tự đặt), D5 giao diện Nutrition, D4, audit Planning.


Cập nhật: 2026-12-14 ≈ 07:45 giờ VN (≈ 00:45 UTC, cuối phiên 48, chỉ audit): **FE #19 đã được người dùng merge (FE `main` `60f2bc8`, Vercel Production đã deploy). Đã audit lỗi nút "Thiết lập khẩu vị AI" mở màn hình Tạo lộ trình. Không sửa code.**
- **Nguyên nhân gốc:**
  - FE `src/components/layout/Navbar.tsx:328` dùng `ROUTES.PREFERENCES` (`/preferences`), mà route này là wizard Tạo lộ trình;
  - User Web chưa có trang thiết lập Taste DNA và chưa gọi `/taste-dna`; BE (`GET`/`PATCH /taste-dna/me`) và Mobile (`/profile/taste-dna`) thì đã có;
  - không có redirect hay middleware liên quan.
- **Đề xuất:** Q182 = B, trang `/profile/taste-dna` trên Web dùng API sẵn có; 1 PR chỉ ở FE, giữ nguyên `/preferences` và `/ai-planner`. Phát hiện phụ: `GET /taste-dna/vector/:userId` không có guard → Q183 (task BE riêng).
- **Người dùng quyết định ở đầu phiên 48:** Q180 = A (kiểm giao diện Nutrition trên Production); Q181 hoãn. D5 giao diện vẫn chờ người dùng bấm.
- **Docs PR #5 đã merge** (2026-12-13 16:22 UTC), nên bàn giao phiên 48 được ghi vào **Docs PR #9** (`docs/session-47-handoff`).

Cập nhật: 2026-12-14 ≈ 00:15 giờ VN (≈ 17:15 UTC ngày 13, cuối phiên 47): **Q177 xong (FE #19 `4b95d7a`), Modal nutrition đã deploy, Render Core đã nối Modal (GET 200). D5 = PARTIAL: API PASS, giao diện và portion BLOCKED. D4 chưa làm.**
- **Người dùng quyết định:**
  - Q177 YES;
  - Q163a: Claude deploy Modal;
  - Q163b: người dùng đặt biến Render;
  - Q178: nhánh Docs mới `docs/session-47-handoff`;
  - Q179: nghiệm thu ở mức kỹ thuật;
  - cách kiểm portion: người dùng tự thao tác trên Preview (Claude không POST vào production).
- **Docs PR #4–#8 đã được người dùng merge** (Docs `main` `78bd74b`). Các `main` khác không đổi.
- **FE #19:** `4b95d7a` sửa R1 (`toContributionRows`, loại trùng id) và R2 (`parseVietnameseDecimal` theo vi-VN), thêm 10 test; `npm test` 183/183, CI 4/4 đạt, `CLEAN`, chưa merge.
- **Modal:**
  - app `gastrowise-ai-nutrition` deployed từ AI `c0d8124`;
  - secret `gastrowise-ai-nutrition-secrets` tạo mới;
  - cần Modal client ≥ 1.7, vì workspace dùng image builder `2026.10`;
  - app A không bị đụng tới.
- **Render:**
  - lần đầu URL sai định dạng nên proxy tắt (503 nhanh);
  - người dùng sửa lại, và từ 17:06 UTC mọi route GET trả 200;
  - log Modal có 41 request khớp thời điểm, không có 401, 403 hay 5xx.
- **Bị chặn:**
  - Preview có Vercel SSO, và CORS của Core chỉ cho phép `https://kltn-123-gastro-wise-fe.vercel.app` → Q180 (đề xuất merge #19 rồi kiểm trên Production);
  - Q181: `rice_paper` official với nguồn FNDDS.
- **Vận hành:** sao lưu fail, issue #60 mở. Production vẫn **NOT READY**.

Cập nhật: 2026-12-13 ≈ 23:20 giờ VN (≈ 16:20 UTC, cuối phiên 46, chỉ tài liệu): **khôi phục + kiểm trạng thái thật + review FE PR #19 (xong mức code) + hướng dẫn Q163. PASS WITH CONDITIONS. Không sửa code, không merge, không deploy.**
- Phiên 46 có 2 phần: 46a (15:23–15:35 UTC, dừng giữa chừng, bàn giao chưa commit) và 46b (16:04–16:20 UTC, hoàn thiện; người dùng dừng vì context còn ít).
- **Người dùng quyết định:** **Q175** (merge #19 chỉ sau Q163 + GET Render nutrition 200); **Q176** (hoãn danh sách nguyên liệu đầy đủ, không mở rộng N4).
- **Trạng thái (16:05–16:13 UTC):** mains không đổi (BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`); #19 OPEN `CLEAN` `28052e0`, 0 review, 4 check pass; Render nutrition **503** (≈ 0.2 s khi ấm = chưa có biến), `/health` 200; Modal nutrition chưa deploy.
- **Review #19:** không có lỗi chặn về contract/số liệu; **R1** (nguyên liệu lặp trong công thức → trùng key/mục) và **R2** ("1.500" bị hiểu là 1,5 g) nên sửa trước khi merge → **Q177**; N3 rút lại; test 173/173.
- **Q163:** hướng dẫn từng bước + nghiệm thu ở `HANDOFF_SESSION_46.md` mục 6 (người dùng thao tác).
- **Vận hành:** sao lưu fail (07:51 UTC), issue #60 mở, quán demo công khai. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 ≈ 22:10 giờ VN (≈ 15:10 UTC, cuối phiên 45): **N4 (FE `/ai-nutri`) code xong. [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19) (`feat/ai-nutrition-n4-ui`, `28052e0`) CI xanh, `CLEAN`, chờ review. Không merge, không deploy.**
- **Người dùng duyệt kế hoạch N4; Q170–Q174 = DECIDED:**
  - Q170 YES: nhãn "Nguyên liệu được nhắc tới (không đầy đủ)"; task AI + BE sau;
  - Q171 YES: giữ card A;
  - Q172: section dưới phần ảnh;
  - Q173 YES: 35 s, chỉ client Nutrition;
  - Q174 YES: dịch + nguyên văn.
- **Kiểm thử:**
  - `npm test` 173/173 (`main` 68);
  - type-check 0 lỗi;
  - lint 0 error (447 warning, `main` 431);
  - build OK;
  - CI Node 20 success;
  - **E2E local 88/88 × 2**, gồm luồng ảnh A với YOLO thật.
- **`main` 6 repo không đổi (kiểm lại 15:14 UTC):** BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`.
- **Render (GET 15:02 UTC):** nutrition 503, `/health` 200.
- **Vercel:** tự tạo Preview. **Merge #19 sẽ tự deploy Production (Q175).**
- Câu mới: Q175, Q176.
- **Vận hành:** sao lưu fail (cả lần 07:51 UTC hôm nay), issue #60 mở, quán demo công khai. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 ≈ 12:40 giờ VN (≈ 05:40 UTC, phiên 44, chỉ tài liệu): **Q169a/Q169b = DECIDED; kế hoạch N4 (FE `/ai-nutri`) xong, chờ duyệt. N4 CHƯA CÓ CODE.**
- `main` 6 repo không đổi so với phiên 43 (BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`); BE #63/#64 đã merge; không PR code mở.
- Người dùng đã deploy lại Core + Planning trên Render. GET: Core nutrition **503** (N3a chạy, chưa đặt `NUTRITION_AI_SERVICE_URL`/`NUTRITION_INTERNAL_AI_KEY`), avatar 400, Planning `/health` 200. Kết quả 404 phiên 43 đã lỗi thời. Q161 chạy trên Render nhưng chưa xác minh (Q167).
- Q169a = YES (N4 ngay, không chờ `recipe_derived`); Q169b = YES (nút FNDDS, tách rõ khỏi chính thức, luôn hiện `reference_notice`).
- Audit: `/ai-nutri` đã có trên FE `main` và đang chạy nghiệp vụ A (giữ nguyên, N4 thêm section mới); API không trả đủ nguyên liệu của món bị chặn (Q170). Câu mới Q170–Q174.
- Sao lưu fail, issue #60 mở, quán demo công khai. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 ≈ 08:10 giờ VN (≈ 01:10 UTC, cuối phiên 43, chỉ tài liệu): **bàn giao phiên 43. Không còn PR code nào mở; Render chưa deploy `main`.**
- `main`: BE **`9b494df`** (có N3a #63 + Q161 #64), AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76` (đều CI success), Docs `74d7ea5` (#4–#8 mở).
- Phiên 43: khôi phục; dừng khi prompt Q161 được dán lại (Q161 đã làm); ghi Q162/Q164/Q165 (`9aa68de`); đồng bộ sau merge #64 (`d8b001e`); bàn giao này.
- Câu mới **Q169** (thời điểm N4, nút "xem tham khảo" FNDDS). Render nutrition 404. Sao lưu fail, issue #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 ≈ 08:05 giờ VN (≈ 01:05 UTC, sau bàn giao phiên 42, chỉ tài liệu): **BE PR #64 (Q161) đã merge; Q161 = HOÀN THÀNH.**
- `thienthiencute` merge [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64) lúc 2026-12-13 00:59:45 UTC.
  - BE `main` **`9b494df`** (`9b494df3e7f3f1f3a2031d89de05380cbf7521d5`; cha `ec50f56` + `8f0b74c`; cây trùng `8f0b74c`). CI `main` run 49048647340 success.
  - Đã kiểm trên `main`: N3a (#63) đủ, giới hạn nutrition 60/30 giữ nguyên; Q161 (`client-ip.ts`, guard dùng resolver, `docs/CORE-TRUST-PROXY.md`) có mặt.
- Render 01:01 UTC: nutrition vẫn **404**, tức chưa chạy N3a lẫn Q161. Còn lại: người dùng deploy, rồi xác minh log Render (`HANDOFF_SESSION_42.md` mục 8, Q167).
- Q162, Q164, Q165 giữ nguyên như đã quyết định. Repo khác không đổi. Không còn PR code nào mở. Sao lưu fail, issue #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 giờ VN (sau bàn giao phiên 42, chỉ tài liệu): **người dùng quyết định Q162, Q164, Q165** (chi tiết mục 18).
- Q162: giữ rate limit nutrition 60/phút GET, 30/phút POST serving.
- Q164: UI Nutrition hiển thị trạng thái "chưa có dữ liệu chính thức", không tự tạo số kcal/macros.
- Q165: giữ `INTERNAL_AI_KEY` phía app AI nutrition; Core dùng `NUTRITION_INTERNAL_AI_KEY`.
- Không đổi code, không đổi trạng thái repo nào. BE #64 vẫn chờ review. Sao lưu fail, issue #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 ≈ 07:50 giờ VN (≈ 00:50 UTC, cuối phiên 42): **BE PR #63 (N3a) đã merge; Q161 (IP client cho rate limit sau proxy Render) = code xong, chờ review.**
- `thienthiencute` merge [BE PR #63](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/63) lúc 2026-12-13 00:19:42 UTC.
  - BE `main` **`ec50f56`** (cây trùng `76facf0`); CI `main` success.
  - Lúc 00:44 UTC Render **chưa chạy** bản này (`/api/v1/nutrition/dishes` → 404).
- [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64), nhánh `fix/q161-core-trust-proxy`, commit **`8f0b74c`**.
  - CI xanh (run 49047182283, 49047220512; 912 test), `CLEAN`, 0 review.
  - **Chưa merge, không deploy, không đổi biến Render.**
- **Lỗi:** trên Render, mọi request tới Core từ proxy, nên rate limit theo IP (login, đăng ký, OTP, 2FA, nutrition) **chung một bucket cho mọi client**. Guard còn đọc `X-Forwarded-For[0]` (client tự ghi được) làm dự phòng.
- **Sửa:** resolver `apps/core-service/src/auth/guards/client-ip.ts`.
  - Khi `RENDER=true` (Render tự đặt): tin hop nội bộ (loopback/private) và tối đa 1 hop Cloudflare; địa chỉ kế tiếp là client.
  - Ngoài Render: TCP peer như cũ. `CORE_TRUST_PROXY=none` là công tắc tắt.
  - **Không dùng** `app.set('trust proxy')`: `1` → IP Render, `true`/`3`/dải Cloudflare → giả mạo được.
  - Giới hạn, thông báo 429, API, Nutrition, `main.ts` không đổi.
- **Test:** 830 → 912 (+82); mutation 19/19; E2E local 21/21 (lần đầu 6 FAIL do kit không tắt Core cũ, đã sửa kit). Phân loại **PASS WITH CONDITIONS**: chưa xác minh trên Render thật.
- Câu mới: Q166–Q168. `main` các repo khác không đổi. Sao lưu fail, issue #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 giờ VN (cuối phiên 41): **AI PR #11 (N2b) đã merge; N3a (BE proxy Nutrition) = code xong, chờ review.**
- `thienthiencute` merge [AI PR #11](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/11) lúc 2026-12-12 17:29:15 UTC, 39 giây sau khi push handoff phiên 40, nên `HANDOFF_SESSION_40.md` vẫn ghi "chưa merge".
  - AI `main` **`c0d8124`** (cây trùng `f449388`); CI `main` run 49004037883 success.
- [BE PR #63](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/63), nhánh `feat/ai-nutrition-n3a-proxy`, commit **`76facf0`**.
  - CI xanh (run 49043429108, 49043489598; 830 test), `CLEAN`.
  - **Chưa merge, không deploy, không đặt biến Render.**
- Core `/api/v1/nutrition/*`: 4 route text, guest dùng được, rate limit bằng `AuthRateLimitGuard` (60/phút GET, 30/phút POST).
  - **Chuyển nguyên** payload N2b (Q155). Key riêng `NUTRITION_INTERNAL_AI_KEY`, phải khác `INTERNAL_AI_KEY` (Q157).
  - Không có endpoint ảnh (Q160).
- **Test:** baseline `main` 701 → nhánh 830 (+129); mutation 17/17 bị bắt; E2E local với `nutrition_main.py` thật 125/125.
- Câu mới: Q161–Q165. `main` của các repo khác không đổi.
- AI #6 (draft cũ M13.3) bị `thienthiencute` đóng, không merge, lúc 2026-12-13 00:05:06 UTC.
- Sao lưu fail, issue #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 giờ VN (≈ 2026-12-12 17:30 UTC, cuối phiên 40): **AI Nutrition N2a đã merge; N2b (Nutrition API) = code xong, chờ review.**
- Người dùng `thienthiencute` merge AI PR #10 lúc 2026-12-12 17:12:57 UTC → AI `main` **`584cc39`** (chứa N2a `82ee8ea`), CI `main` run 49002332075 success.
- [AI PR #11](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/11) nhánh `feat/ai-nutrition-n2b-api`, commit `bf59c7c` + `f449388` (sửa test cô lập cho FastAPI 0.165 trên CI). **Chưa merge, Modal chưa deploy.**
- API `/nutrition/*` trên app riêng `nutrition_main.py` + Modal app riêng `gastrowise-ai-nutrition`; cổng Q156 (gram công thức cần nguồn `team_weighed_recipes` `verified`) → mọi món bị chặn, không có số chính thức. `main.py`, `/predict-food`, engine, dataset không đổi.
- Test local: `tests` 171 OK, `evaluation/tests` 36 OK, 24 OK; 6 đột biến đều bị bắt. Q146/Q153/Q156 đã trả lời; Q155 làm theo đề xuất; câu mới Q157–Q160.
- `main` repo khác không đổi (BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`). Sao lưu fail (lần cuối 12-12 10:00 UTC), issue BE #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-13 (cuối phiên 39): **AI Nutrition N2a (Nutrition Engine) = code xong, chờ review.**
- [AI PR #10](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/10) nhánh `feat/ai-nutrition-n2a-engine`, commit `82ee8ea` (cha `3848d77`). CI: xanh (run 49001757020, 49001784276; CLEAN). **Chưa merge, chưa deploy.**
- `app/nutrition/engine.py` thuần (không route/Modal/BE/FE); `/predict-food`, `best.pt`, `data/nutrition/`, `EMPTY_CATALOG` không đổi. Không món nào có số chính thức (`pho_bo`, `goi_cuon` → `reference_proxy`; còn lại `no_data`).
- Test local: `tests` 134 OK, `evaluation/tests` 36 OK, 24 OK; 4 đột biến đều bị bắt; `fdc_extract --check` OK (dump tải lại, SHA-256 khớp).
- Audit 4 `CLOSE` thiếu note + 7 `PROXY`: chỉ đề xuất, chưa sửa dataset (Q152/Q154). Câu hỏi mới Q155, Q156.
- `main` các repo không đổi (AI `3848d77`, BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`). Sao lưu fail (lần cuối 12-12 10:00 UTC), issue BE #60 mở. Deploy vẫn **NOT READY**.

Cập nhật: 2026-12-12 16:55 UTC (cuối phiên 38): **AI Nutrition N1 = DONE, đã merge.**
- Người dùng `thienthiencute` merge [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) lúc 16:49:33 UTC → AI `main` **`3848d77`**; commit N1 cuối **`918c7af`**. CI `main` run 48999914980 success.
- `main` khác không đổi: BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`.
- Render: avatar `bad-id` → 400; 134 quán công khai, trong đó 30 "(Demo)".
- Sao lưu fail (lần cuối 12-12 10:00 UTC), issue BE #60 mở. Kết luận deploy vẫn **NOT READY**.

**Phiên 38 (mới nhất): khôi phục + sửa N1 theo review + merge + bàn giao.**
- **Review của người dùng:** `dish_readiness()` chưa chặn `PROXY`. Commit `918c7af` `[fix]: thien tighten nutrition dataset readiness validation`:
  - license (`usable_for_values`) và độ tương đồng (`match_quality`) được kiểm **riêng** trong `ingredient_blockers()`;
  - `PROXY` và `UNMAPPED` bị chặn; `CLOSE` cần `match_note`;
  - `recipe_match_notes()` giữ ghi chú;
  - tham chiếu FNDDS cấp món không bao giờ thành `recipe_derived`.
- **Test:** `tests` **102 OK**, `evaluation/tests` **36 OK**, 3 file gốc **24 OK**; CI xanh.
- **Phạm vi:** `/predict-food` không đổi. Chưa có Nutrition API. `EMPTY_CATALOG` rỗng.
- **Dữ liệu:** cả 5 món chưa đạt `recipe_derived`; món nào cũng có proxy hoặc unmapped, nên cân thôi chưa đủ. 4 nguyên liệu `CLOSE` thiếu `match_note`: `chili_red_raw`, `lettuce_raw`, `shrimp_cooked`, `soy_sauce`. Cân đo, nguồn dữ liệu Việt Nam, nguyên liệu proxy vẫn cần xử lý.
- **Tiếp theo (chờ duyệt):** **N2 Nutrition Engine** (`HANDOFF_SESSION_38.md` mục 7). Câu hỏi mới Q152–Q154.

Cập nhật: 2026-12-12 16:45 UTC (cuối phiên 37): **AI Nutrition N1 = PASS WITH CONDITIONS**. Code + dữ liệu N1 trên nhánh AI `feat/ai-nutrition-n1-dataset` (1 commit `dc4cae4`, cha `deebfea`), [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) mở, CI **xanh** (run 48994020066), `CLEAN`, 0 review. **Chưa merge, chưa deploy.** [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) (N0) **đã được người dùng merge** 15:32:59 UTC → AI `main` **`deebfea`** (CI xanh). `main` khác không đổi: BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`. Render: avatar `bad-id` → 400, 134 quán công khai / 30 "(Demo)". Sao lưu fail (lần cuối 12-12 10:00 UTC), issue BE #60 mở. Kết luận deploy vẫn **NOT READY**.

**Phiên 37 (mới nhất): khôi phục + AI Nutrition N1 (dữ liệu, chờ review).**
- **License:** USDA FoodData Central **CC0 1.0** (đã xác minh, dùng được). Bảng thành phần thực phẩm Việt Nam 2007 **không tìm thấy license** → chỉ liệt kê, validator từ chối mọi số trỏ vào (Q145).
- **Dữ liệu** `data/nutrition/` (repo AI): 6 nguồn, 38 nguyên liệu map `fdcId` (13 exact / 16 close / 7 proxy / 2 unmapped), 5 món = 5 lớp `best.pt`. Phở, gỏi cuốn có tham chiếu FNDDS (công thức Mỹ, proxy); bánh mì, bún, bột chiên `no_data`. **Công thức nhóm chưa cân, mọi gram `null`.** Mọi số điền bằng `evaluation/nutrition/fdc_extract.py` từ bản dump FDC (không commit dump; bản tạm trong scratchpad đã mất khi phiên khởi động lại, phải tải lại nếu cần).
- **Code:** `app/nutrition/dataset.py` (schema + validator), không gắn catalog/route; `EMPTY_CATALOG` vẫn rỗng; `/predict-food` không đổi.
- **Test:** `tests` 93 OK (main 67), `evaluation/tests` 36 OK (main 29), 24 OK; CI xanh.
- Q143 (hardening A) người dùng chưa chọn; câu hỏi mới **Q145–Q151**.
- Chi tiết: mục 5.35 và `docs/session-logs/2026-12-12-AI-NUTRITION-N1.md`; báo cáo trong repo AI `docs/ai/NUTRITION_N1_DATASET.md`.

Cập nhật: 2026-12-12 15:35 UTC (cuối phiên 36): **AI Nutrition N0 = PASS WITH CONDITIONS**. Code N0 nằm trên nhánh AI `feat/ai-nutrition-n0-foundation` (5 commit, head `cadbefd`), [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) mở, CI **xanh** (run 48991273221, Python 3.12, torch 2.15.0, ultralytics 8.4.225: `tests` 67 OK gồm golden thật, `evaluation/tests` 29 OK, 24 OK, ruff fatal OK, startup smoke OK; PR `CLEAN`). **Chưa merge, chưa deploy.** `main` 6 repo không đổi so với phiên 35 (BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`). Render: avatar `bad-id` → 400, 134 quán công khai / 30 "(Demo)". Kết luận deploy vẫn **NOT READY**.

**Phiên 36 (mới nhất): AI Nutrition N0 (code, PR, chờ review).**
- **Quyết định mới:** hai nghiệp vụ AI độc lập.
  - **A. Image-based Food Recommendation:** `/predict-food` → Core `search-by-image`. Giữ nguyên API, model, pipeline, UI.
  - **B. AI Nutrition:** pipeline riêng.
  - Người dùng đã trả lời Q118–Q124, Q136–Q142 (mục 18 và log).
- **N0 gồm:**
  - regression test cho A: model giả + golden 10 ảnh với `best.pt` thật, có kiểm thử ngược;
  - package `app/nutrition/` độc lập, chưa gắn route;
  - audit dữ liệu dinh dưỡng: mọi số đều chưa xác minh;
  - benchmark YOLO + adapter RF-DETR (không cài `rfdetr`).
  - **`/predict-food` không đổi.**
- **Phát hiện:**
  - ultralytics có thể **tự `pip install pi-heif` khi đang xử lý request** nếu nhận ảnh rác (ảnh hưởng A, chưa sửa);
  - CLAHE làm giảm top-1 của A từ 0.70 xuống 0.66;
  - mAP50 ở chế độ predict là 0.714, còn 0.764 là số ở chế độ `val` (NMS multi-label).
- Chi tiết: mục 5.34 và `docs/session-logs/2026-12-12-AI-NUTRITION-N0.md`.

Cập nhật: 2026-12-12 15:00 UTC (cuối phiên 35): phiên 35 **chỉ đọc, không đổi code**. Gồm khôi phục, **audit + kế hoạch AI Nutrition Analysis** (PASS WITH CONDITIONS, báo cáo `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md`) và bàn giao.
- **Thay đổi trên GitHub sau phiên 34:** người dùng `thienthiencute` **đã merge [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62)** lúc 14:31:11 UTC → BE `main` **`2b5757f`**, Backend CI trên `main` success. Các `main` khác không đổi: FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- **Render Core đã chạy bản có #62**: `GET /api/v1/media/avatars/bad-id` → 400 "Invalid avatar id" (bản cũ trả 404). Lưu ý: id đúng định dạng nhưng không tồn tại vẫn trả 404 ở cả hai bản, nên không dùng làm fingerprint. **Chưa xác minh** `PUBLIC_GATEWAY_URL`, chưa upload thử.
- Vẫn 134 quán công khai / 30 "(Demo)", gợi ý `degraded`; sao lưu fail lần cuối 12-12 10:00 UTC; issue #60 mở. PR mở: AI #6 (draft), Docs #4–#8. Kết luận deploy vẫn **NOT READY**.

**Phiên 35 (mới nhất): AI Nutrition Analysis, audit và kế hoạch (chưa code).**
- Phạm vi người dùng chốt: 1 ảnh 1 món, 1 ảnh nhiều món, nhiều ảnh; dinh dưỡng từng món + tổng; chỉnh khẩu phần và tính lại; chỉ công nghệ miễn phí/mã nguồn mở; tách nhận diện, khẩu phần, tra cứu; không tạo số kcal/gram giả.
- Phát hiện mới:
  - **không có Nutrition Dataset nào** (chỉ dict viết tay);
  - core **không có rate limit** cho endpoint ảnh;
  - `best.pt` dùng **RAM đỉnh 1.5–1.6 GB** trên Mac CPU, trong khi Modal 2 GB còn chạy chung ViSoBERT (nguy cơ OOM);
  - license đã xác minh: Nutrition5k CC BY 4.0, FoodSeg103 Apache-2.0, USDA FDC CC0, Ultralytics AGPL-3.0.
- Đề xuất: kiến trúc 3 bước có enum nguồn, contract `/nutrition/analyze|recalculate|dishes`, UI `/ai-nutri`, milestone **N0–N7**, câu hỏi **Q136–Q142** (Q118–Q124 vẫn mở).
- Chi tiết: mục 5.33 và `docs/session-logs/2026-12-12-AI-NUTRITION-ANALYSIS-PLAN.md`.

Cập nhật: 2026-12-12 14:25 UTC (cuối phiên 34, đã audit lại GitHub + local): **F1 = PASS WITH CONDITIONS** (đủ bằng chứng E2E/test/CI; điều kiện: người dùng review/merge, deploy Render với `PUBLIC_GATEWAY_URL` đúng, kiểm upload thật một lần sau deploy).
- Audit cuối phiên 34:
  - `main` 6 repo không đổi: BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
  - PR mở: BE #62 (OPEN, CLEAN, CI xanh, 0 review), AI #6 (draft), Docs #4–#8.
  - Issue #60 OPEN, 0 comment. Sao lưu: lần chạy cuối fail 12-12 10:00 UTC.
  - Clone chính: 6 clone sạch, đều ở nhánh/commit cũ, không dùng để code.
  - Worktree: chỉ `wt-fe-card-redesign` và `wt-fe-honest-detail` có mục chưa track, đều là symlink `node_modules`.
  - `wt-be-avatar-storage`: sạch, HEAD `b53f057` == remote.
  - Docs local `ahead 1` chỉ vì push qua URL sạch; remote đã có commit.
  - Không còn container E2E.
- E2E với MongoDB thật **68/68 PASS**.
- `test:microservices` 701/701, `tsc` (`tsconfig.build.json`) 0 lỗi, `build:all` OK.
- [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) commit `b53f057`, nhánh `feat/avatar-gridfs-storage`. CI: **xanh** (Build, Typecheck, Lint & Test + Python Syntax Check, cả run push và pull_request), MERGEABLE/CLEAN.
- **Chưa merge, chưa deploy.** `main` 6 repo không đổi.
- Kết luận deploy vẫn **NOT READY**.

**Phiên 34 (mới nhất): F1 E2E + PR (PASS, chờ review/merge).**
- Khôi phục: GitHub khớp `aae82c1`; 8 file WIP trùng bản sao lưu `s33`.
- E2E chỉ cần thêm `GOOGLE_CLIENT_ID` giả (passport-oauth2 bắt buộc `clientID`). Script `wt-be-avatar-storage/.temp/avatar-gridfs-wip/s34/run-e2e.sh`.
- **Quyết định của người dùng:** upload >5 MB **giữ 413** (giống `main`), không đổi sang 400.
- Chi tiết: mục 5.32 và `docs/session-logs/2026-12-12-F1-AVATAR-GRIDFS-E2E-PR.md`.

Cập nhật: 2026-12-12 khoảng 14:05 UTC (cuối phiên 33, phần 2): người dùng **duyệt F1** (lưu avatar trong MongoDB GridFS). Code F1 **xong ở local, CHƯA commit, CHƯA push, CHƯA có PR**: unit/HTTP spec 21/21, `test:microservices` **701/701**, `tsc` OK, ESLint file mới 0 lỗi, `build:all` OK. **E2E với MongoDB thật CHƯA chạy được** (script dừng ngay khi core khởi động vì env test thiếu `GOOGLE_CLIENT_ID`; người dùng dừng phiên để bàn giao). Trạng thái F1: **PARTIAL**. `main` 6 repo vẫn không đổi; không có PR code mở.

**Phiên 33, phần 2 (mới nhất): F1 avatar GridFS (PARTIAL).**
- Worktree `/Users/thin/Developer/Gastrowise/wt-be-avatar-storage`, nhánh `feat/avatar-gridfs-storage` từ BE `main` `d8d3811` (chỉ ở local, chưa có trên GitHub). `node_modules` là symlink sang `KLTN-123-GastroWise-BE/node_modules` (lockfile trùng).
- 8 file thay đổi chưa commit; bản sao lưu trong `wt-be-avatar-storage/.temp/avatar-gridfs-wip/s33/` (`tracked.patch`, `untracked.tgz`, `run-e2e.sh`; `.temp` bị gitignore).
- Việc còn lại: sửa env của `run-e2e.sh` (thêm biến Google OAuth giả), chạy E2E, rồi commit, push, mở PR (đã được duyệt, không merge).
- Chi tiết: mục 5.31 và `docs/session-logs/2026-12-12-FREE-FIRST-AUDIT-COMPLETE.md` mục 5.

Trước phần 2: 2026-12-12 (cuối phiên 33, phần 1): phiên 33 **chỉ đọc, không đổi code**. Hoàn tất **audit Free-First** (PASS WITH CONDITIONS), báo cáo `docs/audit/2026-12-12-free-first-technology-audit.md`. `main` 6 repo không đổi so với phiên 32 (BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`); không có PR code mở. Kết luận deploy vẫn **NOT READY**.

**Phiên 33 (mới nhất, 2026-12-12): khôi phục + hoàn tất audit Free-First.**
- **Production thay đổi:** Render Core nay trả **404** cho review probe, tức **đã chạy bản có #56** (từ `d8d3811` trở lên). Vẫn 134 quán công khai, **30 "(Demo)"**, gợi ý vẫn `degraded`. Sao lưu: lần cuối fail 12-12 10:00 UTC. `GET /restaurants` giới hạn `limit` tối đa 100.
- **Free-First:** stack giữ nguyên, không cần thay. Rủi ro chính: **avatar upload lưu `diskStorage` sẽ mất trên Render Free** (filesystem tạm, R1); **ping giữ thức 2 service 24/7 vượt 750 giờ/tháng dùng chung** (R2); chưa có sao lưu (R3, đề xuất **Backblaze B2**: Cloudflare R2 không nhận header object lock qua S3 API mà script đang dùng); **`gemini-1.5-flash` đã bị tắt 2025-09-29** nên phân loại liên hệ luôn chạy fallback; `puppeteer` không dùng ở đâu; model sentiment ViSoBERT **không khai báo license**; Open-Meteo cần dòng ghi nguồn CC BY 4.0. Roadmap F1–F9, câu hỏi Q130–Q133.
- Chi tiết: mục 5.30 và `docs/session-logs/2026-12-12-FREE-FIRST-AUDIT-COMPLETE.md`.

Cập nhật: 2026-12-12 13:45 UTC (cuối phiên 32, bàn giao): phiên 32 **chỉ đọc, không đổi code**. Gồm 3 phần: khôi phục (PASS), **audit AI Nutrition Engine** (PASS WITH CONDITIONS, báo cáo `docs/audit/2026-12-12-ai-nutrition-engine-audit.md`), **audit Free-First Technology** (PARTIAL, người dùng dừng để bàn giao). `main` 6 repo không đổi so với phiên 31 (BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`); không có PR code mở. Kết luận deploy vẫn **NOT READY**.

**Phiên 32 (mới nhất, 2026-12-12): khôi phục + 2 audit chỉ đọc.**
- **Production thay đổi sau phiên 31:** Render Core trả **134 quán công khai** (phiên 31: 31): 30 demo + **103 quán Cluster01** (A 73, **B 22 thiếu giá**, **C 8 ảnh sai**) + "Mì Vịt Tiềm Minh Mẫn". Chưa rõ ai duyệt (Q125). Render vẫn trước #56; gợi ý `degraded`. Sao lưu: thêm run **2026-12-12 10:00 UTC fail**.
- **AI Nutrition:** YOLO11m **detect** (không seg), 5 lớp; test mAP50 **0.764**, mAP50-95 **0.437** (Claude đo, CPU Mac khoảng 107 ms/ảnh); dataset 1000 ảnh, 2/1000 ảnh nhiều lớp, không rõ nguồn/license; dinh dưỡng là dict viết tay theo khẩu phần, không nguồn, **mặc định 450 kcal cho món lạ**; BE bỏ `detections`; **Mobile AI Nutri là mô phỏng**; `ultralytics` AGPL-3.0 trong khi repo AI public không có LICENSE. Đề xuất P1 "recipe-first" + milestone N0–N5, chờ Q118–Q124.
- **Free-First (dở):** đã quét lockfile/license 4 repo JS + Python AI và dịch vụ ngoài trong code. Phát hiện: `react-leaflet` dùng **Hippocratic-2.1** (không phải OSI); `puppeteer` trong dependency BE nhưng không dùng trong `apps/`/`libs/`; Gemini `gemini-1.5-flash` (có fallback); tile OSM trực tiếp; QR Mobile qua `api.qrserver.com`; sao lưu cần S3 có Object Lock; BE/FE/Admin không có LICENSE. Chưa tra điều khoản dịch vụ, chưa viết báo cáo/roadmap.
- Chi tiết: mục 5.29 và `docs/session-logs/2026-12-12-AI-NUTRITION-FREE-STACK-AUDIT.md`.

Trước phiên 32: 2026-12-12 09:55 UTC (cuối phiên 31, bàn giao): phiên 31 làm **Admin FE duyệt nhiều quán cùng lúc**. [Admin FE PR #8](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/8) (`7806baf`) **đã được người dùng merge** lúc 06:17 UTC: Admin `main` **`edd6714`**, CI xanh, Vercel Production đã deploy. Các repo khác giống hệt phiên 30 (BE `d8d3811`, FE `6459537`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`). Không có PR code nào mở. Kết luận deploy vẫn **NOT READY** (sao lưu, Render Core cũ, demo công khai, issue #60).

**Phiên 31 (mới nhất, 2026-12-12): Bulk approval ở Admin FE (PASS WITH CONDITIONS).**
- Khôi phục: GitHub khớp bàn giao `69e5f6b`; Render vẫn trước #56 (fingerprint 200), 30/31 quán demo, gợi ý `degraded`; sao lưu vẫn fail.
- Trang `/data-quality?tab=review`: checkbox từng quán, checkbox header **chỉ chọn trang hiện tại**, thanh thao tác, dialog xác nhận, kết quả thành công/thất bại, refresh, reset selection khi đổi trang/tải lại.
- **Không thêm API, không sửa BE**: gọi tuần tự `PATCH /restaurants/:id/review` (BE kiểm `data_quality.approve`, trả 409 nếu quán không còn chờ duyệt, ghi audit từng quán).
- Test: `npm test` 201/201 (`main` cũ 169), `tsc` 0 lỗi, lint 0 lỗi, build đạt, CI xanh. **Chưa E2E UI với backend thật.**
- Chi tiết: mục 5.28 và `docs/session-logs/2026-12-12-ADMIN-BULK-APPROVAL.md`.

Trước phiên 31: 2026-12-12 05:40 UTC (cuối phiên 30, bàn giao): phiên 30 chỉ audit, **không đổi code**. GitHub giống hệt cuối phiên 29 (BE `main` `d8d3811`, FE `6459537`, Admin `003aee2`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`; không có PR code mở). Kết luận: **NOT READY FOR PRODUCTION DEPLOYMENT**. Render Core vẫn chạy bản cũ (khoảng `d14aa27`). Web production hiện 30 quán seed demo. Sao lưu không có secret nào. 178 quán Cluster01 thật vẫn quarantine.

Trước phiên 30: 2026-12-12 04:50 UTC (cuối phiên 29, bàn giao): người dùng đã merge **BE #58 (Q87), #59 (Q96), #56, #57** và **FE #18**. BE `main` `d8d3811` CI xanh 681/681. **Không còn PR code nào mở** ở BE/FE/Admin/Mobile. Còn mở: issue BE #60 (register/forgot/reset lộ email), sao lưu MongoDB theo lịch fail, Mobile dữ liệu giả (Q99), Q91, Q72, Q97, Q98, Q100.

**Phiên 30 (mới nhất, 2026-12-12): 3 audit chỉ đọc (PASS WITH CONDITIONS), không đổi code.**
- **Deployment:**
  - Render Core có #54/#55 nhưng **chưa có #56** (`GET /api/v1/reviews/restaurant/000000000000000000000000` vẫn trả 5 review bịa), nên đang chạy khoảng `d14aa27`/`b0307fa`, không phải `d8d3811`.
  - AI luôn `degraded` (fallback `nearby`).
  - Vercel FE `6459537` và Admin `003aee2` khớp `main`.
  - EAS: không có biến môi trường, không có channel; update `preview` khoảng 07/12.
  - Sao lưu fail vì `BACKUP_MONGO_URI` không có; repo và environment `production-backup` **không có secret nào**; restore drill cũng fail.
- **Demo trên User Web:**
  - 30/31 quán công khai là seed `seed:demo` M10.3 ("(Demo)", `isDemo`, batch `m10-3-demo-seed-20261203`), kèm 120 review demo; mọi mục gợi ý 100% demo.
  - BE `main` `publicVisibilityFilter` **không lọc `isDemo`**; mapper tự điền giá trị (N11).
  - FE có nội dung giả: favorites viết cứng, giỏ hàng/đặt đơn giả, đặt bàn giả, "178+ Quán"/"4.9 AI Rating", trang pháp lý "placeholder".
- **Dữ liệu thật** (không có Atlas, dùng archive local, SHA khớp):
  - 178 quán Cluster01 đều quarantine: A 111 sẵn sàng duyệt thủ công, B 46 thiếu giá, C 21 ảnh sai.
  - 0 món thật; 760 review Foody (nội dung của bên thứ ba).
  - Danh sách: `docs/audit/2026-12-12-cluster01-readiness.csv`.
- **Phát hiện:** quán "Mì Vịt Tiềm Minh Mẫn" tạo trên production lúc 04:10 UTC hôm nay, không rõ nguồn. Có thể production đang dùng DB staging (chưa xác minh).
- Chi tiết: mục 5.27 và `docs/session-logs/2026-12-12-DEPLOY-DEMO-REALDATA-AUDIT.md`.

**Phiên 28 (mới nhất, 2026-12-12): BE hardening Q87 + Q96 (PASS, chờ review).**
- **Q87:** fixture `admin` trong `owner-reviews.spec.ts` thiếu `reviews.moderate` sau #54; production đúng.
  - Sửa test, thêm case 403 cho admin không có quyền.
  - Nhánh `fix/q87-owner-reviews-ci`, commit `597e757`, [PR #58](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/58), CI **xanh**, `test:microservices` 639/639.
- **Q96:** `login()` trả 404 có email, khác thời gian, tài khoản Google-only ném lỗi.
  - Nay luôn chạy bcrypt (hash giả cùng cost) và trả cùng `401 Invalid credentials`.
  - Nhánh `fix/q96-prevent-email-enumeration`, commit `9e0c6a6`, [PR #59](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/59).
  - 11 test mới (5/11 fail trên `main`); suite 648/649 (fail duy nhất là Q87).
- **Ngoài phạm vi:** [issue #60](https://github.com/maanxx/KLTN-123-GastroWise-BE/issues/60) (register, forgot/reset password lộ email).
- Worktree: `wt-be-q87`, `wt-be-q96` (`node_modules` là symlink sang `wt-be-demo-accounts`).
- Chi tiết: `docs/session-logs/2026-12-12-BE-HARDENING-Q87-Q96.md`.

**Phiên 29 (mới nhất, 2026-12-12): đóng PR trùng, cập nhật 3 PR theo `main`, audit sau merge (PASS).**
- Q87: PR #61 (trùng #58) **đã đóng không merge**, xoá nhánh remote + local + worktree `wt-be-fix-owner-reviews-spec` (Q102 xong).
- Người dùng merge #58 (`b0307fa`, 04:26 UTC). Phiên 29 merge `main` vào 3 nhánh (không rebase, không force push), mỗi nhánh chỉ thêm 1 merge commit, không conflict, không sửa code:
  - BE #56 `37b8c40`: test reviews + owner-reviews 70/70, `test:microservices` 653/653, `tsc` OK, CI xanh;
  - BE #57 `54604f0`: seeding 21/21, 656/656, `tsc` OK, CI xanh; rà soát an toàn seed (mục 5.26);
  - BE #59 `c1d2942`: auth 76/76, 650/650, `tsc` OK, CI xanh; rà soát login (mục 5.26).
- Người dùng merge FE #18 (`6459537`, 04:25 UTC), #59 (`62cf46b`, 04:34:01), #56 (`9d82550`, 04:34:27), #57 (`d8d3811`, 04:34:40).
- Audit sau merge: tree của BE `main` `d8d3811` **trùng đúng** tree gộp local của 3 head PR (`141980c9e1`); 11 file đúng phạm vi; CI `main` success 681/681 (64 suite).
- Chi tiết: mục 5.26 và `docs/session-logs/2026-12-12-BE-HARDENING-Q87-Q96.md`, mục 6–9.

**Phiên 29, phần đầu (2026-12-12, chạy song song với phiên 28): Q87 làm lại, trùng #58.**
- Lúc khôi phục (GitHub còn như phiên 26), người dùng giao Q87. Phiên 28 đã mở #58 trước đó ít phút, nhưng phiên 29 chỉ thấy khi `gh pr create` trả số #61.
- Worktree `wt-be-fix-owner-reviews-spec` từ `main` `d14aa27`, nhánh `fix/owner-reviews-spec-permissions`, commit `3dc533c`, [PR #61](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/61). Chỉ sửa fixture: `admin` có `permissions: ['reviews.moderate']`, user khác `[]`. `node_modules` là symlink sang clone BE (untracked).
- Test: spec owner-reviews trước 35/36, sau 36/36; `test:microservices` 638/638 (61 suite); `npx eslint` trên file: 169 lỗi/8 cảnh báo, **giống hệt `main`** (lỗi `no-unsafe-*` có sẵn), 0 lỗi trên dòng sửa. CI #61 xanh, CLEAN.
- **#58 bao trùm #61** (cùng quyền + thêm case 403 cho admin không có `reviews.moderate`). Đề xuất: merge #58, đóng #61 không merge, xoá nhánh + worktree (Q102). Chưa đóng gì.
- Chi tiết: `docs/session-logs/2026-12-12-BE-HARDENING-Q87-Q96.md`, mục 6.

**Phiên 26 (mới nhất, 2026-12-11): Local Demo Accounts & Full Role Validation, phần kiểm thử (PASS WITH CONDITIONS).**
- **GitHub không đổi** từ phiên 25. Bàn giao `2f75249` của phiên 25 được push cùng phiên này.
- **Mật khẩu demo:** mật khẩu do Claude tự sinh ở phiên 25 đã bị xoá khỏi `.local-demo/env.sh`. Người dùng tự đặt; giá trị nằm ở `~/.config/gastrowise/demo-password.env` (0600). Không ghi ở đâu khác.
- **Kết quả (DB local, không Atlas):**
  - Seed chạy lặp lại được: PASS.
  - API: `main` 226/233, PR #56 230/233; **RBAC 103/103**.
  - Ẩn danh: `main` 13/20, PR #56 20/20.
  - Admin FE (Edge, 7 vai): **79/79**.
  - User FE: `main` 17/21, FE #18 + BE #56: **24/24**.
  - AI/Planning: 31/35.
  - Mobile: test 56/56, tương thích.
- **PR (không merge):**
  - [BE #56](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/56): ẩn review hidden/pending trên endpoint công khai, bỏ review bịa.
  - [BE #57](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/57): seed tài khoản demo + tài liệu.
  - [FE #18](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/18): trang và thẻ quán chỉ hiện dữ liệu thật.
  - CI: hai PR BE đỏ chỉ vì spec Q87; FE xanh.
- **Blocker còn lại:**
  - đăng nhập trả 404 cho email không tồn tại (lộ email): đổi auth, cần Q96;
  - CI BE (Q87).
- Chi tiết: mục 5.25 và `docs/session-logs/2026-12-11-LOCAL-DEMO-VALIDATION.md`.

**Phiên 25 (mới nhất, 2026-12-11): Local Demo Accounts & Full Role Validation (PARTIAL, người dùng dừng để bàn giao).**
- **Khôi phục:** người dùng đã merge [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) lúc 08:18:36 UTC, sau bàn giao `2a501d0`.
  - Admin `main` `003aee2`, CI xanh, Vercel Production.
  - BE `main` `d14aa27` CI vẫn đỏ (Q87). Render chưa kiểm tra.
- **Code BE (chưa commit, chỉ local):** worktree `wt-be-demo-accounts`, nhánh `feat/local-demo-accounts` từ `d14aa27`.
  - Gồm: `libs/shared/src/seeding/demo-accounts.ts` (+ spec 17 test), `scripts/seeding/seed-demo-accounts.ts`, script `npm run seed:demo-accounts`.
  - 11 tài khoản: 8 theo yêu cầu + 3 reviewer. Mật khẩu từ `GASTROWISE_DEMO_PASSWORD`. Guard chỉ cho DB loopback `gastro_core_test`/`gastro_planning_test`. Có `--reset`.
  - Jest seeding 21/21, eslint 0. Chạy thật trên Mongo local: apply rồi chạy lại ra `unchanged`, idempotent PASS.
- **Bộ chạy local (ngoài repo):** `/Users/thin/Developer/Gastrowise/.local-demo/` (`make-env.sh`, `up.sh`, `seed.sh`, `down.sh`, `tests/api_test.py`).
  - Port 27130/3940–3943/3950/3953; không đụng `gastrowise-*` hay port 8080. Stack **đã tắt**, volume `gw-demo-mongo-data` còn giữ.
- **Chưa có kết quả:** test API (lần 1 vấp 429 vì limiter theo IP tính cả lần thành công; lần 2 bị dừng), UI Admin/User, Mobile, AI (image `gw-demo-ai:9932854` chưa build xong).
- Phát hiện cần xác minh: `GET /reviews/all` công khai có thể lộ review `hidden` (F2); review mới gán `NEUTRAL` khi AI lỗi (F3).
- Chi tiết: mục 5.24 và `docs/session-logs/2026-12-11-LOCAL-DEMO-ACCOUNTS.md`.

**Phiên 24, phần 2 (2026-12-11): BE #54 + #55 đã merge → Admin FE push + mở PR #7 (PASS WITH CONDITIONS, chờ review/merge).**
- **Người dùng merge** BE #54 (`4f0dd6a`) và #55 (`d14aa27`) lúc 08:08 UTC.
  - Tree của BE `main` trùng bản gộp local đã chạy E2E (`f8400e2`, tree `10474a6`), nên bằng chứng E2E phần 1 áp dụng cho `main`.
  - Đối chiếu tĩnh mọi endpoint Admin FE gọi: đều có trên `main`. Không có chỗ không tương thích, không sửa code.
- **CI của BE `main` `d14aa27`: failure**, 637/638: `owner-reviews.spec.ts` "admin keeps using the existing review moderation API" (lỗi của test, đã biết từ phiên 23). Chưa sửa: người dùng cấm đổi repo khác (Q87).
- **Admin FE:**
  - `git reset --soft 2ae18ed` + `git add` 17 mục → commit **`510ac8e`** `[feat]: thien implement granular admin permissions`; xác minh trùng bản sao lưu s24;
  - tsc 0, test 169/169, lint 0E/10W, build OK;
  - push lần đầu (không force); [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) mở Ready, CI 4/4 success, CLEAN, 0 review, **chưa merge**.
- Chi tiết: mục 5.23 và `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md`, mục 10.

**Phiên 24, phần 1 (2026-12-11): E2E Admin FE Granular RBAC + Owner Reviews (PASS WITH CONDITIONS; chưa commit/push/PR).**
- **Khôi phục:** GitHub giống hệt bàn giao `653620c`. `wt-admin-rbac` đúng `d2241ba` + 17 mục chưa commit, trùng từng byte với sao lưu s23. tsc 0, test 169/169.
- **Không sửa code Admin FE.** Đối chiếu đầu việc 1–7 của người dùng với code: đã có hết từ phiên 22–23.
- **E2E** (BE gộp local #54 + #55 `f8400e2`, Mongo Docker tạm, đã xoá):
  - API: pha rỗng 5/5, pha đầy đủ **46/46**;
  - Edge headless (script mới `.temp/owner-reviews-e2e/ui_e2e.mjs`, 7 vai): pha rỗng **51/51**, pha đầy đủ **63/63**, có ảnh chụp và CSV.
- Sửa một kỳ vọng sai trong script: `/settings` chưa bao giờ nằm trên sidebar (kể cả `main`). Code không lỗi.
- Sau E2E: build lại bình thường; tsc 0, test 169/169, lint 0E/10W, build OK.
- **Chờ người dùng:** Q82 (squash, push, PR Admin FE), Q74–Q81, Q83–Q86.
- Sao lưu: `wt-admin-rbac/.temp/rbac-wip/s24/` (patch, file mới, bộ E2E kèm bằng chứng).
- Chi tiết: mục 5.22 và `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md`.

**Phiên 23 (2026-12-11): Owner Reviews + Real Analytics + E2E cho Admin FE (PARTIAL: code xong, E2E dở, người dùng dừng để bàn giao).**
- **Khôi phục:** GitHub giống hệt bàn giao `59179be`. `wt-admin-rbac` đúng `d2241ba` + 9 mục chưa commit, test 124/127.
- **Đã code (chưa commit):**
  - trang `/owner-reviews`;
  - helper `src/shared/lib/insights.ts` + component `MetricState.tsx`;
  - Dashboard và AI Insights viết lại chỉ với số liệu thật (Q71, Q73);
  - 2 file test mới; sửa 3 test luật route đỏ.
- **Kiểm chứng (Admin FE):** `tsc` 0; test **169/169**; lint 0 lỗi/**10** cảnh báo; build OK (17 trang).
- **E2E:**
  - BE #54 + #55 gộp local (worktree tạm `wt-be-e2e-rbac-owner`, detached `f8400e2`, không push): build OK, unit **637/638**. Test đỏ là test của #55 giả định admin không cần `reviews.moderate`, cần sửa khi merge.
  - Pha API "rỗng" **5/5** (xác nhận BE bịa 85%/4.8 và lượt lưu 24/21/18).
  - Pha API "đầy đủ" và E2E giao diện Edge **chưa chạy**.
- **Q74–Q78 chưa trả lời.** Claude dùng phương án đề xuất (log phiên 23, mục 4).
- Sao lưu: `wt-admin-rbac/.temp/rbac-wip/s23/`. Bộ E2E: `wt-admin-rbac/.temp/owner-reviews-e2e/`.
- Chi tiết: mục 5.21 và `docs/session-logs/2026-12-11-OWNER-REVIEWS-REAL-ANALYTICS.md`.

**Phiên 22 (mới nhất, 2026-12-10 → 2026-12-11): test Admin FE RBAC (PASS) + Owner Reviews / Real Analytics (PARTIAL, người dùng dừng để bàn giao).**
- **Khôi phục:** GitHub giống hệt bàn giao `0a46001`. Không có merge, review hay comment mới.
- **Task 1 (PASS):** thêm 4 file test cho Admin FE RBAC.
  - Kết quả: `tsc` 0 lỗi, test 127/127, lint 0 lỗi/12 cảnh báo, build OK.
  - Sửa AI Insights: hiện "—" thay vì "0+" nhà hàng khi thiếu `restaurants.read`.
  - Rà soát gating của mọi trang: khớp BE #54. #55 chỉ thêm module, không đổi contract cũ.
- **Người dùng chốt Q70–Q73:**
  - Q70: chấp nhận contract #55.
  - Q71: `analytics.read` mở thống kê tổng hợp, kể cả thống kê review; danh sách review chi tiết vẫn cần `reviews.read`.
  - Q72: owner xem review bị ẩn, chỉ đọc.
  - Q73: bỏ toàn bộ dữ liệu giả trên Dashboard, AI Insights và CSV.
- **Task 2 (PARTIAL):** đã đọc contract #55 và tìm ra 5 chỗ BE trả dữ liệu giả hoặc còn thiếu (mục 13).
  - Đã code: luật route owner-only `/owner-reviews`, mục sidebar, module `src/modules/owner-reviews/owner-reviews.ts`.
  - Chưa làm: trang `/owner-reviews` (sidebar của owner đang trỏ tới **404**), Q71/Q73 cho Dashboard/AI Insights, cập nhật test, E2E, Edge headless.
- **Tất cả thay đổi Admin FE chưa commit**, nằm trên `d2241ba`.
  - Sao lưu: `wt-admin-rbac/.temp/rbac-wip/s22/{tracked.patch,untracked.tgz}`.
  - Lúc bàn giao: `tsc` 0 lỗi; test **124/127** (3 test luật route viết trước khi có `/owner-reviews`, cần cập nhật); lint 0 lỗi/12 cảnh báo; build chưa chạy.
- Chi tiết: mục 5.20 và `docs/session-logs/2026-12-11-ADMIN-RBAC-TESTS-OWNER-REVIEWS.md`.

**Phiên 21 (2026-12-10): Owner Reviews API (BE PASS WITH CONDITIONS, PR #55 mở) + Admin FE RBAC tiếp (PARTIAL, chỉ local).**

**Dừng theo quy tắc:** BE #54 không cho owner xem hay quản lý review quán mình:
- `/admin/reviews` chỉ dành cho admin;
- `/reviews/restaurant/:id` trả review giả khi quán chưa có review;
- `PATCH/DELETE /reviews/:id` cần `reviews.moderate`.

**Người dùng chọn hướng A:**
- thêm API trong PR BE riêng, không sửa #54;
- owner chỉ được đổi `pinnedAt` và `isFeatured`;
- không ẩn, xoá hay kiểm duyệt review; không dùng review giả.

**BE:** [BE PR #55](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/55), nhánh `feat/owner-reviews-api` `9679133`, worktree `wt-be-owner-reviews`.
- Endpoint: `GET /admin/owner/reviews`, `PATCH /admin/owner/reviews/:id`.
- Test 565/565 (main 529). E2E thật 58/58. CI xanh.
- Merge thử với #54: không xung đột.

**Admin FE:** worktree `wt-admin-rbac`, commit `e94d98a` + `d2241ba` **chỉ local** (GitHub 404).
- Đã làm: Data Quality và `ReviewQueuePanel` theo `data_quality.*`; Dashboard và AI Insights gate từng widget (helper `dashboard-access.ts`); `auth.test.ts` viết lại.
- Kết quả: `tsc` 0 lỗi, test 43/43, lint 0 error / 12 warning, build OK.
- **Chưa làm:**
  - test helper mới (permissions, dashboard-access, permission-editor, render dialog);
  - tích hợp Owner Reviews (chờ contract #55 được chấp nhận);
  - E2E; kiểm tra giao diện;
  - squash, push, PR.

Chi tiết: mục 5.19 và `docs/session-logs/2026-12-10-OWNER-REVIEWS-API.md`.

**Phiên 20 (mới nhất, 2026-12-10): Admin FE Granular RBAC. PARTIAL: code dở dang trong worktree, chưa commit, chưa test, chưa PR.**
- **Khôi phục:** GitHub giống hệt bàn giao `ce0b56c`; `main` 6 repo không đổi; BE #54 vẫn mở (`1b3c9f4`, CI xanh, `mergeable=CLEAN`, 0 review). Workflow backup MongoDB theo lịch của BE **thất bại liên tục** (gần nhất 2026-12-10).
- **Task do người dùng giao:** Admin FE Granular RBAC tương thích BE #54 (người dùng cho bắt đầu trước khi #54 merge; trả lời Q63).
- **Đã làm (worktree `wt-admin-rbac`, nhánh `feat/granular-admin-permissions`, HEAD vẫn `2ae18ed`):**
  - đọc source BE #54 và xác nhận contract (không có điểm mơ hồ);
  - `src/shared/lib/permissions.ts` (catalog, `hasPermission/Any/All`, luật route, luật quản lý user);
  - guard + sidebar + Access Denied theo permission trong `AdminLayout`;
  - dialog Phân quyền (super_admin → admin) dùng `GET /admin/permissions` và `PATCH /users/:id/permissions`;
  - trang Restaurants, Menu, Reviews chuyển sang `/admin/*`; nút ở Restaurants, Menu, Reviews, Users, Contacts, Itineraries theo permission.
- **Chưa làm:** trang Data Quality + `ReviewQueuePanel`, Dashboard, AI Insights; cập nhật `auth.test.ts` (hiện 20 lỗi `tsc`, `npm test` không biên dịch được); test mới; build; E2E; commit/push/PR.
- **Sao lưu:** `wt-admin-rbac/.temp/rbac-wip/{tracked.patch,untracked.tgz}` (gitignored). **Không xoá worktree `wt-admin-rbac`.**
- Chi tiết: mục 5.18 và `docs/session-logs/2026-12-10-ADMIN-FE-RBAC.md`.

**Phiên 19, phần 2 (2026-12-09): Granular Admin RBAC. BE PASS WITH CONDITIONS (PR #54 mở); Admin FE PARTIAL (chưa code).**
- **Người dùng giao:** phân quyền chi tiết theo module.action cho Core, Planning và Admin FE.
  - Giữ 4 role. Chỉ super_admin cấp/thu hồi quyền. Admin mặc định không có quyền nào.
  - Owner chỉ thấy và thao tác dữ liệu của mình.
  - Có API quản trị riêng; API public giữ nguyên.
- **BE:** [BE PR #54](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/54), nhánh `feat/granular-admin-permissions` (worktree `wt-be-rbac`), commit `1b3c9f4`.
  - **Kết quả:** CI pass; test 602/602 (main 529/529); E2E thật 93/93 (Core + Planning + Mongo riêng).
  - **Mới:** 22 permission; `PermissionsGuard`; `PATCH /users/:id/permissions` (chỉ super_admin); `GET /admin/restaurants|menu-items|reviews|permissions`.
  - **Planning:** đồng bộ quyền qua Core auth-status.
- **Admin FE:** chỉ tạo worktree `wt-admin-rbac` (nhánh `feat/granular-admin-permissions`, không commit, chưa push) và chạy baseline (42/42, tsc/lint/build pass). Người dùng dừng trước khi code.
- **Lưu ý deploy:** sau khi merge BE, mọi admin hiện có có `permissions: []` (403 trên Admin API) cho tới khi Super Admin cấp quyền.
- **GitHub:** người dùng đã merge FE #17 (`d9d6c90`, 2026-12-08 18:30 UTC). Chi tiết: mục 5.17 và `docs/session-logs/2026-12-09-GRANULAR-RBAC.md`.

**Phiên 19, phần 1 (2026-12-09): Khôi phục + redesign Restaurant Card (FE #17 đã merge).**
- **Khôi phục:** GitHub giống hệt cuối phiên 18 (handoff `472d509`). Biến môi trường cho task ảnh đại diện vẫn thiếu toàn bộ, nên task đó vẫn BLOCKED. BE `75760b9` vẫn chỉ ở local.
- **Task mới do người dùng giao:** redesign `RestaurantCard` của Web người dùng (FE). Chỉ đổi UI, không đổi API, dữ liệu, favorite hay recommendation.
- **Kết quả:** [FE PR #17](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/17), nhánh `feat/restaurant-card-redesign` (worktree `wt-fe-card-redesign`), commit `45e6b3e` + `d15de27`. **Mở, chưa review, không merge.** CI và Vercel Preview xanh.
  - Ảnh 16:10; badge trạng thái nhỏ; tên 2 dòng; tối đa 3 tag + `+N`; địa chỉ 1 dòng; giá chuẩn hoá `30.000 – 150.000 ₫`.
  - `npm test` 50/50 (main 29/29), type-check pass, lint 0 lỗi (warning 445 → 436), build pass.
- **Sửa theo review của người dùng (`d15de27`):** `status` thiếu, rỗng hoặc không hợp lệ thì **không hiện badge** (trước đó suy ra `open`).
- **Còn lại:** Core mapper vẫn đổi `status` thiếu thành `'open'`, đổi giá thiếu thành giá mặc định (Q35). Chưa test thiết bị thật. Chi tiết: mục 5.16 và `docs/session-logs/2026-12-09-RESTAURANT-CARD-REDESIGN.md`.

**Phiên 18 (2026-12-09): Khôi phục + chuẩn hoá ảnh đại diện nhà hàng (BLOCKED, chờ biến môi trường).**
- **Khôi phục:** GitHub giống hệt cuối phiên 17 (không merge, review hay comment mới). `main` không đổi.
- **Task mới do người dùng giao:** thay ảnh đại diện không phù hợp của nhà hàng trên Atlas (`cluster01` / `gastrowise` / `restaurants`). Chỉ sửa `avatarUrl` và `rawPreserved.avatarUrl`; phải có backup, manifest, dry-run, rollback.
- **Khảo sát offline 178 quán** (xem trực tiếp từng ảnh): 146 ảnh món thật khớp tên; **17 logo mặc định ShopeeFood/NowFood**; **2 ảnh lệch tên** (Súp Hàu Cô Chi hiện ảnh hủ tíu bò viên); 2 nghi lệch; 178/178 trả HTTP 200. Nhận định "chỉ 3 ảnh trùng" của phiên 15 là thiếu.
- **Người dùng quyết định:** chỉ xử lý 21 quán; lưu ảnh trên Cloudinary gói Free; nguồn ảnh chỉ Pexels/Unsplash/CC0; Atlas dùng hai URI qua biến môi trường (`ATLAS_READONLY_URI`, `ATLAS_WRITE_URI`).
- **Công cụ:** BE nhánh `feat/restaurant-avatar-normalization`, commit `75760b9` (worktree `wt-be-avatar-normalization`). **Chỉ ở local, chưa push, chưa PR.** 19 test pass; E2E Mongo cô lập: apply chỉ đổi 2 trường, rollback khôi phục giống hệt.
- **Chưa làm:** kết nối Atlas, tìm ảnh, upload, ghi dữ liệu. Thiếu `ATLAS_*`, `CLOUDINARY_*` và key tìm ảnh (`PEXELS_API_KEY`). Chi tiết: mục 5.15 và `docs/session-logs/2026-12-09-AVATAR-NORMALIZATION.md`.

**Phiên 17 (2026-12-08): Khôi phục + Real Restaurant Dataset Expansion (chỉ nghiên cứu, lập kế hoạch).**
- **Khôi phục:** phát hiện **người dùng (`thienthiencute`) đã merge [BE PR #53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53) → `main` `7895336` và [Admin PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6) → `main` `2ae18ed` lúc 2026-12-08 09:35 UTC** (0 review chính thức). CI `main` của cả hai: success. Bản handoff phiên 16 (`65293a7`) còn ghi hai PR này "chờ review", nay đã sửa.
- **Task mới do người dùng giao:** audit khả thi để mở rộng dataset lên 500–1.000+ nhà hàng thật. Kết quả: [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8) `eb601fc`, nhánh `feat/restaurant-dataset-expansion-plan`, file `docs/data-ingestion/REAL_RESTAURANT_DATASET_EXPANSION_PLAN.md`. Trạng thái: **mở, chờ review**. Không ingestion, không import, không ghi DB nào.
- **Số liệu đo được:**
  - `gastro_core_test` (local, chỉ đọc) có 211 quán: 178 Cluster01 `closed` + quarantine, 30 demo, 3 fixture giả lập.
  - Mongo local không có `gastro_core_staging`.
  - OSM (Overpass) trong vùng TP.HCM: 3.085 `amenity=restaurant`; 1.353 có `cuisine`, 486 có `opening_hours`, 10 có tag ảnh.
- **Blocker code mới phát hiện:**
  - AI `app/db/mongo.py` gọi `find({})`, nạp cả quán đang quarantine;
  - mapper Core bịa giá, giờ, số điện thoại (đã biết từ Q35, giờ là điều kiện tiên quyết để import);
  - Planning tự điền `open 08:00` / `close 22:00` khi thiếu.
- **Sự cố bảo mật:** đầu phiên, Claude chạy `git remote -v`, làm token GitHub nhúng trong `origin` của 5 clone bị in ra output local (không gửi đi đâu). **Cần thu hồi token.** Chi tiết ở mục 5.14 và `docs/session-logs/2026-12-08-DATASET-EXPANSION.md`.

**Phiên 16 (2026-12-08): Audit kiến trúc upload và import ảnh (chỉ đọc).** Khôi phục ngữ cảnh (GitHub không đổi so với phiên 15), rồi audit 5 repo code trên `main` theo yêu cầu của người dùng. Kết quả nằm ở [Docs PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/7) `2bc13de`, nhánh `audit/image-upload-import-architecture`, file `docs/audit/IMAGE_UPLOAD_IMPORT_ARCHITECTURE_AUDIT.md`. Trạng thái: **mở, chờ review**; repo Docs không có CI. Kết luận chính:
- Chưa có upload ảnh cho quán hay món. Upload file duy nhất là avatar người dùng, ghi ra đĩa local của container Core (`uploads/avatars/`, không có volume). Không có SDK lưu trữ ngoài nào.
- **Critical:** Admin "Simulate AI Scan" (`src/app/menu/page.tsx:286-316`) ghi một món cố định (ảnh Unsplash, "98%") vào thực đơn thật.
- 9 avatar người dùng đang được commit trong `uploads/avatars/` của repo BE và đóng vào Docker image.
- Không có metadata nguồn ảnh. Ingestion có dry-run và idempotent, nhưng không kiểm tra URL ảnh còn sống và ghi đè ảnh món khi chạy lại.
- **Sửa lại nhận định phiên 15:** Web **không** ẩn ảnh món rỗng; `restaurant/[id]/page.tsx:77` điền ảnh Unsplash.
- Không sửa code nghiệp vụ, không đổi schema, không ghi DB. Chi tiết: mục 5.13 và session log `2026-12-08-IMAGE-DATA-INTEGRITY.md` mục 6–7.


**Phiên 15 (2026-12-08): Image Data Integrity.** Audit ảnh 178 quán Cluster01 (chỉ đọc, từ archive gốc): **không có ảnh nào bị mất**. Nguồn chỉ có 1 `avatarUrl` cho mỗi quán, và cả 178 ảnh được giữ nguyên. Sau đó làm hướng B và C theo quyết định của người dùng:
- [BE PR #53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53) `5240d02`: Core không còn trả ảnh `picsum.photos` giả cho quán và không lưu ảnh Unsplash khi tạo món; không có ảnh thì trả hoặc lưu `''`. Spec 15 test (trên `main`: 11 fail), `test:microservices` 529/529, CI xanh, **chờ review**.
- [Admin PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6) `796c3e1`: form món của Admin không còn gửi ảnh Unsplash khi ô ảnh trống. `npm test` 42/42, build OK, CI xanh, **chờ review**.
- [Docs PR #6](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/6) `b3e5ad2`: báo cáo `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md`, **chờ review**.
- **Atlas chỉ đọc: chưa kiểm tra**, vì chưa có thông tin kết nối read-only (người dùng sẽ tạo DB user riêng chỉ có quyền `read`).
- Không làm `images[]`, không backfill (người dùng quyết định: chỉ làm khi có yêu cầu gallery). Chi tiết: mục 5.12 và `docs/session-logs/2026-12-08-IMAGE-DATA-INTEGRITY.md`.

**Phiên 14 (2026-12-06 ~09:02 UTC):** chỉ khôi phục. Phát hiện **người dùng đã merge Mobile #6 (`5019d76`) và BE #52 (`11ff293`) lúc 09:00 UTC**. CI `main` của cả hai xanh (E2E Mobile `main` success).

**Phiên 13: Task B xong (đã merge ở `11ff293`, sau phiên 13).** [BE PR #52](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/52), nhánh `fix/planning-render-port` (worktree `wt-be-planning-port`, base `main` `b116ca4`), commit **`6887463`** `[fix]: thien support render planning port`. Planning chọn port theo thứ tự `PLANNING_SERVICE_PORT` → `PORT` → `3003` (hàm `resolvePlanningPort(env)`). Kết quả:
- Jest Planning 57 → **64/64**; `jest libs/ apps/` **514/514**;
- tsc và build sạch;
- mutation: bỏ `PORT` thì 4 test fail, đảo thứ tự ưu tiên thì 1 test fail;
- CI xanh (47630166517, 47630201489), `CLEAN`.

**Chưa thử trên Render thật, chưa đổi cấu hình Render.** Mobile #6 (`2d9dbc8`) và AI #6 (draft) không đổi. Chi tiết: mục 5.10.


**Phiên 12:** hoàn thiện [Mobile PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6) (Task A). Nhánh `fix/mobile-render-cold-start` đi từ `33bad9b` tới **`2d9dbc8`** (đã push, hơn `main` 6 commit, không thiếu commit nào, `CLEAN`, **chưa review, chưa merge**). Các thay đổi:
- merge `main` (`8790507`);
- sửa lỗi "Core ngủ → Planning trả 401 → Mobile đăng xuất" (`23a6941`, `2d9dbc8`);
- log solver ở PLAN-01 (`8d60ea4`);
- chuyển guard EAS từ `app.config.js` sang `metro.config.js`, vì guard cũ làm `eas env:list` hỏng (`ff68337`).

Test 56/56. CI trên `2d9dbc8`: Quality success, **E2E 11/11 PASS**. Itinerary trong CI do **Greedy Fallback** tạo, không phải AI. Biến EAS `preview` đã kiểm tra: chưa có biến nào. Chi tiết: mục 5.9.

**Phiên 11:** sửa REST-03 trong `scripts/e2e.sh` của Mobile (commit `d616d3f` `[fix]: thien align weather e2e contract`, nhánh PR #7). REST-03 giờ đòi **503 đúng contract** khi stack CI không có AI, và fail nếu nhận 200 (thời tiết bịa). E2E chạy hết 11 kịch bản, **tất cả PASS** (run 47624066895). **Người dùng đã merge [Mobile PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/7) lúc 07:54 UTC** (`main` = `6d5b003`, CI `main` xanh cả hai workflow: 47625138344, 47625138356). PR #6 vẫn mở, chưa review; E2E của #6 vẫn đỏ ở run cũ (nhánh behind `main` 3 commit). Chi tiết: mục 5.8.

**Phiên 10:** tạo Mobile PR #6 (Task A) và Mobile PR #7 (sửa CI E2E thiếu `AUTH_ENCRYPTION_KEY`). Cả hai **mở, chưa review, chưa merge**. Job E2E của cả hai vẫn đỏ: #6 vì thiếu key (#7 sửa), #7 vì test REST-03 mong 200 trong khi Core trả 503 đúng nghĩa (stack CI không có AI). **Chờ người dùng review và quyết định hướng sửa REST-03.** Chi tiết: mục 5.7.

**Task mới nhất (phiên 9): Mobile ↔ Backend (Render) connectivity.** Đánh giá: **PARTIAL**.
- Audit: xong. Báo cáo ở `docs/audit/MOBILE_BACKEND_CONNECTIVITY_AUDIT.md` (nhánh này).
- Task A (Mobile cold start): nhánh `fix/mobile-render-cold-start` = `33bad9b`, **[Mobile PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6) đã tạo ở phiên 10, đang chờ review**. Mobile Quality CI xanh; job E2E fail do lỗi có sẵn của workflow (thiếu `AUTH_ENCRYPTION_KEY`, xem mục 13).
- Task B (BE planning `PORT`): **xong ở phiên 13**, [BE PR #52](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/52) chờ review (người dùng cho làm trước khi #6 có review chính thức).
- Chi tiết: mục 5.6 và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md`.

**Task trước (vẫn mở):** AI Integration Stability & API Repair (Weather, Copilot, Recommend, Predict Food). Đánh giá: **PARTIAL**. Phase A (BE) xong và **đã merge** ([BE PR #51](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/51), `main` = `b116ca4`). Phase B (AI CI) xong và **đã merge** ([AI PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/7), `main` = `9932854`). Phase C (Web FE) xong và **đã merge** ([FE PR #16](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/16), `main` = `d61ae37`). Phase D (integration với AI thật) chưa làm.

**Milestone trước:** M13.3 (Admin Data Quality). Admin FE #5 và BE #50 đã merge. AI #6 vẫn draft, CI đỏ.

| Phần | Trạng thái |
|---|---|
| BE sửa tích hợp AI | **Đã merge** 2026-12-05 (`b116ca4`): PR #51, nhánh `fix/ai-integration-stability` (`6b5e87c` + `ffc9b55`). Spec riêng 38 test, `jest apps libs` 507/507, E2E 25 case với AI giả lập |
| AI ghim dependency (sửa CI) | **Đã merge** 2026-12-05 17:54 UTC (`9932854`): PR #7. CI `main` xanh (run 47550538353) |
| Web FE (F3, F4, F8) | **Đã merge** 2026-12-05 18:17 UTC (`d61ae37`): PR #16, nhánh `fix/ai-integration-ui` (`de1b52b`). Unit test 29/29, UI E2E 44/44 với AI giả lập. CI `main` xanh (run 47552774266) |
| Mobile, Admin | Không thấy lỗi cần sửa; chỉ cần kiểm thử lại sau khi BE đổi status code |
| M13.3 Admin FE #5, BE #50 | Đã merge (`ae89789`, `ab5daaf`), CI `main` xanh |
| AI #6 (M13.3 A8) | Draft, CI đỏ vì dependency. #7 đã merge nên giờ có thể merge `main` vào nhánh (Việc 4) |
| **Mobile cold start (phiên 9 + 12, Task A)** | [PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6) **đã merge** 2026-12-06 09:00 UTC (`5019d76`, 0 review chính thức). CI `main`: Quality + E2E success |
| **Mobile CI E2E `AUTH_ENCRYPTION_KEY` + REST-03 (phiên 10–11)** | [PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/7) **đã merge** 07:54 UTC (`6d5b003`; nhánh `446ffa1` + `d616d3f`). E2E 11/11 PASS; CI `main` xanh |
| BE planning `PORT` (phiên 9, Task B) | [PR #52](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/52) **đã merge** 2026-12-06 09:00 UTC (`11ff293`). Backend CI `main` success. Chưa kiểm tra trên Render |
| **Audit ảnh nhà hàng (phiên 15)** | Xong (chỉ đọc). 178/178 quán có 1 ảnh, 0 ảnh mất, 176 asset truy cập được. Báo cáo ở [Docs PR #6](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/6) |
| **Bỏ ảnh placeholder (phiên 15, hướng B)** | [BE PR #53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53) và [Admin PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6) **đã merge** 2026-12-08 09:35 UTC (BE `main` `7895336`, Admin `main` `2ae18ed`; 0 review chính thức). CI `main` success |
| **Kế hoạch mở rộng dataset (phiên 17)** | Xong (chỉ nghiên cứu). [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8) `eb601fc` **mở, chờ review**. Chưa ingestion hay import |
| **Chuẩn hoá ảnh đại diện (phiên 18)** | **BLOCKED.** Khảo sát xong; công cụ BE `75760b9` **chưa push** (nhánh `feat/restaurant-avatar-normalization`). Chưa ghi Atlas, chưa upload |
| **Audit upload/import ảnh (phiên 16)** | Xong (chỉ đọc). [Docs PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/7) `2bc13de` **mở, chờ review**. Không có thay đổi code |
| **Atlas chỉ đọc (phiên 15)** | **BLOCKED**: chưa có thông tin kết nối read-only |

**Phân loại nghiệm thu (cuối phiên 11):**

| Hạng mục | Phân loại | Căn cứ |
|---|---|---|
| (Phiên 24, phần 2) Admin FE Granular RBAC + Owner Reviews + Real Analytics | **PASS WITH CONDITIONS** ([Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) mở, CI xanh) | Commit `510ac8e`; tsc 0, 169/169, lint 0E/10W, build OK; E2E trên tree trùng BE `main`. Điều kiện: chờ review/merge; chưa thử với BE deploy; Super Admin phải tự cấp quyền; Q74–Q78 dùng phương án tạm |
| (Phiên 24, phần 2) BE `main` sau merge #54 + #55 | **CI đỏ** | Run 48742238596: 637/638, `owner-reviews.spec.ts` (test cũ của #55 mâu thuẫn với #54); cần PR BE riêng |
| (Phiên 24) E2E 4 vai với BE #54 + #55 (API + Edge headless + CSV) | **PASS** | API rỗng 5/5, đầy đủ 46/46; Edge rỗng 51/51, đầy đủ 63/63; ảnh chụp + CSV ở `wt-admin-rbac/.temp/owner-reviews-e2e/ui-*` |
| (Phiên 24) Task tổng "Admin FE Granular RBAC + Owner Reviews + Real Analytics" | **PASS WITH CONDITIONS** | Đủ bằng chứng unit/tsc/lint/build/E2E. Điều kiện: chưa commit/push/PR (chờ Q82); BE #54, #55 chưa merge; điểm BE ở log phiên 23 mục 7 còn; chưa thử trên deploy/dữ liệu thật; Q74–Q78 dùng phương án tạm |
| (Phiên 23) Admin FE Owner Reviews + Real Analytics: code + unit | **PASS** (chưa commit) | tsc 0, test 169/169, lint 0E/10W, build OK (17 trang) |
| (Phiên 23) E2E 4 vai với BE #54 + #55 + Edge headless | **PARTIAL** | Pha API rỗng 5/5; pha API đầy đủ và Edge/CSV chưa chạy (người dùng dừng để bàn giao) |
| (Phiên 23) Task tổng "Owner Reviews + Real Analytics + E2E" | **PARTIAL** | Chưa đủ bằng chứng E2E; chưa push/PR |
| Task tổng "AI Integration Stability" | **PARTIAL** | A, B, C đã merge; D (AI thật, Mobile/Admin) chưa làm |
| Phase A (BE #51) | **PASS** (đã merge) | jest 507/507, spec 38/38, E2E 25 case với AI giả lập, CI xanh trên `main` |
| Phase B (AI #7) | **PASS WITH CONDITIONS** (đã merge) | CI xanh trên `main`. Điều kiện còn lại: chưa build Docker thật, chưa redeploy Modal |
| Phase C (FE #16) | **PASS WITH CONDITIONS** (đã merge) | type-check sạch, test 29/29, lint 0 error, build pass, UI E2E 44/44 (desktop + mobile), CI `main` xanh. Điều kiện còn lại: chưa thử với AI thật, chưa kiểm tra bản deploy (Phase D) |
| Phase D (integration, AI thật) | Chưa bắt đầu | |
| Audit Mobile ↔ Render (phiên 9) | **PASS** (audit chỉ đọc) | Probe thật 2 host; hash bundle EAS khớp `dist/`; báo cáo `docs/audit/…` |
| Task A Mobile cold start (phiên 9 + 12) | **PASS WITH CONDITIONS** (đã merge `5019d76`) | Test 56/56, CI `main` xanh (E2E 11/11). Điều kiện còn lại: chưa test thiết bị thật; EAS `preview` chưa có biến, chưa publish; gốc 401 ở BE (`jwt.strategy`) chưa sửa |
| Sửa CI E2E Mobile (phiên 10–11, PR #7) | **PASS** (đã merge) | Phiên 11: E2E run 47624066895 chạy hết AUTH-01..05, REST-01..03, PLAN-01..03, cả 11 PASS; Mobile Quality CI success; CI `main` sau merge xanh. Key ngẫu nhiên, che trong log, không có artifact. Hạn chế: PLAN-01 chỉ kiểm tra `stops` là mảng (chưa xác minh nhánh tối ưu AI hay fallback, mục 13) |
| Task B BE planning `PORT` (phiên 13) | **PASS WITH CONDITIONS** (đã merge `11ff293`) | Jest 64/64, 514/514, CI xanh. Điều kiện: chưa thử trên Render thật |
| (Phiên 15) Audit ảnh Cluster01 | **PASS** (audit chỉ đọc) | Đọc trực tiếp archive (SHA khớp), đối chiếu kết quả chuẩn hoá 178/178, HEAD 176 asset |
| (Phiên 15) Bỏ ảnh placeholder BE #53 + Admin #6 | **PASS WITH CONDITIONS** (chờ review) | BE spec 15/15 (trên `main` 11 fail), 529/529, mutation 3/3 bị bắt, tsc/build sạch; Admin 42/42, build OK; CI xanh. Điều kiện: chưa review; chưa chạy UI thật với quán hoặc món không có ảnh; chưa kiểm tra dữ liệu Atlas |
| (Phiên 16) Audit kiến trúc upload/import ảnh | **PASS WITH CONDITIONS** (audit chỉ đọc) | Đọc code `main` của BE, Admin, FE, Mobile, AI, có file/dòng cho mọi kết luận. Điều kiện: chưa xác minh runtime (Atlas, Render, Modal, thiết bị); chưa review |
| (Phiên 18) Khảo sát ảnh 178 quán (offline) | **PASS** | Xem trực tiếp 178 ảnh; HTTP 200 cả 178. Điều kiện: chưa đối chiếu Atlas thật |
| (Phiên 18) Công cụ chuẩn hoá ảnh (BE `75760b9`) | **PASS WITH CONDITIONS** | jest 19/19, tsc/eslint sạch, E2E Mongo cô lập (rollback giống hệt). Chưa chạy Atlas/Cloudinary thật; chưa push, chưa review |
| (Phiên 18) Task tổng "chuẩn hoá ảnh" | **BLOCKED** | Thiếu `ATLAS_READONLY_URI`, `ATLAS_WRITE_URI`, `CLOUDINARY_*`, `PEXELS_API_KEY`; chưa xác nhận Render có dùng `cluster01/gastrowise` |
| (Phiên 17) Kế hoạch mở rộng dataset (Docs #8) | **PASS WITH CONDITIONS** (chỉ tài liệu) | Đọc code `main` BE/AI; đếm offline 178 quán; đếm `gastro_core_test` chỉ đọc; đo OSM qua Overpass. Điều kiện: số liệu Overture/FSQ, tỉ lệ kiểm chéo và lượng công xác minh chỉ là ước tính; chưa review |
| (Phiên 17) Bỏ ảnh placeholder BE #53 + Admin #6 | **PASS WITH CONDITIONS** (đã merge) | Đã merge, CI `main` xanh. Còn: chưa chạy UI thật với quán/món không ảnh, chưa kiểm dữ liệu Atlas |
| (Phiên 15) Atlas chỉ đọc | **BLOCKED** | Không có thông tin kết nối read-only |
| (Phiên 15) Task tổng "Image Data Integrity" | **PARTIAL** | Hướng B và C xong (PR mở); phần Atlas bị chặn |
| (Phiên 12) Planning AI hay fallback | **Đã xác định** cho CI | E2E log `optimizedBy="Gastronomic Greedy Fallback" stops=2`; stack có AI thật thì chưa kiểm |

GitHub là nguồn đúng nhất: kiểm tra PR và `main` trước khi tin file này. Nhật ký:
- `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md` (phiên 24)
- `docs/session-logs/2026-12-11-OWNER-REVIEWS-REAL-ANALYTICS.md` (phiên 23)
- `docs/session-logs/2026-12-09-AVATAR-NORMALIZATION.md` (phiên 18)
- `docs/session-logs/2026-12-08-DATASET-EXPANSION.md` (phiên 17)
- `docs/session-logs/2026-12-08-IMAGE-DATA-INTEGRITY.md` (phiên 14 và 15)
- `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md` (báo cáo audit ảnh; nằm trong Docs PR #6, nhánh `fix/image-placeholder-integrity`)
- `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` (phiên 9 và phiên 10, mục 6–8)
- `docs/session-logs/2026-12-06-AI-INTEGRATION.md` (phiên 5–8, bằng chứng chi tiết)
- `docs/session-logs/2026-12-05-M13.3.md` (phiên 1–4)

---

## 1. Tổng quan đồ án
GastroWise (KLTN nhóm 123): tìm quán ăn, gợi ý cá nhân hoá (Taste DNA, collaborative filtering, thời tiết), Copilot hội thoại, nhận diện món ăn qua ảnh, lập lộ trình ẩm thực tối ưu theo thời gian và ngân sách; có đánh giá cộng đồng và cổng quản trị.

Hai nghiệp vụ AI độc lập (từ phiên 35):
- **A:** gợi ý quán theo ảnh món (`/predict-food` → `search-by-image`), giữ nguyên.
- **B, AI Nutrition:** tra cứu dinh dưỡng theo món, chỉ hiện số từ dữ liệu chính thức. Luồng: app AI riêng → Core `/api/v1/nutrition/*` → section trên `/ai-nutri`.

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
- Backend deploy trên Render, **2 service riêng**: Core `https://gastrowise-core.onrender.com`, Planning `https://gastrowise-planning.onrender.com` (người dùng cung cấp ở phiên 9). Free tier ngủ khi rảnh: cold start đo được 28–33 s. Cấu hình FE còn nhắc `api-gastrowise.onrender.com` (chưa kiểm tra).
- Mobile Preview: EAS Update, project `d70c9ec7-d530-4621-9714-c610f600dcdc` (owner `minhman910`), branch `preview`, SDK 58, runtime `1.0.0` (policy `appVersion`). Bản publish 2026-12-05 18:38 UTC (group `620628fb-…`) được build từ `.env` local của clone Mobile.
- Web FE: mỗi PR có CI GitHub "Lint, Typecheck, Test & Build (Next.js Web User)" và Vercel Preview (project của owner `minhman`). `npm test` = `tsc -p tsconfig.test.json` + `node --test` (chỉ file trong `include` của `tsconfig.test.json`; không hiểu alias `@/`).
- **(Phiên 45) Test Web FE trên nhánh N4 (FE #19):** `npm test` thêm `--require ./scripts/test-alias.cjs`, nên test hiểu alias `@/`; có test `.tsx` (render bằng `react-dom/server`).
- **(Phiên 45) Vercel:** bot `vercel[bot]` tự deploy **Production** khi `main` FE có commit mới, và tạo Preview cho mỗi nhánh/PR.
- **AI Nutrition (nghiệp vụ B):**
  - **AI:** app riêng `nutrition_main.py`. Modal `modal_nutrition_app.py` → app `gastrowise-ai-nutrition`, secret riêng, key `INTERNAL_AI_KEY` của app; **chưa deploy**.
  - **Core:** `/api/v1/nutrition/*` (N3a, guest, 60 GET / 30 POST mỗi phút). Biến `NUTRITION_AI_SERVICE_URL`, `NUTRITION_INTERNAL_AI_KEY` **chưa đặt trên Render**, nên trả 503.
  - **FE:** section "Tra cứu dinh dưỡng món ăn" trên `/ai-nutri` (N4): axios riêng không JWT, timeout 35 s. FE #19 chưa merge.

## 3. Milestone hiện tại
**Phiên 46 (hiện tại): AI Nutrition N4: review [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19) xong mức code + hướng dẫn Q163.**
- #19 vẫn `28052e0`, chưa merge; R1/R2 chờ Q177.
- Theo **Q175**, merge chỉ sau khi Q163 xong và Render nutrition = 200. Q176: hoãn danh sách nguyên liệu đầy đủ.
- **Tiếp theo:**
  1. người dùng chọn Q177 (Claude sửa R1 + R2 nếu có);
  2. người dùng làm Q163 (`HANDOFF_SESSION_46.md` mục 6) → Claude GET nghiệm thu;
  3. người dùng merge #19.
- **Chi tiết:** `HANDOFF_SESSION_46.md`.

**Phiên 45: AI Nutrition N4 (User FE) code xong; [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19) chờ review/merge.**
- **Chuỗi đã merge:** N0 (AI #8), N1 (#9), N2a (#10), N2b (#11), N3a (BE #63), Q161 (BE #64).
- **Tiếp theo:**
  1. review #19;
  2. Q163: deploy Modal nutrition + 2 biến Render;
  3. merge #19 theo Q175;
  4. N4b Mobile hoặc task AI + BE danh sách nguyên liệu (Q176).
- **Chi tiết:** `HANDOFF_SESSION_45.md`. Phiên 39–44 không ghi vào mục này; xem mục 5.37–5.42 và `HANDOFF_SESSION_39.md`…`HANDOFF_SESSION_44.md`.

**Phiên 38 (hiện tại): AI Nutrition N1 đã merge (AI #9 → `main` `3848d77`, commit cuối `918c7af`).** Tiếp theo (chờ duyệt): **N2 Nutrition Engine** (engine thuần trong repo AI, chưa API, chưa BE/FE; xem `HANDOFF_SESSION_38.md` mục 7). Hardening A (Q143) vẫn chờ quyết định.

**Phiên 37 (hiện tại): AI Nutrition N1 (chuẩn bị dữ liệu) xong phần code/dữ liệu, [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) chờ review/merge.** N0 (#8) đã merge. Tiếp theo (chờ duyệt): trả lời Q145–Q151 → nhóm cân công thức → N2. PR hardening A (Q143) vẫn chờ quyết định. Không tự làm N2.

**Phiên 36 (hiện tại): AI Nutrition N0 xong phần code, [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) chờ review/merge.** Nghiệp vụ A (gợi ý món từ ảnh) giữ nguyên. Tiếp theo (chờ duyệt): PR hardening A; chuẩn bị dữ liệu N1; benchmark RF-DETR trên Modal app riêng. Không tự làm N1–N7.

**Phiên 35 (hiện tại): F1 đã merge ([BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62), BE `main` `2b5757f`) và đã deploy lên Render; còn kiểm `PUBLIC_GATEWAY_URL` + upload thật một lần.** Hướng tiếp theo người dùng ưu tiên: **AI Nutrition Analysis** (đã có kế hoạch N0–N7, chờ duyệt). F2–F9 chưa được duyệt.

**Phiên 34 (hiện tại): Free-First F1 xong phần code + E2E, [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) chờ review/merge.** F2–F9 chưa được duyệt.

**Phiên 33, phần 2 (hiện tại): Free-First, task F1 (avatar lưu bền vững trong MongoDB GridFS)**, đã được người dùng duyệt. Code xong ở local, chờ E2E rồi mới commit/push/PR. Các task Free-First khác (F2–F9) chưa được duyệt.

**Phiên 33 (hiện tại): chuẩn bị deploy production + Free-First.** Audit Free-First đã xong (báo cáo, roadmap F1–F9). Chưa có task code nào được duyệt; chờ người dùng chọn task và trả lời Q128, Q130–Q133.

**Phiên 32 (hiện tại): chuẩn bị deploy production (không đổi) + 2 hướng nghiên cứu do người dùng giao:** AI Nutrition Engine (đã có báo cáo, chờ quyết định Q118–Q124) và Free-First Technology Phase 1 (audit dở, chưa có báo cáo). Không có task code nào đang chạy.

**Phiên 31 (hiện tại): chuẩn bị deploy production, kèm task Admin FE do người dùng giao.** Bulk approval (Admin #8) đã merge và deploy Vercel. Kết luận deploy vẫn NOT READY; thứ tự ở mục 15 (phiên 30) không đổi.

**Phiên 30 (hiện tại): chuẩn bị deploy production (audit).** Kết luận NOT READY. Thứ tự gợi ý: sao lưu → issue #60 → ẩn demo + N11 (BE) → dọn nội dung giả (FE) → đưa dữ liệu thật lên (Atlas chỉ đọc, import quarantine, duyệt thủ công) → redeploy. Chưa có task code nào bắt đầu.

**Phiên 29 (hiện tại): Local Demo Accounts & Full Role Validation → BE hardening trước deploy, phần PR đã xong.** Mọi PR code của milestone đã merge (BE #56–#59, FE #18). Chưa đủ điều kiện deploy online: còn issue #60 (lộ email ở register/forgot/reset), sao lưu MongoDB fail, chưa xác minh Render chạy BE `main` mới, chưa có cách bootstrap super_admin production (Q100), Mobile còn dữ liệu giả (Q99).

**Phiên 26 (hiện tại): Local Demo Accounts & Full Role Validation, đã kiểm thử xong.** Phân quyền đạt; lỗi dữ liệu trung thực đã có PR (BE #56, FE #18); seed có PR (BE #57). Chưa đủ điều kiện deploy online: còn Q96 (đăng nhập lộ email), Q87 (CI BE), và chờ merge.

**Phiên 25 (hiện tại): Local Demo Accounts & Full Role Validation** (chuẩn bị demo và kiểm thử trước giai đoạn deploy online).
- Granular Admin RBAC: **đã merge hết** (BE #54/#55, Admin #7).
- Seed tài khoản demo: PASS WITH CONDITIONS (local, chưa commit).
- Kiểm thử vai, nghiệp vụ, AI: chưa có kết quả.
- Ảnh đại diện: vẫn BLOCKED.

**Phiên 24, phần 2 (hiện tại): Granular Admin RBAC, chờ merge Admin FE.**
- BE #54 và #55: **đã merge** (`main` `d14aa27`, CI đỏ vì spec).
- Admin FE: [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) mở, CI xanh, chờ review/merge.
- Ảnh đại diện: vẫn BLOCKED.

**Phiên 24 (hiện tại): Granular Admin RBAC, nghiệm thu Admin FE.**
- BE #54 và #55 vẫn chờ review.
- Admin FE: code + unit + E2E API + Edge đều PASS; chưa commit/push/PR (chờ Q82).
- Ảnh đại diện: vẫn BLOCKED.

**Phiên 23 (hiện tại): Granular Admin RBAC, hoàn thiện Admin FE (Owner Reviews + Real Analytics + E2E).**
- BE #54 và #55 vẫn chờ review.
- Admin FE: code xong, unit/tsc/lint/build PASS; E2E PARTIAL (pha API rỗng 5/5, chưa chạy pha đầy đủ và Edge). Chưa commit.
- Ảnh đại diện: vẫn BLOCKED.

**Phiên 22 (hiện tại): Granular Admin RBAC, giai đoạn hoàn thiện Admin FE.**
- BE #54 và #55 vẫn chờ review.
- Admin FE: test helper xong (PASS); Owner Reviews và Real Analytics mới làm một phần (PARTIAL), chưa commit.
- Ảnh đại diện: vẫn BLOCKED.

**Phiên 21 (hiện tại): Granular Admin RBAC.**
- BE #54 chờ review.
- BE #55 Owner Reviews API chờ review.
- Admin FE PARTIAL: 2 commit WIP chỉ ở local.
- Ảnh đại diện: vẫn BLOCKED.

**Phiên 20 (hiện tại): Granular Admin RBAC, phần Admin FE.** BE: PR #54 chờ review. Admin FE: PARTIAL (code chưa commit trong `wt-admin-rbac`). Ảnh đại diện: vẫn BLOCKED.

**Phiên 19, phần 2 (hiện tại): Granular Admin RBAC** (BE + Planning + Admin FE), thuộc phạm vi bảo mật/RBAC, nối tiếp Phase 2.2 (BE #45/#46, Admin #4). BE: PR #54 chờ review. Admin FE: chưa code. Restaurant Card (phần 1): đã merge. Ảnh đại diện: BLOCKED.

**Phiên 19 (hiện tại): Redesign Restaurant Card (Web người dùng)**, task UI do người dùng giao, gần nhất với M13.1 (hiển thị trung thực: không suy ra trạng thái khi thiếu dữ liệu). Trạng thái: FE PR #17 mở, chờ review. Chuẩn hoá ảnh đại diện (phiên 18) vẫn BLOCKED. Dataset Expansion vẫn chờ câu hỏi 42–51.

**Phiên 18 (hiện tại): Chuẩn hoá ảnh đại diện nhà hàng** (thuộc phạm vi Image Data Integrity / M13.1). Trạng thái: BLOCKED, chờ biến môi trường. Dataset Expansion (phiên 17) vẫn chờ câu hỏi 42–51.

**Phiên 17: Real Restaurant Dataset Expansion, giai đoạn Discovery & Feasibility.** Mới có kế hoạch (Docs #8). Giai đoạn tiếp theo (P0 → P4 trong mục 4.2 của kế hoạch) chỉ bắt đầu khi người dùng trả lời các câu hỏi 42–51. Image Data Integrity vẫn còn mở: hướng B đã merge, phần Atlas bị chặn.

**Phiên 16 (hiện tại): vẫn là Image Data Integrity**, thêm phần audit kiến trúc upload/import ảnh (Docs #7) để chuẩn bị nhập ảnh thật. Chưa có task code mới; người dùng sẽ chọn sau khi review.

**Phiên 15 (hiện tại): Image Data Integrity.** Gồm audit ảnh 178 quán Cluster01 (xong, 0 ảnh mất), bỏ ảnh placeholder ở Core và Admin (hướng B: BE #53, Admin #6, chờ review), lưu báo cáo audit (hướng C: Docs #6), và kiểm tra Atlas chỉ đọc (BLOCKED, chưa có thông tin kết nối). Task này thuộc phạm vi M13.1 (dữ liệu trung thực, không bịa).

Milestone trước (Mobile ↔ Render): Task A (Mobile #6) và Task B (BE #52) **đã merge** 2026-12-06. Còn: kiểm tra Planning trên Render, BE `jwt.strategy` 503, EAS env, test thiết bị.

Phiên 9–10: **Mobile ↔ Backend (Render) connectivity**: audit, Task A (Mobile, PR #6), Task B (BE planning port; phiên 13 xong, BE PR #52 chờ review). Phiên 10 thêm việc phụ: sửa CI E2E của Mobile (PR #7) vì nó đỏ với mọi PR; phiên 11 hoàn tất (REST-03), người dùng đã merge #7. Còn (cuối phiên 13): review/merge Mobile #6 và BE #52, BE `jwt.strategy` 503, EAS env, test thiết bị, kiểm tra Planning trên Render sau deploy. Task này nối tiếp phạm vi M13.1/M13.2 (độ ổn định khi deploy).

Trước đó: task "AI Integration Stability & API Repair", do người dùng giao trong phiên 5. Task này không nằm trong roadmap M13.0. Nó gần nhất với M13.2 (AI) cộng một phần M13.1 (fallback trung thực).

## 4. Mục tiêu task
**Phiên 46 (người dùng giao 2026-12-13):**
1. Khôi phục từ `HANDOFF_SESSION_45.md`, `HANDOFF_SESSION.md`, log phiên 45; đối chiếu Q162–Q176 với GitHub thật.
2. **Task A:** kiểm:
   - PR #19 (merge, review, CI, comment);
   - SHA `main` 6 repo, worktree local;
   - Render nutrition (chỉ GET), deploy.
3. **Task B:** review kỹ FE PR #19:
   - kiến trúc, contract BE N3a, guest/auth;
   - 401/429/503, timeout/mạng, validation, dữ liệu dinh dưỡng;
   - responsive, hồi quy nghiệp vụ A, test.
   - Có lỗi thì sửa trên nhánh, commit `[fix]: thien ...`.
4. **Task C:** chuẩn bị hướng dẫn Q163 từng bước, chưa được deploy hay đặt biến.
5. **Quyết định của người dùng:** Q175 (merge sau Q163 + GET 200), Q176 (hoãn danh sách nguyên liệu đầy đủ).
6. **Bàn giao:** cập nhật file này, tạo `HANDOFF_SESSION_46.md`, push Docs (không force).
7. Không merge, không deploy, không đổi Render/Modal/biến môi trường/Atlas.

Người dùng dừng phiên ở giữa Task B và yêu cầu bàn giao (MASTER SESSION HANDOFF PROTOCOL).

**Phiên 46b (người dùng giao lại 2026-12-13, "RECOVER FROM SESSION 45"):** khôi phục lại; A review toàn bộ #19; B sửa nếu có lỗi (`[fix]: thien ...`); C báo cáo nếu không; D chuẩn bị Q163 (app Modal, Dockerfile, dependencies, entrypoint, health, lệnh deploy, URL, key, 2 biến Render). Báo cáo trước khi thay đổi. Người dùng dừng phiên (context còn ít) trước bước sửa và yêu cầu bàn giao.

**Phiên 45 (người dùng giao 2026-12-13):**
1. Triển khai N4 theo kế hoạch phiên 44 đã duyệt, với Q170–Q174 (mục 18).
2. Worktree `wt-fe-ai-nutrition-n4`, nhánh `feat/ai-nutrition-n4-ui` từ FE `main` `6459537`. Chỉ sửa User FE.
3. Quy tắc dữ liệu:
   - giữ Q162/Q164/Q165/Q169;
   - không hiện số khi không có dữ liệu chính thức hợp lệ;
   - không đổi `null` thành `0`;
   - không nhân FNDDS theo khẩu phần;
   - 401 không chuyển `/login`.
4. Kiểm thử:
   - test data validation, API client, hooks, UI;
   - lint, type-check, test, build; E2E nếu được;
   - không làm hỏng luồng ảnh.
5. Bàn giao:
   - commit `[feat]: thien ...`, push, PR vào FE `main`;
   - không merge, không deploy;
   - cập nhật bàn giao: file này, `HANDOFF_SESSION_45.md`, log phiên 45.

Phiên 39–44: mục tiêu từng phiên ghi trong `HANDOFF_SESSION_39.md`…`HANDOFF_SESSION_44.md`.

**Phiên 38 (người dùng giao 2026-12-12):**
1. Khôi phục, chỉ lập kế hoạch.
2. Sửa validator N1 theo review PR #9: chặn `PROXY` và `UNMAPPED`, `CLOSE` cần `match_note`, không đánh đồng license với độ tương đồng; thêm regression test; commit `[fix]: thien tighten nutrition dataset readiness validation` trên nhánh #9, không merge.
3. Sau khi người dùng merge #9: cập nhật Docs PR #5, định hướng N2, tạo handoff phiên 38. Chỉ đổi repo Docs, commit `[docs]: thien update nutrition n1 handoff`.

**Phiên 37 (người dùng giao 2026-12-12):** (1) khôi phục, chỉ lập kế hoạch; (2) **N1 – Nutrition Dataset Preparation & Data Audit**: audit Bảng thành phần thực phẩm Việt Nam 2007 + USDA FDC (license, điều kiện, tải/lưu; không giả định dùng thương mại); mapping tên Việt/Anh, USDA id, chuẩn trên 100 g, tách nguyên liệu/món chế biến; 5 món thử nghiệm (công thức, định lượng tham khảo, nguồn, giả định, giới hạn; không tự tạo số); schema (catalog, ingredient mapping, recipe + serving weight, nutrition values + source, confidence); đánh giá tích hợp `app/nutrition/`. Giới hạn: chưa API, không đổi `/predict-food`, không dịch vụ trả phí, không tải dữ liệu lớn khi chưa xác minh license, không đưa dữ liệu giả vào catalog. Nhánh riêng, commit `[feat]: thien prepare nutrition dataset`, PR, không merge; (3) bàn giao.

**Phiên 32:**
- *AI Nutrition Engine:* phân tích dinh dưỡng từ ảnh cho 1 ảnh 1 món, 1 ảnh nhiều món, nhiều ảnh; nhận diện món/nguyên liệu, ước lượng gram, kcal/protein/carbs/fat/vi chất, kết quả từng món + tổng bữa, ghi nguồn và độ tin cậy. Ưu tiên miễn phí, mã nguồn mở, tự triển khai, tận dụng YOLO11m. Phiên này chỉ audit + kế hoạch.
- *Free-First Technology Phase 1:* audit 6 repo: framework, dịch vụ ngoài, hosting, DB; phân loại miễn phí / free tier / nguy cơ chi phí / trả phí-license thương mại; license dependency; phương án thay thế miễn phí; tác động; roadmap; danh sách test. Chỉ audit, chờ người dùng duyệt báo cáo trước khi code. Commit convention khi triển khai: `[feat]: thien ...`.

**Phiên 31 (người dùng giao 2026-12-12):** (1) khôi phục ngữ cảnh, chỉ lập kế hoạch; (2) "Admin FE – Bulk Approval for Restaurant Data Quality" tại `/data-quality?tab=review`: checkbox từng quán và theo trang, thanh thao tác, dialog xác nhận, duyệt độc lập từng quán, báo thành công/thất bại, refresh, reset selection; ưu tiên API có sẵn; kiểm RBAC; không chọn sẵn cả 155 bản ghi; giữ design system; branch riêng, commit `[feat]: thien add bulk restaurant approval`, PR, không merge (đề bài đầy đủ: log phiên 31 mục 2.1); (3) bàn giao.

**Phiên 30 (người dùng giao 2026-12-12, theo thứ tự, mỗi task chỉ audit và lập kế hoạch):** (1) khôi phục ngữ cảnh; (2) audit toàn bộ deployment trước khi redeploy; (3) "Remove Demo Content from User Web", giai đoạn audit + kế hoạch; (4) "Real Data Readiness Audit" cho 178 quán Cluster01; (5) bàn giao. Mọi task đều cấm sửa code, tạo branch hay worktree, commit code, deploy, ghi DB.

**Phiên 29 (người dùng giao 2026-12-12, theo thứ tự):** khôi phục ngữ cảnh → Q87 (sửa spec, PR) → dọn PR trùng #61 → sau khi người dùng merge #58: cập nhật #56, #57, #59 theo `main` (merge, không rebase/force push, không mở rộng phạm vi; #59 không đụng register/forgot/reset) → audit sau khi người dùng merge → bàn giao. Không merge PR, không Atlas/production, không chạy seed.

**Phiên 25:** tạo tài khoản demo cho từng vai trên DB local riêng (8 tài khoản, mật khẩu từ `GASTROWISE_DEMO_PASSWORD`, seed chạy lặp lại được, super_admin không qua đăng ký công khai). Sau đó kiểm thử thật: auth, Admin FE theo vai, owner isolation, User FE, Mobile và các luồng AI. Không deploy, không merge, không đụng production. Đổi schema/auth/bootstrap thì phải hỏi trước. Đề bài đầy đủ: `docs/session-logs/2026-12-11-LOCAL-DEMO-ACCOUNTS.md`, mục 2.

**Phiên 24, phần 2 (người dùng giao 2026-12-11, sau khi merge BE #54 + #55):** xác nhận merge; đối chiếu contract Admin FE với BE `main`; kiểm tra lại; gộp 2 commit WIP + 17 mục thành `[feat]: thien implement granular admin permissions`; push; mở PR vào `main`. Không merge, không force push, không xoá worktree, không đổi repo khác, không đưa `.temp`, secret hay fixture vào commit. Nếu contract không tương thích thì dừng và báo cáo.

**Phiên 24 (người dùng giao lại 2026-12-11, cùng task phiên 22–23):** tiếp tục "Granular Admin RBAC" trong `wt-admin-rbac` từ trạng thái thực tế.
- Q70–Q73 nhắc lại như đã chốt ở phiên 22 (mục 9).
- Phạm vi giữ nguyên: chỉ Admin FE, không sửa BE/FE/Mobile/AI/Docs trong task; không đọc `.env`; không thao tác DB thật; không tạo dữ liệu giả để test đạt; không merge; chưa push/PR khi chưa kiểm thử xong và người dùng chưa xác nhận.
- Kiểm thử bắt buộc: tsc, unit, ESLint, build, E2E 4 vai với #54 + #55, Edge headless.

**Phiên 23 (người dùng giao lại 2026-12-11, cùng task phiên 22):** tiếp tục "Owner Reviews, Real Analytics và E2E (Admin FE)" từ trạng thái thực tế.
- Phạm vi và giới hạn giữ nguyên như phiên 22: chỉ Admin FE trong `wt-admin-rbac`; không reset/rebase/branch mới; không đọc `.env`; không đụng DB thật; không tạo dữ liệu giả để test đạt; không push/PR trước khi kiểm thử xong và người dùng xác nhận.
- Kiểm thử bắt buộc: tsc, unit, ESLint, build, E2E 4 vai với #54 + #55, Edge headless. Đặc biệt phải xác nhận: owner scope, review ẩn chỉ đọc, owner không vào `/reviews`, `analytics.read` không cấp `reviews.read`, gating nhất quán, không còn số giả (kể cả CSV).

**Phiên 22 (người dùng giao 2026-12-11): Owner Reviews, Real Analytics và E2E (Admin FE):**
- Tích hợp `GET/PATCH /admin/owner/reviews` của #55 vào một trang riêng, tách khỏi `/reviews` của admin.
  - Owner không vào được `/reviews`.
  - Review bị ẩn hiển thị khác biệt và chỉ đọc.
  - Báo rõ lỗi 403/404/nghiệp vụ; không dùng review giả; không gửi `ownerId`.
- Q71: thống kê tổng hợp (kể cả review) theo `analytics.read`; danh sách review chi tiết theo `reviews.read`.
- Q73: bỏ dữ liệu giả trên Dashboard, AI Insights và CSV.
  - Thiếu dữ liệu, lỗi hay thiếu quyền thì hiện trạng thái tương ứng, không thay bằng 0.
  - Không làm vỡ layout khi rỗng hay lỗi.
- Kiểm thử: TypeScript, unit test, ESLint, build, E2E 4 vai (super_admin, admin, owner, user) với #54 + #55 ở local, Edge headless; 10 trường hợp bắt buộc (xem log phiên 22, mục 3, và yêu cầu gốc).
- Chỉ sửa Admin FE. Thiếu gì ở BE thì ghi nhận thành task BE riêng.
- Không đọc `.env`, không đụng DB, không merge. Chỉ push/PR khi mọi kiểm thử quan trọng đạt và không còn blocker.

**Phiên 22 (task 1): test helper còn thiếu + rà soát gating (Dashboard, AI Insights, Data Quality, các trang quản lý).** Không commit/push ở bước này.

**Phiên 19, phần 2 (Granular Admin RBAC):**
- Giữ `super_admin` (toàn quyền, quản lý permission của admin), `admin` (chỉ quyền được cấp), `owner` (chỉ dữ liệu nhà hàng mình), `user` (không vào Admin Portal). Không tạo role mới.
- Permission theo module + action; BE bắt buộc kiểm tra trên từng endpoint; FE ẩn menu, nút, action không có quyền.
- Thu hồi quyền có hiệu lực thực tế; admin không tự nâng quyền và không tác động được super_admin.
- Bổ sung của người dùng:
  - API quản trị riêng; giữ API public của Web/Mobile.
  - Chỉ super_admin quản lý role admin và permission.
  - Không cấp mặc định khi deploy; script hàng loạt (nếu có) chỉ dry-run, không tự chạy.
  - Rà toàn bộ điều kiện admin viết tay.
  - Owner chỉ thấy quán/menu của mình trong Portal.
  - Planning làm cùng đợt.
  - Test 6 nhóm.
- Quy trình: BE trước (PR riêng) → kiểm tra contract → Admin FE (PR riêng); contract ảnh hưởng Web/Mobile/AI thì dừng báo. Commit `[feat]: thien ...`. Không merge, không đụng DB thật.

**Phiên 19 (redesign Restaurant Card):**
- Ảnh tỷ lệ cố định; badge trạng thái nhỏ góc trên trái; nút yêu thích góc trên phải; rating góc dưới ảnh, nền bán trong suốt.
- Tên tối đa 2 dòng; tối đa 3 tag + `+N`; không sửa dữ liệu tags; ưu tiên tag có ý nghĩa, không hardcode theo quán.
- Địa chỉ 1 dòng; giá định dạng thống nhất; icon gọn; ưu tiên mobile; card cao đều trong danh sách.
- Chỉ UI/UX; không đổi API, schema, business logic, recommendation, favorite hay dữ liệu; không hardcode dữ liệu demo; không cài thư viện.
- Badge trạng thái chỉ hiện khi `status` thực sự hợp lệ (yêu cầu bổ sung của người dùng sau review).
- Nhánh `feat/restaurant-card-redesign`; commit `[feat]: thien redesign restaurant card UI` và `[fix]: thien correct restaurant status display`; PR, không merge.

**Phiên 18 (chuẩn hoá ảnh đại diện):**
- Mỗi nhà hàng có ảnh đại diện phù hợp với món đặc trưng hoặc loại hình ẩm thực. Không suy đoán món khi tên không đủ căn cứ (giữ ảnh cũ, đánh dấu kiểm tra thủ công).
- Không dùng một ảnh cho nhiều quán. Chỉ nguồn có giấy phép phù hợp. Không lưu base64 vào MongoDB.
- Chỉ cập nhật `avatarUrl`; giữ URL cũ trong `rawPreserved.avatarUrl`. Không đổi `_id`, `tenQuan`, `externalSourceId`, địa chỉ, toạ độ, đánh giá, trạng thái, dữ liệu xác minh/quarantine. Không xoá document.
- Bắt buộc: backup, manifest (`_id`, tên, URL cũ, URL mới), dry-run, rollback; không in secret; chỉ ghi khi đã xác minh đúng cluster/db/collection và người dùng đã duyệt dry-run.
- Branch riêng, commit `[feat]: thien ...`, không merge, không phát sinh chi phí. Task này không sửa Docs (bàn giao thì vẫn cập nhật Docs).

**Phiên 17 (Dataset expansion, chỉ nghiên cứu):**
- Đánh giá khả năng có 500–1.000+ nhà hàng thật, đang hoạt động, xác minh được, ưu tiên TP.HCM.
- Dữ liệu phải đủ cho search, filter, bản đồ, Taste DNA, AI Recommendation, Weather, Itinerary.
- Chỉ dùng nguồn hợp pháp. Không vượt CAPTCHA, login hay anti-bot.
- Không bịa giá, rating, giờ mở cửa, ảnh hay trạng thái.
- Không ghi Atlas hay `gastro_core`/`gastro_planning`. Không đổi 178 quán hiện có.
- Chỉ có một sản phẩm: báo cáo trong Docs, nhánh riêng, PR, không merge.

**Phiên 16 (Audit upload/import ảnh, chỉ đọc):** trả lời hệ thống đã có upload ảnh chưa, ảnh lưu ở đâu, Admin/Web/Mobile/AI dùng ảnh thế nào, và có nhập ảnh hàng loạt an toàn được không. Không sửa code nghiệp vụ, không đổi schema, không ghi DB, không tự chọn nhà cung cấp lưu trữ. Chỉ thêm báo cáo trong Docs (nhánh riêng, PR, không merge).

**Phiên 15 (Image Data Integrity):**
- Đối chiếu ảnh giữa nguồn Cluster01, dữ liệu sau khi chuyển và raw dataset. Không kết luận ảnh bị mất khi chưa đối chiếu nguồn thật.
- Không tự sinh ảnh và không dùng placeholder làm dữ liệu thật. Khi không có ảnh, trả giá trị đúng contract hiện tại; không đổi contract trước khi rà client.
- Atlas chỉ đọc, bằng DB user riêng có quyền `read`. Không ghi, không migration, không backfill.
- Không làm `images[]`, không backfill 178 quán cho tới khi có yêu cầu sản phẩm về gallery.

**Task AI Integration (phiên 5–8):**

Khôi phục hoạt động ổn định của Weather, Copilot, Recommend, Predict Food trên Web, Admin, Mobile. Yêu cầu:
- Sửa đúng nguyên nhân gốc. Không trả HTTP 200 cho request thất bại.
- Có timeout và xử lý lỗi nhất quán.
- Không log secret.
- Không đổi thuật toán hay trọng số khi chưa có bằng chứng.
- Không tắt test hay guard.
- Mỗi repo có thay đổi thì một branch và một PR riêng, ghi rõ thứ tự phụ thuộc. Không tự merge, không deploy.
- Bảng kết quả theo nghiệp vụ; không ghi PASS khi chưa chạy.

## 5. Đã hoàn thành

### 5.24 Phiên 25: Local Demo Accounts (PARTIAL)

- Khôi phục: Admin #7 đã merge (`003aee2`, Vercel Production); handoff `2a501d0` cũ ở điểm này.
- 5 worktree mới từ `main` của GitHub: `wt-be-demo-accounts` (nhánh `feat/local-demo-accounts`), `wt-demo-admin` `003aee2`, `wt-demo-fe` `d9d6c90`, `wt-demo-mobile` `5019d76`, `wt-demo-ai` `9932854`. Dùng `npm ci` riêng (lockfile khác clone); build BE, Admin, FE OK.
- Khảo sát: register ép `user`; **không có bootstrap super_admin**; schema không nhận `restaurant_owner` (owner lưu là `owner`); `seed-demo.ts` hardcode mật khẩu cho 12 user demo.
- Code seed `demo-accounts` (mục 7): 21/21, eslint 0, chạy thật idempotent.
- Bộ chạy local `/Users/thin/Developer/Gastrowise/.local-demo/`.
- Chưa có kết quả kiểm thử vai, nghiệp vụ, AI.
- Chi tiết: `docs/session-logs/2026-12-11-LOCAL-DEMO-ACCOUNTS.md`.

### 5.23 Phiên 24, phần 2: Admin FE push + PR #7

- Xác nhận BE #54 (`4f0dd6a`) và #55 (`d14aa27`) đã merge, đúng head đã chạy E2E. Tree `main` trùng bản gộp E2E `f8400e2`.
- Đối chiếu endpoint: tương thích hết, không sửa code.
- Gộp commit thành `510ac8e` (cha `2ae18ed`); kiểm tra trước và sau commit đều đạt; push lần đầu; [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) mở, CI 4/4 success, CLEAN.
- BE `main` CI đỏ (spec của #55), chưa sửa (Q87).

### 5.22 Phiên 24: E2E Admin FE (đạt hết, chưa commit)

**Khôi phục:** GitHub = bàn giao `653620c`. `wt-admin-rbac` = `d2241ba` + 17 mục chưa commit, trùng sao lưu s23. tsc 0, test 169/169.

**Đã xong (không sửa code Admin FE):**
- Build Admin FE với `NEXT_PUBLIC_API_URL` của proxy E2E, dựng stack tạm, chạy `seed`, `empty`, `fill`, `full`, cùng UI pha rỗng và pha đầy đủ.
- Viết `wt-admin-rbac/.temp/owner-reviews-e2e/ui_e2e.mjs`: Edge headless qua CDP, không thêm thư viện, mỗi vai một BrowserContext, đọc CSV qua Blob, chụp ảnh.
- Kết quả: API 5/5 + 46/46; Edge 51/51 + 63/63.
  - Đã xác nhận: owner scope; review ẩn chỉ đọc; owner không vào `/reviews`; `analytics.read` không cấp `reviews.read`; gating sidebar, route và nút nhất quán; Dashboard, AI Insights và CSV không còn số giả.
- Kỳ vọng `/settings` trên sidebar ở log phiên 23 bị sai (`main` cũng không có). Đã sửa script, không sửa code.
- Tắt stack, xoá `env.sh`, `seed.json` và log, build lại bình thường. tsc 0, test 169/169, lint 0E/10W, build OK.
- Sao lưu `.temp/rbac-wip/s24/`.

**Còn lại:** squash, push, PR (chờ Q82). Các điểm BE vẫn mở (mục 13).

Chi tiết: `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md`.

### 5.21 Phiên 23: Owner Reviews + Real Analytics (code xong, E2E dở)

**Khôi phục:** GitHub = bàn giao `59179be`; `wt-admin-rbac` = `d2241ba` + 9 mục chưa commit, test 124/127.

**Đã xong (chưa commit, trên `d2241ba`):**
- Trang `src/app/owner-reviews/page.tsx` theo contract #55:
  - lọc trạng thái, quán và tìm kiếm, có phân trang;
  - badge trạng thái, nổi bật, đã ghim;
  - review `hidden` chỉ đọc (không có nút);
  - ghim và nổi bật bằng `PATCH` một key; thông báo lỗi 403/404/400.
- `src/shared/lib/insights.ts` (trạng thái `ok/empty/error/forbidden/loading`, parser stats/favorites/tổng số, biểu đồ lộ trình 7 ngày, CSV an toàn) + `src/shared/components/ui/MetricState.tsx`.
- `dashboard-access.ts`: thêm `reviewStats` (`analytics.read`) và `activity` (`analytics.read` + `itineraries.read`); bỏ `readListTotal` (trả 0 khi lỗi).
- Dashboard và AI Insights viết lại: bỏ toàn bộ số giả đã ghi nhận ở phiên 21–22, kể cả CSV; sửa `tenNguoiDung` thành `userName`.
- Test: `owner-reviews.test.ts`, `insights.test.ts`; sửa `permissions.test.ts` (3 test đỏ + 4 test owner-only) và `dashboard-access.test.ts`.
- Kiểm chứng: tsc 0, test 169/169, lint 0E/10W, build OK.
- Đọc lại contract #55: GET trả cả review `hidden`, nên Q72 phần đọc được BE đáp ứng.
- E2E pha API "rỗng": 5/5.

**Dở dang:** E2E API pha "đầy đủ" (script có sẵn) và E2E giao diện Edge (chưa viết script).

Chi tiết: `docs/session-logs/2026-12-11-OWNER-REVIEWS-REAL-ANALYTICS.md`.

### 5.20 Phiên 22: test Admin FE RBAC + bắt đầu Owner Reviews

**Khôi phục (2026-12-10):** GitHub giống bàn giao `0a46001`. `wt-admin-rbac` sạch ở `d2241ba` (test 43/43).

**Task 1, PASS (2026-12-11, chưa commit):**
- 4 file test mới trong `src/shared/lib/__tests__/`: `permissions.test.ts`, `dashboard-access.test.ts`, `permission-editor.test.ts`, `permission-dialog.test.tsx`.
  - Dialog được test cả render (`react-dom/server`) lẫn tương tác. Dialog không dùng hook nên test gọi nó như hàm và kích hoạt handler thật.
  - Không cài thêm thư viện.
- Sửa `src/app/ai-insights/page.tsx`: số nhà hàng là `null` khi thiếu `restaurants.read` hoặc request lỗi, hiển thị "—" kèm lý do.
- Kết quả:
  - `tsc` 0 lỗi; test 127/127; lint 0 lỗi/12 cảnh báo; build OK.
  - Kiểm tra bằng đột biến: 3 lỗi được cài thử đều bị test bắt.
- Rà soát gating của Dashboard, AI Insights, Data Quality, Restaurants, Menu, Reviews, Users, Contacts, Itineraries: khớp BE #54. Sidebar và route guard dùng chung hàm.

**Task 2, PARTIAL (2026-12-11, chưa commit):**
- Đọc contract #55. Ghi nhận 5 điểm BE (mục 13).
- Code: `ownerOnly` + luật `/owner-reviews` trong `permissions.ts`; `isOwnerOnlyRoute`; mục sidebar "Đánh giá quán của tôi"; `src/modules/owner-reviews/owner-reviews.ts`.
- Dừng trước khi viết trang và test, theo yêu cầu bàn giao.

Chi tiết: `docs/session-logs/2026-12-11-ADMIN-RBAC-TESTS-OWNER-REVIEWS.md`.

### 5.19 Phiên 21: Owner Reviews API (BE #55) + Admin FE RBAC tiếp

**Khôi phục:**
- GitHub giống bàn giao `ea13cb1`.
- Code dở dang trong `wt-admin-rbac` trùng từng byte với `.temp/rbac-wip/`.

**Dừng vì BE #54 không đáp ứng** yêu cầu "owner quản lý review quán mình" (chi tiết ở mục 2 của log). Người dùng chọn hướng A.

**BE PR #55** (`feat/owner-reviews-api`, `9679133`, tạo từ `main` `7895336`):
- Module mới `apps/core-service/src/owner-reviews/`: controller, service, 2 DTO, spec; đăng ký trong `app.module.ts`.
- Chỉ role `owner`. Ownership lấy từ `Restaurant.ownerId`.
- `PATCH` chỉ nhận `isFeatured` và `pinnedAt`; key khác trả 400. Review của quán khác trả 403; review không tồn tại trả 404.
- Không có DELETE. Không có review giả.
- Test 565/565, E2E thật 58/58, CI xanh, `mergeable=CLEAN`, 0 review.

**Admin FE** (2 commit WIP local `e94d98a`, `d2241ba`; sao lưu ở `.temp/rbac-wip/patches/`):
- Data Quality và `ReviewQueuePanel` theo quyền `data_quality.*`.
- Dashboard và AI Insights gate từng widget, không dùng endpoint công khai để vượt quyền.
- `auth.test.ts` viết lại; `tsconfig.test.json` sẵn sàng cho test `.tsx`.
- Kết quả: `tsc` 0, test 43/43, lint 0 error / 12 warning, build OK.
- Kết quả task: BE **PASS WITH CONDITIONS** (chờ review); Admin FE **PARTIAL**.

### 5.18 Phiên 20: Admin FE Granular RBAC (PARTIAL, chưa commit)
- **Khôi phục (chỉ đọc):** GitHub = bàn giao `ce0b56c`. Kiểm tra biến môi trường task ảnh: vẫn thiếu toàn bộ.
- **Contract BE #54 đã xác nhận** từ source `wt-be-rbac` (bảng đầy đủ: mục 3 của `docs/session-logs/2026-12-10-ADMIN-FE-RBAC.md`). Điểm quan trọng cho FE: `/auth/profile` và login trả `permissions` **đã lưu**, nên FE tự áp `effectivePermissions` (chỉ role `admin`); `PATCH /users/:id/permissions` trả SafeUser (`id`, không `_id`); target không phải admin → 400.
- **Code Admin FE (chưa commit; 8 file sửa +416/−180, 5 file mới):** `permissions.ts`, `auth.ts`, `AdminLayout.tsx`, `ApiErrorNotice.tsx`, `modules/users/{permission-editor.ts, PermissionManagerDialog.tsx, PermissionManager.tsx}`, trang `users`, `restaurants`, `menu`, `reviews`, `contacts`, `itineraries`. Chi tiết từng file: mục 4 của log.
- **Kiểm tra trên code dở dang:** `tsc` 20 lỗi (đều ở `__tests__/auth.test.ts`); lint 0 error / 12 warning; `npm test` FAIL ở bước biên dịch; build và E2E chưa chạy.


### 5.17 Phiên 19, phần 2: Granular Admin RBAC
- **Audit (chỉ đọc):** gap G1–G7. Chi tiết ở mục 1 của `docs/session-logs/2026-12-09-GRANULAR-RBAC.md`.
- **BE [BE PR #54](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/54) (`1b3c9f4`, CI pass):**
  - **Code:** `libs/shared/src/rbac`; `User.permissions`; `JwtStrategy` + auth-status trả permission; users controller viết lại theo quy tắc chống leo quyền; `PATCH /users/:id/permissions`; 3 controller `/admin/*`; permission trên mọi endpoint admin/owner của Core và Planning; các kiểm tra viết tay trong restaurants/reviews/Planning chuyển sang permission.
  - **Test:** 602/602; E2E thật 93/93.
- **Kiểm tra contract với client:** Web/Mobile/AI không dùng endpoint đã đổi hành vi; `permissions` chỉ là trường mới thêm vào.
- **Admin FE:** worktree `wt-admin-rbac` và baseline; chưa sửa code.

### 5.16 Phiên 19: khôi phục + redesign Restaurant Card
- **Khôi phục (chỉ đọc):** GitHub không đổi so với phiên 18. Biến `ATLAS_*`, `CLOUDINARY_*`, `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY` đều thiếu. `npx jest scripts/avatar-normalization` 19/19.
- **Khảo sát:**
  - card dùng ở 7 nơi: `RestaurantList`, `AllRestaurantsSSR`, `FeaturedRestaurantsSSR`, `PersonalizedSwiperSlider`, `SearchFilterBar`, `/favorites`, `/ai-nutri`;
  - contract Core: `tags` là chuỗi `", "`; `status` là `r.status || 'open'`; giá, giờ, rating có giá trị mặc định;
  - `GET /favorites` trả document populate nguyên bản (không qua mapper); store local không có `status`;
  - Cluster01 chỉ có 1 tag/quán, seed demo 3 tag.
- **Thực hiện:** [FE PR #17](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/17).
  - `45e6b3e`: card mới, `RestaurantCardTags`, hàm thuần `lib/utils/restaurantCard.ts`, constants, 21 test, 15 key i18n, bỏ emoji.
  - `d15de27`: `resolveRestaurantStatus` trả `null` khi thiếu hoặc không hợp lệ (theo review của người dùng).
- **Kiểm tra trực quan:** trang tạm (đã xoá) + Edge headless ở lưới 4 cột, card 358 px và 280–300 px, với các ca biên.
- Chi tiết, kể cả các lần thử thất bại: `docs/session-logs/2026-12-09-RESTAURANT-CARD-REDESIGN.md`.

### 5.15 Phiên 18: khôi phục + chuẩn hoá ảnh đại diện
- **Khôi phục (chỉ đọc):** GitHub không đổi so với phiên 17. Xác nhận trên `main` các lỗi còn tồn tại: Admin "Simulate AI Scan" (`menu/page.tsx:286-318`), mapper bịa trường (`restaurants.service.ts:1316-1339`), `generateFallbackReviews` (`reviews.service.ts:291, 315`), AI `mongo.py:311` `find({})`.
- **Khảo sát (chỉ đọc, offline từ `.temp/extracted/cluster01/restaurants.raw.json`):**
  - cấu hình Atlas (BE và AI `.env`, chỉ in tên biến, nhãn host, tên DB): `cluster01` / `gastrowise` / `restaurants`;
  - 178 URL đều 200; xem trực tiếp cả 178 ảnh (lưới ghép bằng `sharp`): 146 ảnh thật khớp tên, 17 logo mặc định, 2 lệch, 2 nghi lệch, 7 ảnh không gian quán, 4 logo thương hiệu thật. Bảng 21 quán (kèm `_id`) ở mục 2.1 của session log;
  - `tags` là tab crawl, không phản ánh món; chọn ảnh theo `tenQuan`;
  - Cloudinary là chuẩn của dự án (`AGENTS.md` Admin; Web cho phép `res.cloudinary.com`) nhưng chưa có SDK hay biến môi trường;
  - Core trả `avatarUrl` nguyên trạng (`firstRealImageUrl`), không cần sửa API.
- **Quyết định người dùng:** xem mục 9 (phiên 18).
- **Công cụ BE** (worktree `wt-be-avatar-normalization`, nhánh `feat/restaurant-avatar-normalization`, base `7895336`, commit `75760b9`, **chưa push**): `scripts/avatar-normalization/` gồm core, spec (19 test), CLI (`survey`, `dry-run`, `upload`, `apply`, `verify`, `rollback`), README.
- **Hiện vật local** (gitignored, trong worktree trên): `.temp/avatar-normalization-input/classification.tsv`, `manifest.draft.json` (21 entry, đều `manual_review`), `e2e/` (script E2E cô lập + fixture).
- **Tìm ảnh:** Openverse CC0/PDM hầu như không có ảnh món Việt; chưa chọn ảnh nào.
- **Sự cố:** một lệnh lọc cấu hình in mật khẩu Docker local mẫu trong `.env.docker.local` (không phải Atlas), chỉ ở output local.

### 5.14 Phiên 17: khôi phục + kế hoạch mở rộng dataset
- **Khôi phục (chỉ đọc):**
  - Dùng `gh` để kiểm tra `main` và PR của 6 repo.
  - Phát hiện BE #53 và Admin #6 đã merge lúc 09:35 UTC; CI `main` success. Admin `main` vẫn còn "Simulate AI Scan": `src/app/menu/page.tsx`, handler dòng 286–316, nút khoảng dòng 818.
  - **Sự cố:** lệnh audit đầu phiên có `git remote -v`, làm in token nhúng trong `origin` của 5 clone ra output local. Đã báo người dùng và đề xuất thu hồi. Từ đó không in remote nữa.
- **Task dataset (người dùng giao):**
  - Fetch BE `main` và AI `main` qua URL sạch (`FETCH_HEAD`), đọc bằng `git show`/`git grep`. Đọc các báo cáo M10.2.3, M10.2.4, M10.2.5, M10.2.6, M10.3, M10.7.
  - Đếm offline `.temp/normalized/cluster01/restaurants.normalized.json` và `.temp/extracted/cluster01/restaurants.raw.json` (178 quán).
  - Đếm `gastro_core_test` chỉ đọc: `docker exec gastrowise-mongo-test mongosh`, credential lấy từ biến môi trường trong container, chỉ dùng `countDocuments`/`aggregate`.
  - Đo OSM bằng một truy vấn Overpass `out count`. Hai lần thử tiếp theo bị 502 (quá tải) và mirror `overpass.private.coffee` lỗi DB, nên đã dừng.
  - Tra cứu web: giấy phép Overture/FSQ, chính sách Google Places, sáp nhập TP.HCM 2025.
  - Tạo worktree `wt-docs-dataset-plan` từ Docs `main` `74d7ea5`. Commit `eb601fc` `[docs]: thien plan real restaurant dataset expansion` (convention do người dùng chỉ định cho task này). Push qua URL sạch, mở [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8).
- **Nội dung báo cáo:** 12 mục, mỗi số liệu gắn nhãn [ĐO]/[BÁO CÁO]/[ƯỚC TÍNH]/[CHƯA XÁC MINH]. Phân tầng T0–T3 cho quán được public. Mapping OSM → `Restaurant`. Quy trình xác minh trạng thái hoạt động. Chiến lược ảnh. Dedup. Quy tắc chất lượng Q1–Q10. Mapping từng nghiệp vụ. Kế hoạch local → staging. 10 điểm cần duyệt.

### 5.13 Phiên 16: khôi phục + audit upload/import ảnh
- Khôi phục lúc ~09:23 UTC: GitHub giống phiên 15 (không merge, không review mới). Phát hiện: `generateFallbackReviews` còn trả review giả cho **slug quán không tồn tại** (`reviews.service.ts:291`), lẽ ra phải 404. Đề xuất (chưa làm): BE PR bỏ review giả.
- Người dùng giao audit upload/import ảnh. Fetch `main` 6 repo qua URL sạch vào ref local tạm `refs/audit/main` (đã xoá cuối phiên); đọc bằng `git show`/`git grep`, không checkout.
- Tạo worktree `wt-docs-upload-audit` từ Docs `main` `74d7ea5`, nhánh `audit/image-upload-import-architecture`; commit `2bc13de` `[docs]: thien audit image upload import architecture` (theo convention người dùng chỉ định cho task này); push qua URL sạch; [Docs PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/7).
- Nội dung báo cáo: 12 mục theo yêu cầu (tóm tắt, kiến trúc, luồng Admin→BE→DB, luồng Web/Mobile, luồng AI, bulk import, 17 vấn đề C1/H1–H4/M1–M7/L1–L5, bằng chứng, phần chưa xác minh, kiến trúc đề xuất, roadmap 9 giai đoạn, checklist).

### 5.12 Phiên 15: Image Data Integrity
- **Audit (chỉ đọc):**
  - parser Node đọc thẳng `Cluster01.archive.gz` (Docker không chạy nên không dùng script `extract-cluster01-restaurants.sh`);
  - 178/178 quán chỉ có `avatarUrl`; kết quả chuẩn hoá khớp 178/178; 176 asset trả 200;
  - 3 quán dùng chung ảnh: `293458`, `32082`, `222302`;
  - Cluster01 `menu_items` = 0; raw Foody không có ảnh thứ hai thật.
  
  Số liệu đầy đủ ở `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md` (Docs #6).
- **BE #53** (`wt-be-image-integrity`, nhánh `fix/image-placeholder-integrity`, base `11ff293`, commit `5240d02`):
  - helper `firstRealImageUrl(...)`;
  - `mapRestaurantToDTO`: `avatarUrl`/`coverImage` trả `''` thay vì picsum;
  - `createMenuItem`: lưu `image: ''` thay vì Unsplash;
  - spec mới `restaurants.image-integrity.spec.ts`.
- **Admin #6** (`wt-admin-image-integrity`, base `ae89789`, commit `796c3e1`):
  - `src/shared/lib/menu-item-image.ts` (`normalizeMenuItemImage`);
  - `src/app/menu/page.tsx`: payload dùng helper;
  - test `menu-item-image.test.ts`; `tsconfig.test.json`.
- **Docs #6** (`wt-docs-image-integrity`, base `74d7ea5`, commit `b3e5ad2`): báo cáo audit.
- **Rà client:** Web, Admin, Mobile đều xử lý `''`/`null`/`undefined` bằng fallback UI, không vỡ ảnh (bảng ở mục 5.2 của báo cáo).
- **Không làm:** Atlas (không có thông tin kết nối), `images[]`, backfill, sửa review giả, Simulate AI Scan, fallback hiển thị ở client.

### 5.11 Phiên 14: khôi phục
Người dùng merge Mobile #6 và BE #52 lúc 09:00 UTC 2026-12-06. Không có thay đổi code.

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

### 5.6 Phiên 9: audit Mobile ↔ Render và Task A (Mobile cold start)

**Audit** (chỉ đọc, chi tiết ở `docs/audit/MOBILE_BACKEND_CONNECTIVITY_AUDIT.md`):

| Hạng mục | Kết quả |
|---|---|
| Prefix `/api/v1`, health ngoài prefix | Đúng (probe: `/health` 200, `/api/v1/health` 404) |
| Routing itinerary → Planning, còn lại → Core | Đúng (code, bundle đã publish, probe 404 khi gửi nhầm host) |
| CORS / JWT | Tương thích (app native không gửi Origin; không token → 401 trên cả hai host) |
| URL nhúng trong bản EAS Preview | Đúng 2 URL Render (hash bundle `dist/` khớp launchAsset đã publish) |
| **Nguyên nhân Mobile không kết nối được** | **Cold start Core 32,8 s, Planning 28,0 s, dài hơn timeout Mobile 15/20/30 s** |
| AI trên Render | `weather-recommend` luôn 503, `recommended` luôn `degraded`. Lỗi nhanh (0,7–2 s) ở đường Core → AI. **Chưa rõ gốc** (Modal build cũ F1? sai key? sai URL?) |
| Planning `PORT` | `main.ts` bỏ qua `PORT`; Render vẫn định tuyến được, rủi ro tiềm ẩn |

**Task A** (Mobile, nhánh `fix/mobile-render-cold-start`, commit `33bad9b`, worktree `wt-mobile-cold-start`):
- `warmup.ts`: health song song Core và Planning, ngân sách 60 s, tối đa 3 lần thử, chạy 1 lần mỗi phiên app, không gửi trùng request, trạng thái `ready` được tin trong 10 phút.
- Banner không chặn thao tác, có "Thử lại".
- Retry 1 lần cho GET/HEAD chỉ khi không có response. **Không bao giờ retry POST/PUT/PATCH/DELETE**, không retry HTTP status nào.
- Màn itinerary chờ Planning (có giới hạn). `ai-planner` không gửi generate khi Planning chưa sẵn sàng.
- `eas.json` (preview/production gắn với channel và EAS environment).
- `app.config.js` và `scripts/public-api-env.js`: chặn export do EAS quản lý khi URL thiếu, http, localhost hoặc LAN. Lý do: với SDK ≥ 55, `eas update --environment` bỏ qua `.env`.
- README, `.env.example`, 34 test mới.
- Bằng chứng kiểm thử: mục 10.

### 5.7 Phiên 10: Mobile PR #6 và sửa CI E2E (PR #7)

**PR #6 (Task A):**
- Kiểm tra trước khi tạo: nhánh `fix/mobile-render-cold-start` = `33bad9b` (ahead 1 / behind 0), không có PR trùng, diff 15 file +1242/−8 đúng phạm vi (không sửa `.github/`, không secret). Chạy lại: type-check sạch, `npm test` 46/46.
- Tạo [PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6) `[fix]: thien handle mobile render cold start`. Mobile Quality CI success (PR run 47615043398). E2E run 47615043339 fail vì Core thoát ngay: thiếu `AUTH_ENCRYPTION_KEY`. Đã comment giải thích trên PR.

**PR #7 (CI E2E):**
- Nguyên nhân: (1) BE #49 (2026-12-04) bắt Core có `AUTH_ENCRYPTION_KEY` (32 bytes, 64 hex hoặc base64; fail-fast trong `AuthModule.onModuleInit`); workflow không có biến này. (2) `docker-compose.yml` của BE `main` **không truyền** biến này vào `core-service`, nên chỉ thêm vào `--env-file` là không đủ.
- Sửa (chỉ `.github/workflows/e2e-integration.yml`, +34/−3):
  - bước sinh key mỗi lần chạy: `openssl rand -hex 32`, `::add-mask::`, kiểm tra `^[0-9a-f]{64}$`, chỉ ghi vào `.env.docker.ci` tạm;
  - bước tạo `docker-compose.ci-auth.yml` tạm: thêm `AUTH_ENCRYPTION_KEY=${AUTH_ENCRYPTION_KEY:?…}` cho `core-service`;
  - build/up/logs/down dùng thêm `-f docker-compose.ci-auth.yml`; teardown (`if: always()`) xoá cả hai file tạm.
- Không sửa Backend, code Mobile, health check, seed hay `scripts/e2e.sh`.
- Kết quả E2E (run 47616241293): Core Healthy, Planning Healthy, seed 2 quán, AUTH-01..04 + REST-01..02 PASS, **REST-03 FAIL**: `GET /restaurants/weather-recommend` mong 200 nhưng Core trả 503 (`EAI_AGAIN ai-service`; stack CI không khởi động AI). Trước BE #51 Core trả thời tiết bịa 28°C với 200 (F5), nên test từng pass. PLAN-01..03, AUTH-05 chưa chạy (`set -e`). Đã comment kết quả trên PR #7.
- Theo yêu cầu người dùng: lỗi nghiệp vụ/contract sau khi Backend khởi động được **báo cáo riêng, không tự sửa**.

### 5.8 Phiên 11: REST-03 theo contract 503 (PR #7, đã merge)

- **Khôi phục:** đối chiếu handoff với GitHub: khớp hoàn toàn (không merge, review hay commit mới từ cuối phiên 10).
- **Contract thực tế** (đọc code BE `main` `b116ca4`, `restaurants.service.ts` `getWeatherRecommendation` + `ai-integration.util.ts` `toAiClientException`, và log CI run 47616241293): AI không gọi được thì Core ném `ServiceUnavailableException`. Không có global exception filter, nginx không chặn lỗi, nên body là `{"message":"Dịch vụ gợi ý theo thời tiết tạm thời không khả dụng","error":"Service Unavailable","statusCode":503}`. Stack CI (`e2e-integration.yml`, bước `up`) cố ý không khởi động `ai-service`.
- **Sửa** (chỉ `scripts/e2e.sh`, +31/−5, worktree `wt-mobile-e2e-key`, commit `d616d3f`):
  - mặc định `E2E_AI_SERVICE_AVAILABLE=false`: REST-03 bắt buộc 503, body có `statusCode === 503`, `error === 'Service Unavailable'`, `message` không rỗng, **không** có `weather` hay `data`;
  - nhận 200 khi không có AI: fail, ghi rõ "fabricated weather";
  - `E2E_AI_SERVICE_AVAILABLE=true`: đòi 200 + object `weather` + mảng `data` (dành cho stack có AI thật);
  - giá trị cờ khác `true`/`false`: fail. Không có `|| true`, không bỏ test.
  - Không sửa workflow, Backend, cơ chế sinh/che key hay teardown.
- **Kiểm thử local:** `bash -n` OK; `shellcheck` sạch. Chạy nguyên script với gateway giả lập (Node, scratchpad, không commit) ở 8 kịch bản: 503 đúng contract → exit 0; 200 không AI, 503 kèm `weather`, 503 thiếu `message`, 500, 503 khi cờ `true`, cờ sai → exit 1 đúng lý do; 200 + `weather` khi cờ `true` → exit 0.
- **CI trên `d616d3f`:** Mobile Quality CI success (push 47624063019, PR 47624066946); E2E success (47624066895, BE `main` `b116ca4`). Kết quả: AUTH-01 201, AUTH-02 200, AUTH-03 200, AUTH-04 401, REST-01 200, REST-02 200, **REST-03 503 (đúng contract)**, PLAN-01 201, PLAN-02 200, PLAN-03 200, AUTH-05 200. Mọi step success; chỉ 2 step "khi fail" (gom log, upload artifact) bị skip.
- **Quét secret log E2E:** 0 dòng `AUTH_ENCRYPTION_KEY=<giá trị>`; 13 chuỗi hex64 đều là digest `sha256` image; 0 JWT (`eyJ`); 0 Atlas/`mongodb+srv`; 3 run có 0 artifact.
- Đã comment kết quả lên PR #7 (issuecomment-7453883652). **Người dùng merge #7 lúc 07:54 UTC** (merge commit `6d5b003`, 0 review chính thức). CI `main` sau merge: Mobile Quality CI 47625138344 success, E2E 47625138356 success.
- Không đụng PR #6, Backend, Render, EAS, Modal, container `gastrowise-*`, DB thật.

### 5.9 Phiên 12: hoàn thiện Mobile PR #6
- **Merge `main`** vào nhánh PR #6: `8790507`, không có xung đột.
- **Lỗi 1 (BE `main` `b116ca4`):** `apps/planning-service/src/auth/jwt.strategy.ts` gọi Core `/internal/users/:id/auth-status` (timeout 3 s) ở **mọi** request Planning có JWT, dùng `.catch(() => null)` rồi ném **401**. Khi Core ngủ, Planning trả 401; Mobile coi đó là hết phiên, nên xoá token và đăng xuất. Phía Mobile sửa:
  - `23a6941`: `ensurePlanningReady()` (Core + Planning song song) trước danh sách, generate và chi tiết;
  - `2d9dbc8` (theo review của người dùng): màn chi tiết trước đó bỏ qua kết quả trả về. Thêm `src/lib/api/planning.ts` (`withPlanningReady`, `fetchItineraryDetail`, `PlanningUnavailableError` không có `statusCode`). Màn chi tiết có trạng thái lỗi kèm "Thử lại"; **7 thao tác** (reorder ×2, xoá/thêm stop, recalculate, status, xoá itinerary) đều đi qua gate.
  - Xử lý 401 thật giữ nguyên. **Gốc lỗi ở BE vẫn còn**, cần BE PR riêng (người dùng cấm sửa BE trong PR #6).
- **Planning AI hay fallback:** `ai-api.client.ts` gọi AI `/routes/optimize` (timeout 3,5 s). Lỗi 5xx, timeout hoặc mạng → `Gastronomic Greedy Fallback`; AI trả 0 stop → `Gastronomic Progression Heuristic`; 401/403/400/422 → ném lỗi. `optimizedBy` được lưu và trả về client. `8d60ea4`: PLAN-01 log `optimizedBy` (chỉ log). **CI: Greedy Fallback, 2 stop.**
- **Lỗi 2 (EAS):** guard trong `app.config.js` chạy cả khi eas-cli đọc config (`EXPO_NO_DOTENV=1`), nên `eas env:list` fail (đã tái hiện) và có khả năng chặn cả `eas env:create`. `ff68337`: chuyển guard sang `metro.config.js`. Kiểm chứng:
  - `eas env:list` chạy được, kết quả "No variables found";
  - export ở chế độ EAS thiếu biến, URL LAN, hoặc `EAS_BUILD=true`: bị chặn;
  - export với URL https: pass và URL được inline;
  - export kiểu CI: pass.
- **Phát hiện chưa sửa:**
  - UI luôn ghi "AI tối ưu" (`itinerary/[id].tsx` tiêu đề + `🤖 optimizedBy`, alert trong `ai-planner.tsx`), kể cả khi BE dùng fallback;
  - Metro cache có thể inline giá trị `EXPO_PUBLIC_*` cũ, nên khi publish dùng `--clear-cache`.
- **Kiểm thử:**
  - type-check sạch; `npm test` 46 → 49 → 50 → **56/56**, mutation bắt đúng ở cả 3 lần sửa; `bash -n`, `shellcheck` sạch;
  - CI `8d60ea4`, `ff68337`, `2d9dbc8`: Quality và E2E đều success; `2d9dbc8`: E2E 47628859883 **11/11 PASS**, log không có JWT hay chuỗi Atlas.
- **Comment trên PR #6:** issuecomment-7454427071, issuecomment-7454561548.
- **Không làm:** sửa BE, Render, Modal, Atlas, container `gastrowise-*`, tạo biến EAS, build, publish, merge.

### 5.10 Phiên 13: Task B, Planning đọc `PORT` (BE PR #52)
- **Khôi phục:** GitHub khớp với cuối phiên 12; `main` các repo không đổi; mọi clone và worktree sạch. Người dùng giao Task B, cho làm trước khi #6 có review chính thức.
- **Worktree** `wt-be-planning-port`: fetch BE `main` qua URL sạch, base `b116ca4`, nhánh `fix/planning-render-port`, `node_modules` là symlink sang clone BE chính (lockfile giống nhau).
- **Commit `6887463`:**
  - mới `apps/planning-service/src/planning-port.util.ts`: `resolvePlanningPort(env)`, thứ tự `PLANNING_SERVICE_PORT` → `PORT` → `3003`; giá trị rỗng hoặc chỉ khoảng trắng coi như chưa đặt; giá trị không phải số nguyên 1–65535 thì dừng ngay khi khởi động, báo lỗi kèm tên biến;
  - `main.ts`: +2/−1 (`resolvePlanningPort(process.env)`); giữ nguyên `0.0.0.0`, bootstrap và log;
  - mới `planning-port.util.spec.ts`: 7 test (4 ca bắt buộc, khoảng trắng, giá trị sai, không đọc `process.env`).
- **Kiểm thử (local):**
  - `jest apps/planning-service`: trước 57/57, sau **64/64**;
  - `npm run test:microservices`: **54 suite, 514/514**;
  - `tsc -p tsconfig.build.json --noEmit`: sạch; `build:shared` + `build:all`: thành công;
  - prettier sạch; eslint: 2 file mới sạch, còn `main.ts` có 1 error `unbound-method` và 1 warning `no-floating-promises`, **đã có trên `b116ca4`** (đã chạy eslint trên bản gốc để đối chiếu);
  - typecheck đầu tiên bắt được lỗi TS2559 (kiểu env quá hẹp, `ProcessEnv` không gán được); đã sửa trước khi commit;
  - ngoài CI: `jest src` có 10 test fail ở `src/restaurants`, `src/reviews` (cây monolith cũ, không import code Planning).
- **Mutation:** bỏ dòng `PORT` thì 4/7 fail; đảo thứ tự ưu tiên thì 1/7 fail (test ưu tiên `PLANNING_SERVICE_PORT`). Khôi phục xong thì 7/7 pass.
- **Docker/local/CI:**
  - compose đặt cả `PLANNING_SERVICE_PORT=3003` và `PORT=3003`, nên vẫn chạy 3003; Dockerfile `ENV PORT=3003` cũng ra 3003;
  - `backend-ci.yml` không đặt port; nginx, Core, AI không đổi.
- **CI PR #52:** Build/Typecheck/Lint/Test và Python check đều pass (push 47630166517, PR 47630201489); `CLEAN`.
- **Không làm:** Render, Docker up, Atlas, merge; không sửa repo khác ngoài BE và Docs.

A1–A7, A9, A12, A14 đã sửa: preview data-quality có tra DB, duplicate exact/suspected, quyết định từng bản ghi, review queue + AuditLog, quy tắc hiển thị công khai, lọc endpoint nội bộ cho planning, route Admin `/data-quality`. Chi tiết bảng A1–A14, API, quy tắc quyết định: xem `docs/session-logs/2026-12-05-M13.3.md` và bản trước của file này (commit `1c43ecc`).

Còn mở:
- A8: AI chỉ nạp quán đã xác minh (#6).
- A10: endpoint món công khai không lọc theo trạng thái nhà hàng.
- A11, A13: giá trị tự điền, form gửi điểm 5.0. Thuộc M13.1.

## 5.25 Phiên 26: kiểm thử vai và nghiệp vụ (2026-12-11)
Xem `docs/session-logs/2026-12-11-LOCAL-DEMO-VALIDATION.md` (kết quả từng bộ test, PR, lỗi B1–B4/N1–N11, kết luận deploy). Tài khoản đã kiểm thử: `super_admin`, `admin_none`, `admin_analytics`, `admin_reviews`, `admin_full`, `owner_a`, `owner_b` (lưu là `owner`), `user_demo`.

## 5.26 Phiên 29: Q87 trùng, cập nhật PR, audit sau merge (2026-12-12)
- **Khôi phục:** GitHub khi đó giống hệt bàn giao `e52608d`. Một phiên Claude khác (phiên 28) chạy song song và đã mở #58/#59 trong lúc phiên 29 khôi phục; phiên 29 chỉ thấy khi `gh pr create` trả số #61. Bài học: chạy lại `gh pr list` ngay trước khi bắt đầu task.
- **Q87 (#61, đã đóng):** commit `3dc533c` chỉ cấp `reviews.moderate` cho fixture admin (35/36 → 36/36, 638/638). #58 làm cùng việc và thêm case 403, nên #61 đóng không merge; nhánh remote xoá có `--force-with-lease=…:3dc533c`; worktree gỡ không `--force`; nhánh local xoá bằng `-D` (chưa merge, theo lệnh người dùng).
- **Cập nhật PR theo `main` `b0307fa`:** xem trước bằng `git merge-tree` (0 conflict), merge `--no-ff`, push fast-forward qua URL sạch. Mỗi merge chỉ mang vào `owner-reviews.spec.ts` của #58.
- **Rà soát #57 (seed demo):** từ chối `NODE_ENV=production`, URI không phải `mongodb://`, host chứa `mongodb.net`, host không phải loopback (`localhost`, `127.0.0.1`, `::1`), DB khác `gastro_core_test`/`gastro_planning_test`; **không có chế độ staging** (chặt hơn yêu cầu "local/staging", giữ nguyên). Mật khẩu chỉ từ `GASTROWISE_DEMO_PASSWORD` (≥ độ dài tối thiểu, không in), spec dùng mật khẩu ngẫu nhiên mỗi lần chạy, không có mật khẩu viết cứng. Super_admin chỉ được tạo trong DB local đó. Idempotent: upsert `$setOnInsert`, so khớp bcrypt (`keep`/`rotate`), báo `unchanged`; từ chối nếu user không phải demo trùng email/username.
- **Rà soát #59 (login):** email không tồn tại, tài khoản không có mật khẩu (Google) và sai mật khẩu đều trả `401 Invalid credentials`, đều chạy 1 lần bcrypt (hash giả cost 10, giống mật khẩu thật ở `user.schema.ts` và `_hashData`); lỗi DB không bị đổi thành 401; trạng thái banned chỉ lộ khi đúng mật khẩu. Không đụng register/forgot/reset (issue #60).
- **Audit sau merge:** xem mục 12, phiên 29.

## 5.27 Phiên 30: audit deployment, demo, dữ liệu thật (2026-12-12)
- Deployment (PASS WITH CONDITIONS): bảng commit đang chạy, biến môi trường, sao lưu. Log mục 2.
- Demo User Web (PASS WITH CONDITIONS): nguồn dữ liệu demo, danh sách file FE, kế hoạch PR BE + PR FE. Log mục 3.
- Dữ liệu thật (PASS WITH CONDITIONS, không có Atlas): phân nhóm 178 quán, archive, ước tính. Log mục 4. CSV `docs/audit/2026-12-12-cluster01-readiness.csv` (cột `group`, `legacy_id`, `externalSourceId`, `tenQuan`, `avatar_class`, `gaps`, `soft_missing`, `status`, `quarantineReason`).
- Không làm lại 3 audit này. Chỉ chạy lại các phép đo (mục 17) để xác nhận sau khi có thay đổi.

## 5.28 Phiên 31: Admin FE bulk approval (2026-12-12)
- [Admin FE PR #8](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/8), nhánh `feat/bulk-restaurant-approval`, commit `7806baf`, **MERGED** `edd6714` (06:17 UTC, người dùng). Tree `main` trùng tree PR.
- Không cần bulk API: mỗi quán đi qua `PATCH /restaurants/:id/review` có sẵn, tuần tự, lỗi từng quán được ghi lại và chạy tiếp; refresh luôn chạy (`finally`).
- RBAC: thiếu `data_quality.approve` thì không hiện checkbox/thanh/dialog và không gửi request. Chỉ chọn được quán `requiresManualReview` hoặc `status: 'pending'`.
- Không làm lại task này. Chỉ còn E2E UI (Q117) nếu người dùng muốn.

## 5.29 Phiên 32: khôi phục, audit AI Nutrition, audit Free-First (2026-12-12)
- Khôi phục: PASS (mục đầu file). Production có 134 quán công khai (103 Cluster01 mới được duyệt).
- AI Nutrition: PASS WITH CONDITIONS. Báo cáo 14 mục `docs/audit/2026-12-12-ai-nutrition-engine-audit.md`: hiện trạng, những gì chạy được, điểm yếu W1–W11, công nghệ miễn phí (license/phần cứng/hạn chế món Việt), so sánh P1–P4, kiến trúc pipeline, schema (`ingredients`, `dishes`, `dish_recipes`, `nutrition_sources`, provenance enum), API `/nutrition/analyze` 1..5 ảnh, tác động BE/FE/Mobile, chi phí, milestone N0–N5, test strategy.
- Free-First: PARTIAL. Phát hiện đã xác minh ở `docs/session-logs/2026-12-12-AI-NUTRITION-FREE-STACK-AUDIT.md` mục 3; phần còn thiếu ghi trong cùng mục.
- Không làm lại: 2 audit trên (chỉ bổ sung phần còn thiếu của Free-First), các phép đo model trên tập test.

## 5.30 Phiên 33: khôi phục, hoàn tất audit Free-First (2026-12-12)
- Khôi phục: PASS. GitHub khớp bàn giao `22a6211`. **Render đã deploy bản có #56** (probe 404); vẫn 30 quán demo trong 134.
- Free-First: PASS WITH CONDITIONS. Đã tra điều khoản Render, Atlas, Vercel, Modal, EAS, GitHub Actions, Open-Meteo, OSM, Gemini, R2, B2, license model sentiment; xem repo Docs (40 file, không có dependency, file lớn nhất là bản báo cáo đồ án docx khoảng 9 MB). Báo cáo 8 mục ở `docs/audit/2026-12-12-free-first-technology-audit.md`.
- Không làm lại: quét lockfile/license (phiên 32), tra điều khoản dịch vụ (phiên 33).

## 5.31 Phiên 33, phần 2: F1 avatar GridFS (PARTIAL, 2026-12-12)
- Người dùng duyệt F1 với yêu cầu: giữ contract `POST /auth/avatar` (`{ picture }`), lưu MongoDB (ưu tiên GridFS), thêm GET đọc avatar, giữ 5 MB + kiểm MIME + kiểm nội dung thật, kiểm ObjectId, xử lý lỗi upload/không tồn tại/DB, không làm mất avatar cũ, tương thích URL cũ, không Cloudinary.
- Phân tích lưu trữ:
  - BE dùng `MongooseModule.forRootAsync` (Core, DB mặc định `gastro_core`). Dùng `mongoose.mongo.GridFSBucket` qua `@InjectConnection()`: **không thêm dependency**.
  - GridFS được chọn thay cho BSON Binary: chia chunk 255 KB, collection riêng `avatars.files` + `avatars.chunks`, không làm phình collection `users`, có metadata. Cả hai đều vừa giới hạn 16 MB/document với file 5 MB.
  - Dung lượng thực tế: 9 avatar cũ đang được **track trong git** BE (`uploads/avatars/`) có kích thước 20 KB–704 KB. Client không nén ảnh (chỉ User FE upload; Admin/Mobile chỉ hiển thị `user.picture`), nên tối đa 5 MB/file. Mỗi user giữ tối đa 2 file (avatar đang dùng + lần upload mới nhất).
  - Dung lượng Atlas production: **chưa xác minh** (không có quyền truy cập).
- Thiết kế đã code:
  - `AvatarController` mới (tách khỏi `AuthController` để 5 spec đang dựng `AuthController` không phải sửa): `POST /api/v1/auth/avatar` (JWT, multer `memoryStorage`, 5 MB, 1 file) và `GET /api/v1/media/avatars/:id` (công khai, như file tĩnh cũ).
  - Upload: `isAllowedAvatarFile` (tên + MIME khai báo) → `verifyUploadedAvatarSignature` **phát hiện kiểu từ magic bytes**, phải trùng MIME khai báo, và **lưu kiểu phát hiện được** (không tin client) → GridFS `metadata { kind:'avatar', ownerId, contentType, schemaVersion:1 }` → dọn file cũ của chính user, **giữ avatar đang dùng trong profile + file mới**; nếu không đọc được profile thì không xoá gì. Upload **không sửa user**: client vẫn `PATCH /auth/profile` như trước, nên upload lỗi không ảnh hưởng avatar cũ.
  - GET: id phải khớp `^[a-f0-9]{24}$` (400), không có → 404, lỗi DB → 503 không lộ chi tiết; header `Content-Type` từ metadata, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, `Cache-Control: public, max-age=31536000, immutable`, `Cross-Origin-Resource-Policy: cross-origin`.
  - URL trả về: `${PUBLIC_GATEWAY_URL}/api/v1/media/avatars/<id>`, khớp regex `picture` của `UpdateProfileDto` (http(s) URL).
  - Tương thích ngược: vẫn phục vụ tĩnh `/uploads/` (URL cũ còn chạy nếu file còn); `UpdateProfileDto` không đổi.
- Kiểm thử: mục 10.
- Chưa làm: E2E MongoDB thật (restart core, DB tắt/bật, đếm `avatars.files`/chunks mồ côi), commit, push, PR, CI.

## 5.32 Phiên 34: F1 E2E và PR (PASS, chờ review, 2026-12-12)
- E2E MongoDB thật 68/68 qua 4 lượt:
  - lượt 1 lỗi thứ tự trong script, regex id, query mongosh;
  - lượt 2 mất log;
  - lượt 3 còn 413 nên dừng hỏi người dùng;
  - lượt 4 đạt sau khi người dùng chọn giữ 413.
- Đã kiểm luồng User Web (`main` `6459537`): upload → form → Lưu → PATCH, khớp chính sách "giữ avatar trong profile + file mới nhất".
- Commit `b53f057`, [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62). Không merge, không deploy, không đụng production/Atlas.
- Không làm lại: E2E F1, regression, phân tích env (chỉ cần `GOOGLE_CLIENT_ID`).

## 5.33 Phiên 35: khôi phục, audit AI Nutrition Analysis, bàn giao (2026-12-12)
- Khôi phục: GitHub khớp `8f0503d`; mọi worktree sạch.
- Audit chỉ đọc theo phạm vi người dùng chốt (nhiều món, nhiều ảnh, từng món + tổng, chỉnh khẩu phần). Báo cáo `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md`, bổ sung (không thay) audit phiên 32.
- Đo `best.pt` trên Mac CPU: p50 khoảng 100 ms/ảnh, 5 ảnh 0.52–0.58 s, RAM đỉnh 1.5–1.6 GB.
- Xác minh license chính thức; kiểm gói miễn phí Render/Modal/HF Spaces.
- Lúc bàn giao: #62 đã merge và Render đã có #62 (xem đầu file).
- Không làm lại: audit phiên 32, đo mAP, thử ảnh ghép; tìm Nutrition Dataset (không có); đo RAM/độ trễ CPU Mac.

## 5.34 Phiên 36: AI Nutrition N0 (PASS WITH CONDITIONS, 2026-12-12)
- **Khôi phục:** GitHub khớp `02b130b`. Báo cáo rủi ro trước khi code: chỉ có một endpoint AI `/predict-food` phục vụ cả A và B, và FE `/ai-nutri` đang dựa vào `search-by-image`.
- **Người dùng duyệt phương án:** không đổi A, B làm ở package riêng, regression test trước.
- **Worktree** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n0`, nhánh `feat/ai-nutrition-n0-foundation` từ `9932854`, [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8). Commit:
  - `35e0021` regression test;
  - `cf5e9df` `app/nutrition`;
  - `e6b0793` benchmark;
  - `55512ab` loader không qua `Image.open`;
  - `cadbefd` tài liệu.
- **Test local:** `tests` 67 OK (main 28), `evaluation/tests` 29 OK (main 10), 3 file test gốc 24 OK, `py_compile` OK.
- **Benchmark YOLO** (test split 100 ảnh, Mac CPU): mAP50 0.714 / mAP50-95 0.413; top-1 theo quy tắc của A 0.70; p50 101 ms; RSS 671 MB. Với CLAHE: 0.653 / 0.383 / top-1 0.66. `ultralytics val` (bản sao dataset) cho 0.764 / 0.437.
- **Không làm lại:** phân tích consumer của A, golden, benchmark YOLO local, đối chiếu `val`.

## 5.35 Phiên 37: AI Nutrition N1 (PASS WITH CONDITIONS, 2026-12-12)
- **Khôi phục:** [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) đã merge (15:32:59 UTC, `deebfea`, diff 0 với `cadbefd`, CI `main` xanh). Còn lại khớp `5450f03`.
- **Worktree** `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n1`, nhánh `feat/ai-nutrition-n1-dataset` từ `deebfea`, commit `dc4cae4`, [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9).
- **Audit nguồn:** FDC CC0 (API Guide mục Licensing; FAQ cho phép dùng thương mại). Bảng Việt Nam 2007/2017: FAO ghi "Print-only"/cổng tra cứu "Free access", không có license → `usable_for_values=false`.
- **Dữ liệu:** bản dump FDC (SR Legacy CSV 2018-04, FNDDS JSON 2024-10-31, Foundation JSON 2026-10-29) tải qua web-fetch vào scratchpad (sandbox chặn DNS `api.nal.usda.gov`), SHA-256 ghi trong `sources.json`, **không commit**. Scratchpad đã bị dọn khi phiên khởi động lại lúc bàn giao.
- **Không làm lại:** audit license, mapping 38 nguyên liệu, chọn 5 món, tra `fdcId` (kiểm bằng `fdc_extract --check`).

## 5.36 Phiên 38: sửa N1 theo review, merge N1 (DONE, 2026-12-12)
- **Khôi phục:** GitHub khớp `59693b9`.
- **Sửa theo review** (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n1`, commit `918c7af`):
  - `ingredient_blockers()` kiểm license và `match_quality` riêng; `RECIPE_ELIGIBLE_MATCHES = {exact, close}`;
  - `close` cần `match_note`; thêm `recipe_match_notes()`;
  - bỏ test cũ khẳng định sai "bot_chien ready"; thêm 10 test `ReadinessRulesTest`.
- **Merge:** người dùng merge [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) lúc 16:49:33 UTC → `3848d77` (diff 0 với `918c7af`), CI `main` success.
- **Docs:** `HANDOFF_SESSION_38.md` (mới, điểm vào khôi phục), log `docs/session-logs/2026-12-12-SESSION-38-AI-NUTRITION-N1-MERGE.md`.
- **Không làm lại:** sửa readiness, các test readiness.

## 5.37 Phiên 39: AI Nutrition N2a engine (chờ review, 2026-12-13)
- **Khôi phục:** GitHub khớp `f85907e`; không thay đổi.
- **N2a** (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2a`, nhánh `feat/ai-nutrition-n2a-engine`, commit `82ee8ea`, [AI PR #10](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/10)):
  - `app/nutrition/engine.py`: `lookup_ingredient`, `analyze_dish`, `portion_nutrients`; nhãn `recipe_derived`/`reference_proxy`/`no_data` + `blockers`; số chính thức chỉ khi `dish_readiness()` rỗng; FNDDS chỉ opt-in, không bao giờ chính thức; `None` không thành 0; không hệ số hao hụt.
  - `tests/test_nutrition_engine.py` 32 test; `docs/ai/NUTRITION_N2A_ENGINE.md` (thiết kế + audit).
- **Audit dữ liệu** (đề xuất, chưa áp dụng): note cho `chili_red_raw`, `lettuce_raw`, `soy_sauce`; `shrimp_cooked` 171971 vs 175180; `cooking_oil`, `tapioca_starch` đề xuất CLOSE; 4 proxy còn lại giữ. Chi tiết `HANDOFF_SESSION_39.md` mục 5.
- **Không làm lại:** engine N2a, audit 11 nguyên liệu.

## 5.38 Phiên 40: N2a merge, AI Nutrition N2b API (chờ review, 2026-12-13)
- **Khôi phục:** GitHub khớp `c0174ff`. Sau đó người dùng merge AI #10 → `main` `584cc39`.
- **N2b** (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n2b`, nhánh `feat/ai-nutrition-n2b-api`, commit `bf59c7c` + `f449388`, [AI PR #11](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/11)):
  - `app/nutrition/service.py` (chính sách: cổng provenance Q156, ẩn số nguyên liệu không đủ điều kiện, FNDDS chỉ khi `include_reference_values=true` + `reference_notice`), `app/nutrition/router.py` (`/nutrition/dishes`, `/nutrition/dishes/{key}`, `/nutrition/dishes/{key}/portion`, `/nutrition/ingredients/{id}`, cần `X-Internal-AI-Key`);
  - `nutrition_main.py` (app riêng, không Mongo/YOLO; 422 không trả input), `modal_nutrition_app.py` (Modal app `gastrowise-ai-nutrition`, **chưa deploy**), `requirements-nutrition.txt` (tập con cùng pin);
  - `tests/test_nutrition_api.py` 37 test; `docs/ai/NUTRITION_N2B_API.md`.
- **Lỗi có sẵn phát hiện:** `main.py` trả 500 với body JSON có `NaN`/`Infinity` (Q158, không sửa).
- **Không làm lại:** N2b API. Chi tiết `HANDOFF_SESSION_40.md`.

## 5.39 Phiên 41: AI #11 merge, AI Nutrition N3a BE proxy (chờ review, 2026-12-13)
- **Khôi phục:** AI #11 đã merge (`c0d8124`) ngay sau khi push handoff `3b079a4`. Mọi thứ khác khớp.
- **Người dùng duyệt N3a:**
  - Q155: contract N2b là chuẩn, chuyển nguyên;
  - Q157: key riêng, chưa deploy Modal, chỉ cấu hình local;
  - Q160: không có endpoint ảnh;
  - guest dùng được + rate limit sẵn có.
- **N3a** (worktree `/Users/thin/Developer/Gastrowise/wt-be-nutrition-n3a`, nhánh `feat/ai-nutrition-n3a-proxy`, commit `76facf0`, [BE PR #63](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/63)):
  - module `apps/core-service/src/nutrition/`:
    - controller, service, cấu hình env;
    - guard/pipe: id, cờ, giới hạn body 1 KiB, `NutritionRateLimitGuard` kế thừa `AuthRateLimitGuard`;
    - DTO khẩu phần.
  - 3 spec (129 test); `docs/AI-NUTRITION-N3A-PROXY.md`; `.env.example`; `app.module.ts` +2 dòng.
  - Không đổi `restaurants`, `auth`, `main.ts`, package. Không thêm dependency.
- **Test:**
  - 830/830 pass (baseline 701), `tsc` 0, mutation 17/17;
  - E2E 125/125 (Core build + AI `nutrition_main.py` thật + Mongo riêng; BE == AI trực tiếp; cấu hình sai → 503; không lộ key).
- **Giới hạn đã ghi:**
  - rate limit in-memory; Core không bật `trust proxy` (Q161);
  - compose không truyền `NUTRITION_*` (route trả 503, có chủ ý).
- **Không làm lại:** N3a. Chi tiết `HANDOFF_SESSION_41.md`.

## 5.40 Phiên 42: #63 merge, Q161 IP client sau proxy Render (chờ review, 2026-12-13)
- **Đầu phiên:** BE #63 đã merge (`ec50f56`, 00:19:42 UTC). Render chưa chạy bản này (nutrition 404). Repo khác khớp handoff 41.
- **Topology Render** (tài liệu Render không công bố header; ghép từ probe `/health`, tài liệu Render và header đo trên service Render khác):
  - client → Cloudflare → Render proxy `10.x` → proxy cục bộ `127.0.0.1` → Core;
  - `X-Forwarded-For: <client tự ghi...>, <client>, <Cloudflare>, <10.x>`.
- **Q161** (worktree `/Users/thin/Developer/Gastrowise/wt-be-q161-trust-proxy`, nhánh `fix/q161-core-trust-proxy`, commit `8f0b74c`, [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64)):
  - mới `auth/guards/client-ip.ts`: chế độ `render`/`none`, `BlockList` của `node:net`, không thêm dependency;
  - `auth-rate-limit.guard.ts` dùng resolver, bỏ dự phòng `X-Forwarded-For`, log dạng chuỗi một lần (không có IP);
  - `auth.module.ts` log chế độ;
  - 3 spec mới (82 test); `docs/CORE-TRUST-PROXY.md`; 1 dòng `docs/AI-NUTRITION-N3A-PROXY.md`; ghi chú `.env.example`.
  - Không đổi Nutrition nghiệp vụ, `auth.controller.ts`, `main.ts`, package, CI.
- **Test:**
  - 912/912 (baseline 830), `tsc` build 0, lint file mới sạch;
  - mutation 19/19;
  - E2E local 21/21 (Core build + Mongo riêng; chế độ `render`, `RENDER=true`, mặc định, giá trị sai). Lần đầu 15/21 do lỗi kit, đã sửa.
- **Chưa:** xác minh trên Render (sau merge + deploy, `HANDOFF_SESSION_42.md` mục 8).
- **Sau bàn giao:** người dùng merge BE #64 lúc 00:59:45 UTC → BE `main` `9b494df` (CI success). Q161 hoàn thành; chưa xác minh trên Render (chưa deploy).
- **Không làm lại:** Q161. Chi tiết `HANDOFF_SESSION_42.md`.

## 5.41 Phiên 43: quyết định Q162/Q164/Q165, đồng bộ sau merge #64 (chỉ tài liệu, 2026-12-13)
- **Khôi phục:** khớp `5040b85`; test 912/912 trong `wt-be-q161-trust-proxy`.
- **Prompt Q161 dán lại:** Claude dừng, không tạo nhánh/PR trùng (Q161 đã ở #64).
- **Docs `9aa68de`:** Q162 (60/30 giữ nguyên), Q164 (UI "chưa có dữ liệu chính thức", không tự tạo kcal/macros), Q165 (AI giữ `INTERNAL_AI_KEY`, Core `NUTRITION_INTERNAL_AI_KEY`) = đã quyết định.
- **#64 merge** 00:59:45 UTC → BE `main` `9b494df` (cây == `8f0b74c`, CI run 49048647340 success). Đã kiểm `main` có N3a + Q161. **Docs `d8b001e`.**
- **Bàn giao:** `HANDOFF_SESSION_43.md`, log `2026-12-13-SESSION-43-PR64-MERGE-SYNC.md`. Phân loại **PASS** (tài liệu).
- **Không làm lại:** Q161, ghi Q162/Q164/Q165.

## 5.42 Phiên 44: Q169 quyết định, audit + kế hoạch N4 (chỉ tài liệu, 2026-12-13)
- **Khôi phục:** GitHub == phiên 43. Render đã deploy lại (người dùng): nutrition 503 (thiếu biến), Planning health 200.
- **Q169a/Q169b = DECIDED (YES/YES).**
- **Audit:** contract BE N3a + AI N2b, payload thật 5 món (in-process, key local giả), FE `main` `6459537`. Kế hoạch N4 ở `HANDOFF_SESSION_44.md` mục 6; câu mới Q170–Q174.
- **Bàn giao:** `HANDOFF_SESSION_44.md`, log `2026-12-13-SESSION-44-N4-PLAN.md`. Phân loại **PASS** (tài liệu). **N4 chưa có code, chưa tạo branch.**

## 5.43 Phiên 45: N4 User FE `/ai-nutri` (chờ review, 2026-12-13)
- **Quyết định:** Q170–Q174 DECIDED (mục 18).
- **Code:**
  - FE nhánh `feat/ai-nutrition-n4-ui`, commit `28052e0` (38 file, +5204/−3), [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19);
  - section "Tra cứu dinh dưỡng món ăn" dưới phần ảnh;
  - axios riêng (không JWT, không interceptor, 35 s);
  - zod kiểm contract; chỉ hiện số chính thức;
  - FNDDS opt-in, tách riêng;
  - nguyên liệu có nhãn "(không đầy đủ)";
  - blocker dịch + nguyên văn;
  - retry an toàn với rate limit;
  - deep link `?dish=`.
- **Kiểm thử:**
  - `npm test` 173/173 (`main` 68), type-check 0 lỗi, lint 0 error, build OK;
  - CI push + PR success;
  - E2E local 88/88 × 2, gồm 503/429 thật, timeout 35 s, luồng ảnh A với YOLO thật;
  - 2 lỗi giao diện tìm thấy qua ảnh chụp, đã sửa trước commit.
- **Bàn giao:** `HANDOFF_SESSION_45.md`, log `2026-12-13-SESSION-45-N4-UI.md`. Phân loại **PASS WITH CONDITIONS** (chờ review/merge; production cần Q163).

## 5.44 Phiên 46: khôi phục, kiểm trạng thái thật, review FE #19, hướng dẫn Q163 (chỉ tài liệu, 2026-12-13)
- **Quyết định (người dùng):** Q175 (merge #19 chỉ sau Q163 + Render nutrition 200), Q176 (hoãn danh sách nguyên liệu đầy đủ, không mở rộng N4).
- **46a (15:23–15:35 UTC):** kiểm trạng thái, review dở (N1–N5), test/type-check/lint/build đạt; bàn giao viết dở, chưa commit.
- **46b (16:04–16:20 UTC):**
  - GitHub/Render/Vercel/local khớp phiên 45; Render nutrition 503 nhanh = thiếu biến;
  - review hết code #19 + đối chiếu AI N2b/Core N3a: không lỗi chặn; **R1** (nguyên liệu lặp → trùng key/mục), **R2** ("1.500" → 1,5 g) đề xuất sửa (Q177); N3 rút lại;
  - `npm test` 173/173;
  - hướng dẫn Q163 (`HANDOFF_SESSION_46.md` mục 6).
- **Bàn giao:** `HANDOFF_SESSION_46.md`, log `2026-12-13-SESSION-46-N4-REVIEW.md`. Phân loại **PASS WITH CONDITIONS**.

## 5.45 Phiên 47: Q177, deploy Modal nutrition, nghiệm thu D5 (PARTIAL, 2026-12-13)
- **Quyết định:** D1–D5 = Q177, Q163a/b, Q178, Q179 (xem `HANDOFF_SESSION_47.md` mục 1).
- **Code:** FE #19 `4b95d7a` (R1 + R2, +10 test, 183/183, CI đạt).
- **Hạ tầng:**
  - Modal `gastrowise-ai-nutrition` deployed (`c0d8124`), secret riêng;
  - người dùng đặt 2 biến Render, sửa URL một lần.
- **D5:**
  - API Core → Modal PASS (5 món × 2, 25 nguyên liệu, 404/400; 41 request trong log Modal);
  - phân biệt số chính thức và FNDDS PASS;
  - giao diện và portion BLOCKED (Vercel SSO, CORS, không POST production) → Q180.
- **Bàn giao:** `HANDOFF_SESSION_47.md`, log `2026-12-13-SESSION-47.md`, nhánh `docs/session-47-handoff`. Phân loại **PARTIAL**; D4 chưa làm.

## 5.46 Phiên 48: khôi phục sau merge #19 và audit nút "Thiết lập khẩu vị AI" (2026-12-14, chỉ audit)
- **Trạng thái:**
  - FE #19 đã được người dùng merge → FE `main` `60f2bc8`; Vercel Production deploy thành công;
  - Q180 = A, Q181 hoãn.
- **Audit:**
  - `Navbar.tsx:328` trỏ tới `/preferences`, tức wizard Tạo lộ trình;
  - Web chưa có trang thiết lập Taste DNA và chưa gọi `/taste-dna`;
  - đề xuất Q182 = B (`/profile/taste-dna`); Q183 cho endpoint `vector/:userId` không guard.
- **Bàn giao:** `HANDOFF_SESSION_48.md`, log `2026-12-14-SESSION-48.md`, báo cáo `docs/audit/2026-12-14-web-taste-dna-navigation-audit.md`, ghi trên nhánh `docs/session-47-handoff` (PR #9). Không sửa code.

## 5.47 Phiên 49: trang Thiết lập khẩu vị trên User Web (Q182 = B, 2026-12-14)
- **Code:** FE PR #20 `fix/web-taste-dna-navigation` `237ec6f` (23 file, +2268/−3).
  - Trang `/profile/taste-dna`, API `tasteDna.api.ts`, schema zod, `tasteDnaForm.ts`, 4 component;
  - Navbar 1 dòng; link trong tab profile.
- **Kiểm thử:** 220/220, tsc 0, lint 0 lỗi, build OK, CI 4/4; E2E 45/45 × 2 (lưu, tải lại, lưu lỗi, GET lỗi, quiz, user mới hoặc đã có, hồi quy Tạo lộ trình và AI Planner, màn hình 390 px).
- **Bàn giao:** `HANDOFF_SESSION_49.md`, báo cáo `docs/session-logs/2026-12-14-SESSION-49-TASTE-DNA-WEB.md`, ghi trên nhánh `docs/session-47-handoff` (PR #9). Chưa merge, chưa deploy.

## 5.48 Phiên 50: hoàn thiện giao diện đăng nhập Web Admin (2026-12-14)
- **Code:** Admin FE PR #9 `feat/admin-login-ui-polish` `3331b7a` (5 file, +334/−39): `src/app/login/page.tsx`, `src/app/globals.css`, mới `src/modules/auth/login-form.ts` + `src/shared/lib/__tests__/login-form.test.ts` (12 test), `tsconfig.test.json`.
- **Nguyên nhân lỗi 2 con mắt:** icon native `::-ms-reveal` của Edge, không phải React render 2 lần.
- **Kiểm thử:** 213/213, tsc 0, lint 0 lỗi, build OK, CI 4/4; E2E Edge 45/45 × 2 (9 mục bắt buộc + kiểm CSSOM, ảnh chụp, responsive 360/390/768/1440).
- **Bàn giao:** `HANDOFF_SESSION_50.md`, log `docs/session-logs/2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md`, trên nhánh `docs/session-47-handoff` (PR #9). Chưa merge, chưa deploy.

## 5.49 Phiên 51: audit Quản lý nhà hàng, Chất lượng dữ liệu, Duyệt quán (2026-12-14, chỉ audit)
- **Khôi phục:** Admin PR #9 đã merge (`17b95ab`, Vercel Production success); các `main` khác không đổi; không PR code nào mở; Docs PR #9 `7c2b2af` `CLEAN`.
- **Audit:** snapshot `git archive` của BE `9b494df`, Admin `17b95ab`, FE `9f326d4`, Mobile `5019d76`; truy vết Admin → API → guard → service → Mongo; đối chiếu Web/Mobile; đo production chỉ GET.
- **Kết quả:** R01–R22 (5 P0, 9 P1, 8 P2), kế hoạch 6 PR, checklist 10 tiêu chí, Q184–Q190.
- **Bàn giao:** báo cáo `docs/audit/2026-12-14-restaurant-management-audit.md`, `HANDOFF_SESSION_51.md`, log `docs/session-logs/2026-12-14-SESSION-51-RESTAURANT-AUDIT.md`, nhánh `docs/session-47-handoff` (PR #9).

## 5.50 Phiên 52: triển khai Restaurant Management & Data Governance (2026-12-14, đang làm)
- **Khôi phục:** GitHub khớp phiên 51; mọi worktree sạch; bằng chứng audit còn nguyên.
- **Quyết định:** Q184–Q190, Q106, Q112 APPROVED (bảng ở `HANDOFF_SESSION_52.md` mục 2).
- **Kế hoạch:** Mobile-1 `fix/mobile-restaurant-null-data` → Web-1 `fix/web-restaurant-null-data` → BE-1 `fix/restaurant-null-api-contract` → BE-2 visibility + quality gate → BE-3 change request + xoá mềm → Admin-1. Tiến độ ở `HANDOFF_SESSION_52.md` mục 4.
- **Kết quả:** Mobile PR #8 `018af92` (CI: E2E đạt, `expo-doctor` đỏ do bản vá Expo SDK 58, có trên cả `main` → Q192); FE PR #21 `3bcfe7b` (CI 4/4, `CLEAN`). Dừng ở cổng BE-1. Chi tiết, bảng nghiệm thu và prompt phiên 53 ở `HANDOFF_SESSION_52.md`.

## 5.51 Phiên 53: Q192 Mobile CI, cổng BE-1 (2026-12-14)
- **Khôi phục:** GitHub khớp phiên 52; worktree sạch.
- **Quyết định:** Q192 = B; Q191 = CÓ (BE-4: R04 P0, R09, Q187, R14, trước Admin-1).
- **Kết quả:** Mobile PR #9 `248094d` (CI 3/3, `CLEAN`, chưa merge). Dừng trước BE-1 (Q193, Q194). Chi tiết ở `HANDOFF_SESSION_53.md`, log `docs/session-logs/2026-12-14-SESSION-53-Q192-MOBILE-CI.md`.

## 5.52 Phiên 54: Q193 cập nhật Mobile PR #8 (2026-12-14)
- **Khôi phục:** Mobile #9 MERGED (`2d4572c`); các `main` khác không đổi; worktree sạch.
- **Kết quả:** Mobile PR #8 head `9711ba2` (merge `origin/main`), CI 3/3 PASS, `CLEAN`, chưa merge. Cổng BE-1 đạt. Chi tiết `HANDOFF_SESSION_54.md`, log `docs/session-logs/2026-12-14-SESSION-54-Q193-MOBILE-PR8.md`.

## 6. Chưa hoàn thành
**Phiên 54 (mới nhất):** người dùng review + merge Mobile PR #8 (`9711ba2`) và FE PR #21; trả lời Q194 (và Q195); giao BE-1 → BE-2 → BE-3 → BE-4 → Admin-1 (`HANDOFF_SESSION_54.md` mục 6–7).

**Phiên 53:** người dùng merge Mobile PR #9, trả lời Q193/Q194; cập nhật nhánh Mobile PR #8 → CI xanh; rồi BE-1 → BE-2 → BE-3 → BE-4 → Admin-1 (`HANDOFF_SESSION_53.md` mục 6–7).
**Phiên 52 (mới nhất):** Q192 (Mobile CI `expo-doctor`) và Q191 (BE-4) chờ người dùng; review Mobile PR #8 và FE PR #21; sau đó BE-1 → BE-2 → BE-3 → (BE-4) → Admin-1 (`HANDOFF_SESSION_52.md` mục 8–9).

**Phiên 51:**
- Người dùng review báo cáo audit, trả lời Q184–Q190, Q106, Q112.
- Phiên 52: triển khai theo báo cáo mục 8 (Mobile-1, Web-1, BE-1 trước). Menu Management chỉ bắt đầu sau khi nghiệm thu đủ 10 tiêu chí (báo cáo mục 9).
- GET-kiểm Production `/login` (Admin #9 đã merge) và `/profile/taste-dna`; người dùng thử `/login` trên Edge.

**Phiên 50:**
- Admin PR #9 chờ review/merge; sau merge GET-kiểm Production `/login` và người dùng thử trên Edge bằng tài khoản demo admin.
- GET-kiểm Production `/profile/taste-dna` (FE #20 đã merge).
- Q183, tuỳ chọn C, D5 Nutrition → D4 → audit Planning; sao lưu, #60.

**Phiên 46 (mới nhất):**
- **Q177:** sửa R1 + R2 trên #19 (chờ người dùng quyết định).
- **Q163** (người dùng, `HANDOFF_SESSION_46.md` mục 6.2) → Claude GET nghiệm thu → người dùng merge #19 (Q175).
- Chưa làm: mở Vercel Preview, chạy lại UI/E2E.
- Q167, N4b Mobile, Q176 (sau khi N4 ổn định), dữ liệu dinh dưỡng, hardening A, IPv6, dọn worktree.
- **Vận hành:** sao lưu fail, issue #60, quán demo công khai.

**Phiên 45:**
- **FE PR #19 (N4)** chờ người dùng review/merge; merge sẽ tự deploy Vercel Production (Q175).
- **Q163** (Modal nutrition + 2 biến Render): Core nutrition 503 cho tới khi xong. Q161 chưa xác minh trên Render (Q167).
- **Việc tiếp theo:**
  - task AI + BE danh sách nguyên liệu đầy đủ (Q170 → Q176);
  - N4b Mobile;
  - dữ liệu dinh dưỡng (Q148–Q156, Q159), N5/N6;
  - hardening A (Q143/Q158), IPv6 (Q166), dọn worktree (Q144).
- **Vận hành:** sao lưu fail, issue #60, quán demo công khai.

**Phiên 44:**
- **N4 code** chờ duyệt kế hoạch + Q170–Q174.
- Q163 (Modal nutrition + 2 biến Render): Core nutrition 503 cho tới khi xong. Q161 chưa xác minh trên Render (Q167).
- Mobile, dữ liệu dinh dưỡng, hardening A (Q143/Q158), IPv6 (Q166), dọn worktree (Q144). Sao lưu fail, issue #60, quán demo công khai.

**Phiên 43:**
- Render chưa deploy BE `main` `9b494df` (nutrition 404): Q161 và N3a chưa chạy và chưa xác minh trên production (Q167).
- Q163 (Modal nutrition + biến Render), N4 FE (Q169), Mobile, dữ liệu dinh dưỡng, hardening A (Q143/Q158), IPv6 (Q166), dọn worktree + nhánh remote đã merge (Q144).
- Sao lưu fail, issue #60, quán demo công khai.

**Phiên 42:**
- Q161 đã merge (BE #64, `main` `9b494df`). Chưa xác minh trên Render thật (cần deploy; xem Q167).
- Render chưa chạy BE `main` (`ec50f56` hay `9b494df`): nutrition 404 lúc 01:01 UTC.
- Deploy nutrition (Q163), N4 (cách hiển thị đã quyết định ở Q164, thời điểm chưa quyết định), dữ liệu, hardening A (Q143/Q158), dọn worktree (Q144): như phiên 41.

**Phiên 41:**
- N3a chờ review BE #63.
- Chưa deploy: Modal `gastrowise-ai-nutrition` chưa deploy, Render chưa có biến `NUTRITION_*` (Q163).
- N4 FE `/ai-nutri` chưa bắt đầu (Q164). Endpoint ảnh chưa lên lịch (Q160).
- Dữ liệu vẫn chặn mọi món (Q152b/Q154b/Q148/Q150/Q151).
- Hardening A (Q143/Q158) chưa làm. Dọn worktree (Q144) chưa làm.

**Phiên 40:** N2b chờ review PR #11 (đã merge ở đầu phiên 41); Modal chưa deploy (Q157); endpoint ảnh chưa giao (Q160); dữ liệu vẫn chặn mọi món (Q152b/Q154b/Q148/Q150/Q151); N3/N4 chưa bắt đầu.

**Phiên 39:** N2a chờ review PR #10; dữ liệu vẫn chặn mọi món (Q152/Q154/Q148/Q150); N2b chưa bắt đầu (Q153/Q155).

**Phiên 38:**
- AI #9 đã merge, nên N1 không còn chờ review.
- **N2 Nutrition Engine** chưa bắt đầu, chờ duyệt (Q153).
- **Chặn bởi dữ liệu (vẫn còn):**
  - cả 5 món chưa `recipe_derived`;
  - 7 proxy: `beef_broth`, `baguette_vn`, `liver_pate`, `mayonnaise`, `cooking_oil`, `tapioca_starch`, `vinegar` (Q154);
  - 2 unmapped: `cha_lua`, `perilla_raw` (Q150);
  - 4 `CLOSE` thiếu `match_note` (Q152);
  - công thức chưa cân (Q120, Q148, Q149);
  - chưa có license bảng Việt Nam (Q145).
- Hardening A (Q143), dọn worktree (Q144, thêm `wt-ai-nutrition-n0`/`n1`) chưa làm.

**Phiên 37 (mới nhất):**
- [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) (N1): chờ người dùng review/merge.
- **Công thức 5 món chưa cân** (mọi `grams`/`serving_grams` = `null`), chờ nhóm (Q120, Q148, Q149).
- **License Bảng thành phần thực phẩm Việt Nam** chưa có (Q145). Chả lụa, tía tô/kinh giới chưa có nguồn (Q150). 7 nguyên liệu proxy (nước dùng bò, bánh mì ổ, pa tê, bơ trứng, bột năng, dầu ăn, giấm).
- Biến thể lớp `Bun` tạm chọn bún thịt nướng (Q147). Hiển thị proxy FNDDS hay không (Q146).
- **N2** chưa làm (bộ tính công thức → `NutritionLookupResult`, S/M/L, hao hụt, API trên Modal app riêng). PR hardening A (Q143) chưa làm. Dọn worktree (Q144) chưa làm.

**Phiên 36 (mới nhất):**
- [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8): chờ người dùng review/merge. Không deploy Modal.
- **PR hardening A** (chưa làm, cần duyệt):
  - ảnh hỏng trả 400 và không lộ `str(e)`;
  - `run_in_threadpool` + lock;
  - `YOLO_AUTOINSTALL=False` trên Modal;
  - tuỳ chọn: xem lại CLAHE (golden mới, được duyệt).
- **N1, chỉ chuẩn bị dữ liệu, chưa code:** xác minh license Bảng thành phần thực phẩm Việt Nam 2007; `fdcId` USDA; nhóm cân công thức 5 món và chụp ảnh benchmark.
- **RF-DETR:** fine-tune 5 lớp + benchmark trên Modal app riêng có giới hạn chi phí (Q140). Adapter chưa chạy với checkpoint thật.
- Mục phiên 35 bên dưới không đổi (F1 `PUBLIC_GATEWAY_URL`, Q134/Q135, sao lưu, #60, ẩn demo, F2–F9).

**Phiên 35 (mới nhất):**
- F1: [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) **đã merge và đã deploy**. Còn: người dùng xác nhận `PUBLIC_GATEWAY_URL` trên Render là origin công khai; upload thử một lần bằng tài khoản test (chỉ khi được phép); hỏi dọn nhánh `feat/avatar-gridfs-storage` và worktree `wt-be-avatar-storage`; Q134, Q135.
- AI Nutrition: **chưa code**. Chờ Q118–Q124, Q136–Q142. Chưa đo trên Modal, chưa thử ONNX Runtime.
- Các mục phiên 30–34 bên dưới không đổi (sao lưu, issue #60, ẩn demo + N11, dọn FE giả, F2–F9).

**Phiên 34 (mới nhất):** F1 chỉ còn: review/merge [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) (người dùng), deploy Render, đặt `PUBLIC_GATEWAY_URL` đúng origin công khai, thử upload thật một lần bằng tài khoản test. Q134, Q135 chưa trả lời. Các mục phiên 33/32/30 bên dưới không đổi (sao lưu, issue #60, ẩn demo + N11, dọn FE giả, F2–F9...).

**Phiên 33, phần 2 (mới nhất):** F1 PARTIAL:
1. Sửa `.temp/avatar-gridfs-wip/s33/run-e2e.sh`: thêm `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BACKEND_URL` giá trị giả (GoogleStrategy bắt buộc `clientID` lúc khởi động); kiểm thêm biến bắt buộc khác trong log; rồi chạy lại.
2. Nếu E2E đạt: commit `[feat]: thien store user avatars in mongodb gridfs`, push qua URL sạch, mở PR vào `main` (không merge, không deploy), xem CI.
3. Các mục Free-First khác (F2–F9) và mọi mục của phiên 32/33 phần 1 bên dưới không đổi.

**Phiên 33 (mới nhất):** mọi mục của phiên 32 bên dưới còn nguyên, trừ mục 1 (Free-First audit) **đã xong** và "Render chưa chạy `d8d3811`" **đã hết** (probe 404). Thêm các task Free-First chờ duyệt (roadmap mục 6 của báo cáo):
1. P0: F2 sao lưu (B2, Q128), F1 avatar bền vững (Q130), quy tắc ping Render (R2).
2. P1: F3 gỡ Gemini + F4 gỡ `puppeteer` (Q127), F5 QR local trên Mobile (Q133), F6 ghi nguồn Open-Meteo.
3. P2: F7 Leaflet thuần (Q126), F8 model sentiment (Q131), F9 YOLO AGPL (Q118), LICENSE dự án (Q132).

**Phiên 32 (mới nhất):** mọi mục của phiên 30/31 bên dưới **còn nguyên** (sao lưu fail thêm 1 lần lúc 12-12 10:00 UTC, issue #60, Render chưa chạy `d8d3811`, ẩn demo + N11, dọn FE giả, Q100/Q14/Q15/Q99). Thêm:
1. **Free-First audit chưa xong:** tra điều khoản dịch vụ (Render, Vercel Hobby, Atlas, EAS, Open-Meteo, OSM tiles, Gemini, model HF sentiment, R2/B2 cho sao lưu), xem repo Docs, viết báo cáo 7 mục + roadmap + đề xuất task.
2. **AI Nutrition:** chưa có task code; chờ Q118–Q124. Bước đầu đề xuất: N0 (bỏ mặc định 450 kcal, ảnh hỏng → 400, `run_in_threadpool`, sửa `FOOD_RECOGNITION.md`, script benchmark).
3. **Dữ liệu production:** 103 quán Cluster01 đã công khai (gồm 22 thiếu giá, 8 ảnh sai) trong khi N11 (mapper tự điền giá/giờ/điện thoại) chưa sửa và Render chưa chạy `main` mới: cần người dùng xác nhận (Q125, Q112).
4. Chưa đo `/predict-food` trên Modal (latency, cold start); chưa có tập OOD.

**Phiên 31 (mới nhất):** bulk approval đã merge; chưa E2E UI với backend thật (Q117). Các mục 1–7 của phiên 30 bên dưới **không đổi** (sao lưu, issue #60, Render chưa chạy `d8d3811`, ẩn demo + N11, dọn FE giả, dữ liệu thật, Q100/Q14/Q15/Q99).
**Phiên 30 (mới nhất):**
1. **Sao lưu (chặn):** cấu hình secret `BACKUP_MONGO_URI`, `BACKUP_ENCRYPTION_PASSPHRASE`, `BACKUP_S3_BUCKET`, `BACKUP_S3_ENDPOINT_URL`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` trong environment `production-backup` (người dùng làm). Sau đó chạy tay một lần và chạy restore drill.
2. **Issue #60 (chặn):** chờ Q103.
3. **Render Core chưa chạy `d8d3811`:** người dùng xem dashboard Render (auto-deploy, log build).
4. **Ẩn demo + N11 (PR BE):** kế hoạch ở log mục 3.3, chờ Q106–Q109.
5. **Dọn nội dung giả trên FE (PR FE):** kế hoạch ở log mục 3.3, chờ Q107–Q109.
6. **Dữ liệu thật:** cần Atlas chỉ đọc (Q110) → dry-run → import quarantine → duyệt thủ công (Q111–Q113).
7. Q100 bootstrap super_admin; EAS env và channel (Q14); AI degraded (Q15, cần URL/key Modal); Mobile Q99.

**Phiên 29 (mới nhất):**
1. Issue BE #60: `register`, `forgot-password`, `reset-password`, `reset-password-2fa` vẫn lộ email có/không, bị khoá. Cần người dùng chốt hướng (Q103), rồi PR BE, sau đó PR Web + Mobile sửa thông báo.
2. Sao lưu MongoDB theo lịch (`mongodb-scheduled-backup.yml`) fail mỗi ngày từ 2026-12-08 (lần cuối 2026-12-11 09:34 UTC). Chưa đọc log nguyên nhân; Q6 cũ nhắc secret `BACKUP_MONGO_URI` (Q104).
3. Mobile Q99: số điện thoại giả `0912345678`, điểm mặc định 4.8, ảnh Unsplash fallback, AI Nutri viết cứng.
4. Chưa xác minh Render đã deploy BE `main` `d8d3811` (cần quyền probe, Q4).
5. Q100 bootstrap super_admin production; Q91 nhãn sentiment giả khi AI tắt; Q72 owner ghim review ẩn; Q97 Copilot; Q98 model ảnh; Q92 limiter đăng nhập; Q93 `seed:demo` cũ viết cứng mật khẩu; N11 mapper BE tự điền giá/giờ/điện thoại.
6. Không cần kiểm thử lại vai/RBAC/UI trừ khi muốn xác minh sau merge trên stack `.local-demo` (chưa chạy lại trên `main` mới).
7. Treo từ trước: ảnh đại diện (BLOCKED, `75760b9` chỉ ở local), dataset (Q42–51), Docs #4/#6/#7/#8, AI #6 draft.

**Phiên 26 (mới nhất):**
1. Người dùng review/merge theo thứ tự: PR spec Q87 (chưa có) → BE #56 → FE #18 → BE #57.
2. B1 (Q96): sửa đăng nhập để email không tồn tại cũng trả 401 như sai mật khẩu (đổi auth, chờ đồng ý).
3. Q91 (nhãn sentiment giả khi AI tắt), Q72 (owner ghim review ẩn), Q97–Q99 (Copilot, model ảnh, Mobile fallback/số điện thoại giả).
4. Trước deploy: xác minh Render, quyết định bootstrap super_admin production (Q100), kiểm tra env production, chạy `anon_test.py` trên staging.

**Phiên 25 (task Local Demo Accounts, tiếp tục trong `wt-be-demo-accounts` + `.local-demo`):** Mục 1 của "Phiên 24, phần 2" bên dưới **đã xong**: người dùng đã merge Admin FE #7.
1. Dựng lại stack: `cd /Users/thin/Developer/Gastrowise/.local-demo && ./up.sh && ./seed.sh`.
   - `env.sh` đã có. Muốn dùng mật khẩu riêng thì xoá `env.sh` và chạy `GASTROWISE_DEMO_PASSWORD=… ./make-env.sh`.
   - Image AI: `cd ../wt-demo-ai && docker build -t gw-demo-ai:9932854 .` (lâu, kéo wheel CUDA).
2. `source ports.sh; source env.sh; python3 tests/api_test.py`. Sửa kỳ vọng đặt sai theo shape thật, nhưng **không sửa kỳ vọng bảo mật** cho khớp lỗi; ghi lỗi thành phát hiện.
3. UI Admin 7 vai (Edge CDP, có thể chuyển `ui_e2e.mjs` của `wt-admin-rbac/.temp/owner-reviews-e2e`), UI User FE `user_demo`, Mobile (API + test), các luồng AI (log mục 5).
4. Tài liệu `docs/runtime/LOCAL_DEMO_ACCOUNTS.md` trong BE (không mật khẩu). Chạy `npm run test:microservices`. Commit `[feat]: thien add local demo accounts seeding`, push qua URL sạch, PR (không merge). Chỉ khi người dùng đồng ý (Q88).
5. Báo cáo blocker/non-blocker và kết luận có đủ điều kiện deploy hay chưa.


**Phiên 24, phần 2:** bước 1 của "Phiên 24" bên dưới **đã xong** (PR #7). Còn:
1. Người dùng review và merge [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7). Nếu có review: sửa trong `wt-admin-rbac` trên nhánh `feat/granular-admin-permissions`, commit mới (không force push), chạy lại tsc/test/lint/build (và `ui_e2e.mjs` nếu đổi giao diện).
2. BE (chỉ khi người dùng cho phép, Q87): PR riêng sửa `owner-reviews.spec.ts` cho `main` xanh lại (cấp `reviews.moderate` cho admin trong test, hoặc đổi kỳ vọng thành 403), tạo từ `main` `d14aa27` trong worktree mới.
3. BE task riêng (Q81): stats/favorites bịa số, chặn pin/feature review ẩn, sắp theo `pinnedAt`, escape `search`.
4. Sau khi deploy: Super Admin cấp quyền cho admin; kiểm tra Admin FE trên môi trường deploy.

**Phiên 24:** mục 1–4 của "Phiên 23" bên dưới **đã xong** (E2E đạt hết), không làm lại. Còn:
1. Khi người dùng xác nhận Q82, làm trong `wt-admin-rbac`:
   - `git reset --soft 2ae18ed` (giữ nguyên toàn bộ thay đổi);
   - `git add` **từng file** trong danh sách mục 7 (không `git add .`; `node_modules` là symlink, `.temp/` gitignored);
   - commit `[feat]: thien implement granular admin permissions`;
   - push qua `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git` nhánh `feat/granular-admin-permissions`;
   - mở PR vào `main` (theo Q86: Draft hay Ready), ghi rõ phụ thuộc BE #54, #55 và các điểm BE còn mở. Không merge.

   Trước đó: chạy lại tsc, test, lint, build, rồi kiểm tra `git diff --cached --stat` khớp 17 mục.
2. Theo câu trả lời Q74–Q78 (nếu khác phương án tạm chọn): sửa `insights.ts`, Dashboard hoặc trang owner, rồi chạy lại E2E (`ui_e2e.mjs`).
3. BE (task riêng, chỉ khi người dùng cho phép, Q80–Q81): sửa spec `owner-reviews.spec.ts:671` khi gộp; `/reviews/stats`, `/favorites/top` không bịa số; chặn pin/feature review ẩn; sắp theo `pinnedAt`; escape `search`.

**Phiên 23 (Admin FE, nối tiếp trong `wt-admin-rbac`; mục 1–7 của "Phiên 22" bên dưới đã xong, không làm lại):**
1. Dựng lại stack E2E: `wt-admin-rbac/.temp/owner-reviews-e2e/`, trình tự ở log phiên 23, mục 6.1.
   - Cần build Admin FE với `NEXT_PUBLIC_API_URL=http://127.0.0.1:3930/api/v1`.
   - BE dùng `wt-be-e2e-rbac-owner/dist` (đã build).
2. Chạy `run_api.py seed`, `empty`, `fill`, `restart-core.sh`, `full`. Mục tiêu: pass hết, chỉ được có các dòng "BE gap" đã biết.
3. Viết và chạy E2E giao diện bằng Microsoft Edge headless qua CDP (danh sách kiểm tra ở log phiên 23, mục 6.3), kèm ảnh chụp và CSV ở cả 2 pha.
4. Tắt stack (`down.sh`, xoá `env.sh`, `seed.json`) rồi build lại Admin FE không đặt `NEXT_PUBLIC_API_URL`.
5. Nếu tất cả đạt: báo cáo và **chờ người dùng xác nhận** trước khi squash (`[feat]: thien implement granular admin permissions`), push qua `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git` và mở PR (không merge).
6. Theo câu trả lời Q74–Q78 (nếu khác phương án tạm chọn), sửa `insights.ts`, Dashboard hoặc trang owner.

**Phiên 22 (Admin FE, nối tiếp trong `wt-admin-rbac`, thay đổi chưa commit trên `d2241ba`).** Mục 1 của "Phiên 21" (test helper) đã xong.
1. Trang `src/app/owner-reviews/page.tsx` dùng `owner-reviews.ts`:
   - bộ lọc status (`all|active|hidden|pending`), quán (từ `GET /admin/restaurants`, đã owner-scoped), tìm kiếm, phân trang;
   - badge "Đang hiển thị" / "Đã bị ẩn" / "Chờ duyệt";
   - review `hidden` chỉ đọc, không có nút; pin/unpin và feature/unfeature bằng `PATCH`;
   - thông báo lỗi bằng `describeOwnerReviewError`.
2. Test `owner-reviews.test.ts` (query, parse, payload, lỗi). Cập nhật `permissions.test.ts`: thêm `/owner-reviews` vào bảng EXPECTED, test riêng cho owner-only (super_admin/admin/user bị chặn), loại rule owner-only khỏi 2 test "mỗi quyền mở đúng trang" và "super_admin vào mọi trang". Hiện 3 test này đỏ.
3. Q71: trên Dashboard, thống kê review tổng hợp (thẻ đếm, hàng sentiment, biểu đồ tròn) chuyển sang `analytics.read`. Danh sách "Đánh giá gần nhất" giữ `reviews.read`. Sửa `DashboardAccess` và test tương ứng.
4. Q73, tạo helper thuần (ví dụ `src/shared/lib/insights.ts`):
   - mỗi số liệu có trạng thái `ok` / `empty` / `error` / `forbidden`;
   - `/reviews/stats` có `totalReviews === 0` thì coi là `empty` và bỏ qua phần trăm bịa của BE;
   - xử lý fallback của `/favorites/top` theo Q74;
   - biểu đồ hoạt động tính theo ngày từ `created_at` của `/itineraries/all` (theo Q75), bỏ series đặt bàn;
   - CSV escape đúng (tên quán có dấu phẩy) và ghi rõ trạng thái thay vì số giả.
5. Dashboard: bỏ `activityChartData`, `|| 1` của biểu đồ tròn, ảnh `picsum`, `diemTrungBinh || 5`, `diaChi || 'TP. Hồ Chí Minh'`, nhãn sai "reviews trong 5 gần nhất". Đổi lỗi thành trạng thái thay vì 0. Sửa `tenNguoiDung` thành `userName`.
6. AI Insights: bỏ '+28.4%'/'+24.5%' GMV, '+12 quán mới', mặc định 'Lẩu Thái…', thẻ cảnh báo ('12 đánh giá tiêu cực', '95%'), Smart Promo ('+18% GMV', '75%', '15%'), Weather ('40%'), và CSV ('89%', '15%', "Đang tăng trưởng ổn định"). Chỉ giữ số liệu thật: số quán, tổng review và tỷ lệ sentiment, featured/hidden count, top yêu thích (nếu thật).
7. `npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build`.
8. E2E 4 vai với #54 + #55, gộp ở local trong worktree tạm (không push), và kiểm tra bằng Edge headless (10 trường hợp bắt buộc).
9. Squash thành `[feat]: thien implement granular admin permissions`, push, mở PR (không merge). Chỉ làm khi người dùng xác nhận không còn blocker.

**Phiên 21 (Admin FE RBAC). Mục 1–4 của "Phiên 20" bên dưới đã xong, trừ test helper mới.**
1. Viết test trong `src/shared/lib/__tests__/`:
   - `permissions.test.ts`;
   - `dashboard-access.test.ts`;
   - `permission-editor.test.ts`;
   - `permission-dialog.test.tsx` (render bằng `react-dom/server`; `tsconfig.test.json` đã có `jsx: react-jsx` và `include`).
2. Tích hợp Owner Reviews **sau khi người dùng chấp nhận contract #55 (Q70)**:
   - cho owner vào `/reviews`, lấy dữ liệu từ `GET /admin/owner/reviews`;
   - ghim/nổi bật gọi `PATCH /admin/owner/reviews/:id`;
   - ẩn nút ẩn/xoá/quét sentiment với owner;
   - widget review trên Dashboard cho owner.
3. E2E thật với BE #54 + #55 (merge cả hai vào một worktree tạm ở local, không push) và kiểm tra giao diện bằng Edge headless.
4. Squash 2 commit WIP thành `[feat]: thien implement granular admin permissions`, push, mở PR, không merge.
5. BE follow-up (sau khi #54 và #55 merge): thêm `OwnerReviewsController` vào `endpoint-permission-coverage.spec.ts`.

**Phiên 20 (Admin FE RBAC, nối tiếp từ worktree `wt-admin-rbac`):**
1. `src/app/data-quality/page.tsx` bỏ `isAdmin`, dùng `can('data_quality.preview')`; `ReviewQueuePanel` ẩn Duyệt/Từ chối theo `data_quality.approve|reject`.
2. Dashboard `src/app/page.tsx`: widget người dùng theo `users.read`, lộ trình theo `itineraries.read`, đếm quán qua `/admin/restaurants` khi có `restaurants.read` hoặc là owner; `ai-insights` tương tự.
3. Viết lại `src/shared/lib/__tests__/auth.test.ts` theo chữ ký mới; test mới cho `permissions.ts`, `permission-editor.ts`, và render `PermissionManagerDialog` bằng `react-dom/server` (thêm file vào `tsconfig.test.json`, đặt `"jsx": "react-jsx"`).
4. `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
5. E2E thật với BE #54 (kế hoạch: mục 8 của `docs/session-logs/2026-12-10-ADMIN-FE-RBAC.md`): 4 vai, URL trực tiếp, reload, cấp/thu hồi quyền.
6. Commit `[feat]: thien implement granular admin permissions`, push qua URL sạch, PR vào `main`, không merge.


**Phiên 19, phần 2 (Granular RBAC):**
1. Người dùng review/merge BE #54 (Claude không merge).
2. **Admin FE** (chưa code, worktree `wt-admin-rbac` có sẵn):
   - `auth.ts` thêm `hasPermission`; route và sidebar lọc theo permission.
   - Ẩn nút theo quyền trong từng trang.
   - Chuyển danh sách sang `/admin/restaurants`, `/admin/menu-items`, `/admin/reviews`.
   - Trang Users: modal "Phân quyền" (chỉ super_admin) gọi `PATCH /users/:id/permissions`; `getAssignableRoles('admin')` chỉ còn `user`/`owner`.
   - Owner chỉ thấy quán/món của mình; ẩn trang Reviews với owner.
   - Test, tsc, lint, build. PR riêng.
3. Sau khi BE deploy: Super Admin cấp quyền cho từng admin hiện có (chưa có script hàng loạt; nếu cần thì làm script dry-run riêng, không tự chạy).
4. Chưa kiểm thử: Admin FE với BE mới, Render/production, dữ liệu thật.

**Phiên 19 (redesign Restaurant Card):**
1. ~~Người dùng review và merge FE PR #17~~: **đã merge** 2026-12-08 18:30 UTC (`d9d6c90`).
2. Chưa test trên thiết bị thật (iOS/Android), với dữ liệu Core thật, dark mode, giao diện tiếng Anh, trình đọc màn hình.
3. Quán thiếu `status` trên Explore, SSR, gợi ý, tìm bằng ảnh vẫn hiện "Đang hoạt động", vì Core mapper đổi thành `'open'`. Muốn bỏ phải có PR BE (Q35, Q58).
4. Fallback ảnh `picsum.photos` trong card và mặc định của `handleToggleFavorite` chưa đổi (ngoài phạm vi; Q32).

**Phiên 18 (chuẩn hoá ảnh đại diện):**
1. Người dùng đặt biến môi trường trong terminal chạy Claude Code (không dán vào chat): `ATLAS_READONLY_URI`, `ATLAS_WRITE_URI`, `ATLAS_EXPECTED_HOST_PREFIX=cluster01.`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, và `PEXELS_API_KEY` (hoặc `UNSPLASH_ACCESS_KEY`).
2. `survey` chỉ đọc trên Atlas thật; đối chiếu với bản dump (số quán, `rawPreserved`, quán demo có ảnh Unsplash/picsum?). Nếu khác, báo người dùng trước khi làm tiếp.
3. Tìm ảnh cho 16 quán có món rõ; xem từng ảnh để xác nhận; ghi nguồn, tác giả, giấy phép vào manifest. 5 quán còn lại giữ ảnh cũ (`manual_review`).
4. `upload` lên Cloudinary → `dry-run` → **người dùng duyệt** → `apply` → `verify` → kiểm tra API (`GET` restaurant) và UI.
5. Push nhánh BE, mở PR (báo cáo theo mục 7 của yêu cầu task); không merge.
6. Chưa xác minh: Render có dùng `cluster01/gastrowise` không (nếu có, `apply` là ghi production).

**Phiên 17 (Dataset expansion):**
1. Người dùng review [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8), trả lời câu hỏi 42–51.
2. **P0, điều kiện tiên quyết** (mỗi mục một PR riêng, chưa làm):
   - (a) BE: bỏ các giá trị bịa trong `mapRestaurantToDTO` (Q35);
   - (b) AI hoặc Core: chỉ nạp/trả quán public (`publicVisibilityFilter`). AI `mongo.py` đang `find({})`. Chưa kiểm tra Core có lọc lại kết quả AI không;
   - (c) BE: normalizer OSM `libs/shared/src/ingestion/osm-restaurant.normalizer.ts`, có test.
3. P1 pilot OSM khoảng 3 phường trên `gastro_core_test` (chỉ dry-run). Cần cài `osmium` (và `duckdb` cho P2), và phải được phép.
4. Chưa đo: số quán Overture/FSQ ở TP.HCM; số OSM có cùng lúc `cuisine` + địa chỉ + giờ; biên giới OSM là TP.HCM cũ hay mới.
5. Múi giờ container Core (ảnh hưởng `checkIsOpen`): chưa kiểm tra.


**Phiên 16 (Audit upload/import ảnh):**
1. Người dùng review [Docs PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/7).
2. Chọn task code tiếp (đề xuất: Admin-FE bỏ hoặc gắn nhãn "Simulate AI Scan", sau khi Admin #6 merge vì cùng file `menu/page.tsx`).
3. Các giai đoạn roadmap trong mục 11 của báo cáo #7: validate URL ảnh ở BE; gỡ `uploads/avatars/` khỏi repo BE; thiết kế metadata nguồn ảnh; CLI import ảnh; upload file sau khi người dùng chọn nơi lưu trữ; placeholder trung tính ở client.

**Phiên 15 (Image Data Integrity):**
1. ~~Review/merge BE #53, Admin #6~~: **đã merge** 2026-12-08 09:35 UTC (phát hiện ở phiên 17). Còn: người dùng review [Docs PR #6](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/6).
2. **Atlas chỉ đọc (BLOCKED):** cần URI của một DB user chỉ có quyền `read`, đặt trong biến môi trường (vd. `ATLAS_READONLY_URI`) ở terminal chạy Claude Code; không dán URI vào chat. Truy vấn cần chạy: mục 6 của báo cáo audit.
3. Chờ quyết định sản phẩm, chưa sửa:
   - `reviews.service.ts` `generateFallbackReviews`: quán chưa có review thì trả 5 review giả;
   - Admin "Simulate AI Scan" lưu một món cố định vào thực đơn thật;
   - fallback ảnh picsum/Unsplash ở Web, Admin, Mobile (chỉ hiển thị);
   - `mapRestaurantToDTO` tự điền số điện thoại, giá, giờ mở cửa, địa chỉ;
   - Admin payload món tự thêm tag `['Hot']`.
4. Dữ liệu cũ: món tạo trước #53/#6 có thể có URL Unsplash trong `menu_items.image`. Cần thống kê bằng Atlas chỉ đọc; dọn dữ liệu là task riêng, có dry-run và phải được duyệt.
5. Ba quán dùng chung ảnh: cần người xem lại thủ công.
6. (Chỉ khi có yêu cầu gallery) Thêm `images[]`: phải loại trùng theo ID ảnh (bỏ `@resize_…`), và pipeline phải ghi `images` (hiện không ghi).

**Phiên 9–13 (Mobile ↔ Render), cập nhật phiên 15:** #6 và #52 đã merge. Còn mục 1c/1f/1g/2/4/5 bên dưới, và kiểm tra Planning trên Render sau khi deploy `11ff293`.

**Phiên 9 (Mobile ↔ Render):**
1. ~~Tạo Mobile PR~~: **xong ở phiên 10** ([#6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6)). Chờ người dùng review. Không merge.
1b. ~~Sửa workflow E2E Mobile + REST-03~~: **xong, [PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/7) đã merge** (`6d5b003`, phiên 11). E2E 11/11 PASS.
1e. **(Phiên 12) Xong:** PR #6 đã cập nhật từ `main` và có thêm 4 commit sửa, E2E 11/11 trên `2d9dbc8`. **Còn: người dùng review/merge #6.**
1f. **(Phiên 12) BE PR mới (chưa làm, cần người dùng đồng ý):** `jwt.strategy.ts` của Planning trả **503** (không phải 401) khi Core `auth-status` timeout hoặc mất kết nối; chỉ trả 401 khi Core trả lời tài khoản không `active`, hoặc trả 401/404. Thêm spec.
1g. **(Phiên 12) Mobile PR riêng (chưa làm):** nhãn UI chỉ ghi "AI tối ưu" khi `optimizedBy` là `OR-Tools TSPTW`; fallback thì ghi rõ là tối ưu theo heuristic.
1d. ~~**PR #6 cần chạy lại E2E trên `main` mới**~~ (xong ở phiên 12) (nhánh `fix/mobile-render-cold-start` ahead 1 / behind 3). Chỉ "re-run" job cũ là không đủ: run `pull_request` dùng lại merge ref cũ (chưa có fix của #7). Cách làm: cập nhật nhánh từ `main` (nút "Update branch" hoặc merge `main` vào nhánh qua URL sạch) rồi chờ CI. **Cần người dùng cho phép**, vì đây là thay đổi trên PR #6.
1c. BE (PR riêng, chưa làm): thêm `AUTH_ENCRYPTION_KEY` vào `environment:` của `core-service` trong `docker-compose.yml`.
2. Người dùng (hoặc Claude, nếu được phép và có quyền vào project Expo): tạo biến môi trường EAS `preview` (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_PLANNING_API_URL`, `plaintext`), rồi `npm run update:preview`, rồi kiểm tra group mới trên thiết bị thật.
3. ~~**Task B**~~: **xong ở phiên 13**, [BE PR #52](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/52) (`6887463`), chờ review. Không merge. Sau khi merge: kiểm tra trên Render (log `PORT`, `/health/ready`).
4. Gốc lỗi 503 AI trên Render (cần log Core trên Render hoặc quyền probe Modal). Có thể trùng với redeploy Modal (câu hỏi 12).
5. Test thiết bị thật: banner, itinerary khi Planning ngủ, login. Xác minh Expo Go hay development build mở được link Preview.

**Task AI Integration (phiên 5–8, vẫn mở):**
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

## 7. File và module đã thay đổi (phiên 5–23)
**Phiên 46:**
- Không đổi code ở repo nào.
- Docs:
  - mới `docs/development/handoffs/HANDOFF_SESSION_46.md`, `docs/session-logs/2026-12-13-SESSION-46-N4-REVIEW.md`;
  - sửa file này.

**Phiên 45 (FE, nhánh `feat/ai-nutrition-n4-ui`, commit `28052e0`, PR #19 chưa merge; danh sách đầy đủ ở `HANDOFF_SESSION_45.md` mục 4):**
- **Sửa (4):**
  - `package.json` (script test);
  - `tsconfig.test.json`;
  - `src/app/(main)/ai-nutri/page.tsx` (+1 import, +1 dòng);
  - `src/lib/constants/index.ts`.
- **Mới:**
  - `src/lib/constants/nutrition.ts`;
  - `src/lib/validation/schemas/nutrition.schema.ts`;
  - `src/lib/api/{nutritionErrors,nutrition.api,nutritionQueries}.ts`;
  - `src/lib/utils/{nutritionDisplay,nutritionUrl}.ts`;
  - `src/hooks/queries/useNutrition.ts`, `src/hooks/{useSecondsUntil,useDelayedFlag}.ts`;
  - 14 component trong `src/components/features/nutrition/`;
  - 10 file test (gồm `scripts/test-alias.cjs` và fixture).
- **Docs:** `HANDOFF_SESSION_45.md` (mới), `docs/session-logs/2026-12-13-SESSION-45-N4-UI.md` (mới), file này.
- Phiên 39–44: file thay đổi ghi trong `HANDOFF_SESSION_39.md`…`HANDOFF_SESSION_44.md`.

**Phiên 38 (AI, nhánh `feat/ai-nutrition-n1-dataset`, commit `918c7af`, đã merge):**
- **Sửa:** `app/nutrition/dataset.py`, `tests/test_nutrition_dataset.py`, `docs/ai/NUTRITION_N1_DATASET.md`.
- **Không đổi:** `data/nutrition/` và mọi file runtime/A như phiên 37.
- **Docs:** `docs/development/handoffs/HANDOFF_SESSION_38.md` (mới), `docs/session-logs/2026-12-12-SESSION-38-AI-NUTRITION-N1-MERGE.md` (mới), file này.

**Phiên 37 (AI, nhánh `feat/ai-nutrition-n1-dataset`, commit `dc4cae4`):**
- **Mới:** `app/nutrition/dataset.py`; `data/nutrition/{sources,ingredients,dishes}.json`, `data/nutrition/README.md`; `evaluation/nutrition/{__init__,fdc_extract}.py`; `tests/test_nutrition_dataset.py`; `evaluation/tests/test_fdc_extract.py`; `docs/ai/NUTRITION_N1_DATASET.md`.
- **Sửa:** `app/nutrition/__init__.py` (1 dòng docstring), `docs/ai/NUTRITION_DATA_AUDIT.md` (1 dòng trỏ sang N1).
- **Không đổi:** `app/core`, `app/api`, `app/schemas`, `main.py`, `api.py`, `modal_app.py`, requirements, `best.pt`, `data.yaml`, `datasets/`, `app/nutrition/catalog.py`.
- Docs (phiên 37): `docs/session-logs/2026-12-12-AI-NUTRITION-N1.md` (mới), file này.

**Phiên 36 (AI, nhánh `feat/ai-nutrition-n0-foundation`):**
- **Mới:**
  - `tests/contracts/test_predict_food_regression.py`, `tests/contracts/fixtures/predict_food_golden.json`;
  - `app/nutrition/{__init__,sources,schemas,detections,image_io,catalog}.py`, `tests/test_nutrition_foundation.py`;
  - `evaluation/vision/{__init__,detection_metrics,detectors,benchmark_detectors}.py`, `evaluation/tests/test_detector_benchmark.py`;
  - `docs/ai/NUTRITION_DATA_AUDIT.md`, `docs/ai/AI_NUTRITION_N0.md`.
- **Sửa:**
  - `app/core/nutrition_data.py`: chỉ docstring, AST trùng `main`;
  - `docs/ai/FOOD_RECOGNITION.md`: ghi chú mục 4.
- **Docs:** thêm `docs/session-logs/2026-12-12-AI-NUTRITION-N0.md`; sửa file này.

**Phiên 35:** không đổi code. Docs: thêm `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md`, `docs/session-logs/2026-12-12-AI-NUTRITION-ANALYSIS-PLAN.md`; sửa file này. 8 file F1 nay đã nằm trong BE `main` `2b5757f`.

**Phiên 34:** 8 file F1 dưới đây (không đổi so với phiên 33 phần 2) đã commit `b53f057`. Docs: thêm log phiên 34.

**Phiên 33, phần 2 (BE, CHƯA commit, worktree `wt-be-avatar-storage`, nhánh `feat/avatar-gridfs-storage`):**
- Mới: `apps/core-service/src/auth/avatar-storage.service.ts`, `apps/core-service/src/auth/avatar.controller.ts`, `apps/core-service/src/auth/avatar.controller.spec.ts` (21 test).
- Sửa: `auth.controller.ts` (bỏ `uploadAvatar` và import `diskStorage`), `auth.module.ts` (đăng ký `AvatarController`, `AvatarStorageService`), `avatar-upload.util.ts` (bỏ `ensureAvatarUploadDir`, `generateSafeAvatarFilename`; thêm `detectImageMime`, `buildAvatarUrl`, `extractStoredAvatarId`, `AVATAR_PUBLIC_PATH`, `AVATAR_ID_PATTERN`; `verifyUploadedAvatarSignature` trả MIME phát hiện được và so cả kích thước buffer), `auth.controller.spec.ts` (bỏ test upload cũ, đã chuyển sang spec mới), `auth-phase231-hardening.spec.ts` (bỏ assert tên file UUID, thêm assert MIME phát hiện; bỏ biến `authController` không dùng).
- Diff: 5 file sửa (69 thêm, 123 xoá) + 3 file mới.

**Phiên 33, phần 1:** không đổi code. Docs: thêm `docs/audit/2026-12-12-free-first-technology-audit.md`, `docs/session-logs/2026-12-12-FREE-FIRST-AUDIT-COMPLETE.md`.

**Phiên 32:** không đổi file code nào. Docs (nhánh `docs/m13-3-session-handoff`): thêm `docs/audit/2026-12-12-ai-nutrition-engine-audit.md`, thêm `docs/session-logs/2026-12-12-AI-NUTRITION-FREE-STACK-AUDIT.md`, cập nhật file này.

**Phiên 31 (Admin FE, đã merge vào `main` `edd6714`):** mới `src/modules/data-quality/bulk-approval.ts`, `src/modules/data-quality/BulkApprovalControls.tsx`, `src/shared/lib/__tests__/bulk-approval.test.ts`, `src/shared/lib/__tests__/bulk-approval-controls.test.tsx`; sửa `src/modules/data-quality/ReviewQueuePanel.tsx`, `tsconfig.test.json`. Repo khác: không đổi. Docs: `HANDOFF_SESSION.md` + log `docs/session-logs/2026-12-12-ADMIN-BULK-APPROVAL.md`.

**Phiên 30:** không đổi code ở repo nào. Docs (nhánh `docs/m13-3-session-handoff`): sửa `docs/development/handoffs/HANDOFF_SESSION.md`, thêm `docs/session-logs/2026-12-12-DEPLOY-DEMO-REALDATA-AUDIT.md` và `docs/audit/2026-12-12-cluster01-readiness.csv`.

**Phiên 29 (đã merge vào BE `main` `d8d3811`, so với `b0307fa`):**
- #59: `apps/core-service/src/auth/auth.service.ts`, `apps/core-service/src/auth/auth.login-enumeration.spec.ts` (mới).
- #56: `apps/core-service/src/reviews/reviews.service.ts`, `apps/core-service/src/reviews/admin-reviews.controller.ts`, `apps/core-service/src/restaurants/restaurant-visibility.ts`, `apps/core-service/src/reviews/review-visibility.spec.ts` (mới).
- #57: `libs/shared/src/seeding/demo-accounts.ts` + `.spec.ts`, `scripts/seeding/seed-demo-accounts.ts`, `docs/LOCAL-DEMO-ACCOUNTS.md` (mới), `package.json` (script `seed:demo-accounts`).
- #58 (trước đó): `apps/core-service/src/owner-reviews/owner-reviews.spec.ts`.
- Code do phiên 29 viết: chỉ `3dc533c` (#61, đã đóng, không vào `main`) và 3 merge commit `37b8c40`, `54604f0`, `c1d2942` (không đổi nội dung PR).
- FE #18 (merge `6459537`): trang và thẻ quán chỉ hiện dữ liệu thật (phiên 26).

**Phiên 25 (BE, chưa commit, `wt-be-demo-accounts` trên `d14aa27`):**
- `??` `libs/shared/src/seeding/demo-accounts.ts`, `libs/shared/src/seeding/demo-accounts.spec.ts`, `scripts/seeding/seed-demo-accounts.ts`;
- `M` `package.json` (thêm `seed:demo-accounts`).

Sao lưu: `wt-be-demo-accounts/.temp/demo-accounts-wip/s25/{tracked.patch,untracked.tgz,local-demo-kit.tgz}` (gitignored; kit không kèm `env.sh`).

Ngoài repo: `/Users/thin/Developer/Gastrowise/.local-demo/` (script và test). `env.sh` (0600) chứa secret local, không commit, không in.

**Phiên 24, phần 2:** không sửa code. 17 mục cộng 2 commit WIP được gộp thành `510ac8e` (so với `2ae18ed`: 30 files changed, 4487 insertions(+), 801 deletions(-); danh sách: `git show --stat 510ac8e`). Docs: thêm mục 10 vào `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md`, sửa file này.

**Phiên 24:** không thêm, sửa hay xoá file nào trong code Admin FE. Danh sách cần commit (17 mục, trên `d2241ba`; 2 commit WIP `e94d98a`, `d2241ba` đã có từ phiên 21):
- `M`: `src/app/ai-insights/page.tsx`, `src/app/page.tsx`, `src/shared/components/layout/AdminLayout.tsx`, `src/shared/lib/auth.ts`, `src/shared/lib/dashboard-access.ts`, `src/shared/lib/permissions.ts`, `tsconfig.test.json`;
- `??`: `src/app/owner-reviews/`, `src/modules/owner-reviews/`, `src/shared/components/ui/MetricState.tsx`, `src/shared/lib/insights.ts`, `src/shared/lib/__tests__/{dashboard-access,insights,owner-reviews,permission-editor,permissions}.test.ts`, `src/shared/lib/__tests__/permission-dialog.test.tsx`.

Ngoài repo (gitignored, chỉ local): `.temp/owner-reviews-e2e/ui_e2e.mjs` (mới), `ui-empty/`, `ui-full/` (bằng chứng), `.temp/rbac-wip/s24/` (sao lưu).
Docs (phiên 24): thêm `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md`, sửa file này.

**Phiên 23 (Admin FE, chưa commit, trên `d2241ba`; sao lưu `.temp/rbac-wip/s23/`):**
- Mới:
  - `src/app/owner-reviews/page.tsx`;
  - `src/shared/lib/insights.ts`;
  - `src/shared/components/ui/MetricState.tsx`;
  - `src/shared/lib/__tests__/owner-reviews.test.ts`, `insights.test.ts`.
- Sửa:
  - `src/app/page.tsx` (Dashboard, viết lại);
  - `src/app/ai-insights/page.tsx` (viết lại);
  - `src/shared/lib/dashboard-access.ts`;
  - `tsconfig.test.json`;
  - `src/shared/lib/__tests__/permissions.test.ts`, `dashboard-access.test.ts`.
- `git status` lúc bàn giao: 7 file sửa (`ai-insights/page.tsx`, `page.tsx`, `AdminLayout.tsx`, `auth.ts`, `dashboard-access.ts`, `permissions.ts`, `tsconfig.test.json`) và 11 mục mới. Tính từ `d2241ba`: +670/−589 dòng ở file tracked.
- Ngoài repo (không commit): worktree BE tạm `wt-be-e2e-rbac-owner` (detached; merge local `f8400e2` = `1b3c9f4` + `9679133`; `node_modules` là symlink).

**Phiên 22 (Admin FE, chưa commit, trên `d2241ba`):**
- Mới:
  - `src/shared/lib/__tests__/permissions.test.ts`, `dashboard-access.test.ts`, `permission-editor.test.ts`, `permission-dialog.test.tsx`;
  - `src/modules/owner-reviews/owner-reviews.ts`.
- Sửa:
  - `src/app/ai-insights/page.tsx` (số nhà hàng `null`/"—");
  - `src/shared/lib/permissions.ts` (`ownerOnly`, luật `/owner-reviews`, `isOwnerOnlyRoute`);
  - `src/shared/lib/auth.ts` (re-export);
  - `src/shared/components/layout/AdminLayout.tsx` (mục sidebar, câu Access Denied).
- Không có thay đổi ở BE, FE, Mobile, AI.

**Phiên 21:**
- **BE #55 (mới):** `apps/core-service/src/owner-reviews/`, gồm:
  - `owner-reviews.module.ts`, `owner-reviews.controller.ts`, `owner-reviews.service.ts`, `owner-reviews.spec.ts`;
  - `dto/query-owner-reviews.dto.ts`, `dto/update-owner-review.dto.ts`.
- **BE #55 (sửa):** `apps/core-service/src/app.module.ts` (đăng ký module).
- **Admin FE, commit `d2241ba` (local), mới:** `src/shared/lib/dashboard-access.ts`.
- **Admin FE, commit `d2241ba` (local), sửa:**
  - `src/app/data-quality/page.tsx`, `src/modules/data-quality/ReviewQueuePanel.tsx`;
  - `src/app/page.tsx`, `src/app/ai-insights/page.tsx`;
  - `src/modules/users/permission-editor.ts` (nhãn `analytics.read`);
  - `src/shared/lib/__tests__/auth.test.ts`, `tsconfig.test.json`.
- **Admin FE, phần phiên 20:** đã nằm trong commit `e94d98a` (local).

**Phiên 20 (Admin FE, chưa commit, worktree `wt-admin-rbac`):**
- **Mới:** `src/shared/lib/permissions.ts`, `src/shared/components/ui/ApiErrorNotice.tsx`, `src/modules/users/{permission-editor.ts, PermissionManagerDialog.tsx, PermissionManager.tsx}`.
- **Sửa:** `src/shared/lib/auth.ts`, `src/shared/components/layout/AdminLayout.tsx`, `src/app/{users,restaurants,menu,reviews,contacts,itineraries}/page.tsx`.
- **Chưa sửa (cần làm):** `src/app/data-quality/page.tsx`, `src/modules/data-quality/ReviewQueuePanel.tsx`, `src/app/page.tsx`, `src/app/ai-insights/page.tsx`, `src/shared/lib/__tests__/auth.test.ts`, `tsconfig.test.json`.

**Phiên 19, phần 2 (BE [BE PR #54](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/54), `1b3c9f4`, 43 file, +3058/−189):**
- **Mới:**
  - `libs/shared/src/rbac/{admin-permissions.ts, permissions.guard.ts, index.ts, admin-permissions.spec.ts, permissions.guard.spec.ts}`;
  - `apps/core-service/src/users/{admin-permissions.controller.ts, dto/update-user-permissions.dto.ts}`;
  - `apps/core-service/src/restaurants/{admin-restaurants.controller.ts, dto/query-admin-restaurants.dto.ts, restaurants.rbac.spec.ts}`;
  - `apps/core-service/src/reviews/admin-reviews.controller.ts`;
  - `apps/core-service/src/rbac/{rbac-http.integration.spec.ts, endpoint-permission-coverage.spec.ts}`.
- **Sửa (Core):** `libs/shared/src/index.ts`; `auth/jwt.strategy.ts`; `internal/internal-users.controller.ts`; `users/{schemas/user.schema.ts, dto/safe-user-response.dto.ts, users.controller.ts, users.service.ts, users.module.ts}`; `restaurants/{restaurants.controller.ts, restaurants.service.ts, restaurants.module.ts, restaurant-visibility.ts}`; `reviews/{reviews.controller.ts, reviews.module.ts}`; `contacts/contacts.controller.ts`; `interactions/interactions.controller.ts`.
- **Sửa (Planning):** `acl/core-api.client.ts`, `auth/jwt.strategy.ts`, `itineraries/{itineraries.controller.ts, itineraries.service.ts}`.
- **Spec cập nhật:** `auth.profile-security`, `jwt.strategy` (Core, Planning), `contacts.controller`, `restaurants.m13-3-review`, `restaurants.security-audit`, `users.controller`, Planning `itineraries.controller`/`service`/`integration`.
- **Xoá:** hàm `isPrivilegedRestaurantViewer` (trong `restaurant-visibility.ts`). Không xoá file nào.
- **Admin FE:** chưa có thay đổi.
- **Docs (Docs #5):** mới `docs/session-logs/2026-12-09-GRANULAR-RBAC.md`; cập nhật file này.

**Phiên 19:**
- FE (nhánh `feat/restaurant-card-redesign`, `45e6b3e` + `d15de27`, đã push, [FE PR #17](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/17)), 9 file, +592/−97:
  - sửa: `src/components/features/restaurant/RestaurantCard.tsx`, `src/locales/vi.json`, `src/locales/en.json`, `package.json` (script `test`), `tsconfig.test.json`;
  - mới: `src/components/features/restaurant/RestaurantCardTags.tsx`, `src/lib/utils/restaurantCard.ts`, `src/lib/constants/restaurant-card.ts`, `src/lib/utils/__tests__/restaurantCard.test.ts`.
  - Không xoá file nào. Các trang dùng card không sửa.
- Docs (Docs #5, nhánh này): mới `docs/session-logs/2026-12-09-RESTAURANT-CARD-REDESIGN.md`; cập nhật file này.

**Phiên 18:**
- BE (nhánh `feat/restaurant-avatar-normalization`, `75760b9`, **chưa push**), 4 file mới: `scripts/avatar-normalization/avatar-normalization.core.ts`, `avatar-normalization.core.spec.ts`, `cli.ts`, `README.md`. Không sửa file có sẵn.
- Docs (Docs #5, nhánh này): mới `docs/session-logs/2026-12-09-AVATAR-NORMALIZATION.md`; cập nhật file này.

**Docs phiên 17:**
- mới (Docs #8, nhánh `feat/restaurant-dataset-expansion-plan`): `docs/data-ingestion/REAL_RESTAURANT_DATASET_EXPANSION_PLAN.md`;
- mới (Docs #5, nhánh này): `docs/session-logs/2026-12-08-DATASET-EXPANSION.md`;
- cập nhật (Docs #5): file này.

Phiên 17 không sửa repo code nào. Ngoài repo, chỉ cập nhật memory cục bộ của Claude.

**Docs phiên 16:**
- mới (Docs #7, nhánh `audit/image-upload-import-architecture`): `docs/audit/IMAGE_UPLOAD_IMPORT_ARCHITECTURE_AUDIT.md`;
- cập nhật (Docs #5, nhánh này): file này và `docs/session-logs/2026-12-08-IMAGE-DATA-INTEGRITY.md`.

Phiên 16 không sửa repo code nào (BE, FE, Admin, Mobile, AI).

**BE phiên 15** (PR #53, `5240d02`):
- sửa: `apps/core-service/src/restaurants/restaurants.service.ts` (helper `firstRealImageUrl`, mapper, `createMenuItem`);
- mới: `apps/core-service/src/restaurants/restaurants.image-integrity.spec.ts`.

**Admin phiên 15** (PR #6, `796c3e1`):
- sửa: `src/app/menu/page.tsx` (+2/−1), `tsconfig.test.json`;
- mới: `src/shared/lib/menu-item-image.ts`, `src/shared/lib/__tests__/menu-item-image.test.ts`.

**Docs phiên 15:**
- mới (Docs #6): `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md`;
- mới (Docs #5, nhánh này): `docs/session-logs/2026-12-08-IMAGE-DATA-INTEGRITY.md`;
- cập nhật file này.

Không xoá file. Không đổi schema, dependency, Dockerfile hay CI.

**BE phiên 13** (PR #52, `6887463`):
- mới: `apps/planning-service/src/planning-port.util.ts`, `apps/planning-service/src/planning-port.util.spec.ts`;
- sửa: `apps/planning-service/src/main.ts` (+2/−1);
- không đổi: Dockerfile, `docker-compose.yml`, `.env.example`, CI, Core, nginx; không đổi API contract, database hay dependency.

**Mobile phiên 12** (PR #6, `8790507`..`2d9dbc8`):
- mới: `src/lib/api/planning.ts`;
- sửa: `src/lib/api/warmup.ts` (`ensurePlanningReady`), `src/app/(tabs)/itineraries.tsx`, `src/app/ai-planner.tsx`, `src/app/itinerary/[id].tsx`, `app.config.js` (bỏ guard), `metro.config.js` (thêm guard), `README.md`, `scripts/e2e.sh` (log solver PLAN-01), `src/lib/__tests__/backend-cold-start.test.mjs` (+10 test), `tsconfig.test.json`;
- merge từ `main`: `.github/workflows/e2e-integration.yml`, `scripts/e2e.sh` (của #7).

Không xoá file. Không đổi URL, runtimeVersion hay dependency.

**Docs phiên 12:** cập nhật file này và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` (mục 11–12).

**Mobile phiên 11** (`d616d3f`, PR #7, đã merge): sửa `scripts/e2e.sh` (khối REST-03). Không thêm hay xoá file.

**Docs phiên 11:** cập nhật file này và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` (mục 9–10).

**Mobile phiên 10** (`446ffa1`, PR #7): sửa `.github/workflows/e2e-integration.yml`. Không thêm hay xoá file nào được commit (2 file `.env.docker.ci`, `docker-compose.ci-auth.yml` chỉ tạo tạm trong runner CI).

**Docs phiên 10:** cập nhật file này và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` (mục 6–8).

**Mobile phiên 9** (`33bad9b`):
- mới: `src/lib/api/warmup.ts`, `src/components/BackendStatusBanner.tsx`, `src/lib/__tests__/backend-cold-start.test.mjs`, `eas.json`, `app.config.js`, `scripts/public-api-env.js`;
- sửa: `src/lib/api/client.ts`, `src/app/_layout.tsx`, `src/app/(tabs)/itineraries.tsx`, `src/app/ai-planner.tsx`, `src/app/itinerary/[id].tsx`, `package.json` (2 script), `tsconfig.test.json`, `README.md`, `.env.example`.

Không xoá file. Không đổi URL, auth, runtimeVersion hay dependency.

**Docs phiên 9:** `docs/audit/MOBILE_BACKEND_CONNECTIVITY_AUDIT.md`, `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md`, file này.

**FE phiên 8** (`de1b52b`): mới `src/lib/api/aiIntegration.ts`, `src/lib/api/__tests__/ai-integration.test.ts`; sửa `ImageSearchModal.tsx`, `ai-nutri/page.tsx`, `AiWeatherRecommendationCard.tsx`, `tsconfig.test.json`.

**AI phiên 7** (`fe5817c`): sửa `requirements.txt`, `requirements-dev.txt`, `.github/workflows/ai-ci.yml` (chỉ bước cài torch CPU). Không sửa code ứng dụng.

**BE phiên 6** (`ffc9b55`): mới `restaurants.ai-integration.spec.ts`; sửa `ai-integration.util.ts` (type response AI), `restaurants.service.ts` (dùng type, bỏ biến thừa).

**BE phiên 5** (`6b5e87c`, base `ab5daaf`, 4 file):
- mới: `apps/core-service/src/restaurants/ai-integration.util.ts`
- sửa: `restaurants.service.ts` (`searchByImage`, `fetchAiWeather` mới, `getWeatherRecommendation`, `getPersonalizedRecommendations`, `getFallbackRecommendations`, `chatWithAI`), `restaurants.controller.ts` (multer limit + fileFilter cho `search-by-image`), `restaurants.service.spec.ts` (2 test cập nhật theo contract mới)

Không xoá file nào. Mobile, Admin chưa thay đổi.

## 8. API và database
**Phiên 46:** không đổi API hay database.
- Review xác nhận FE #19 khớp contract Core N3a (`9b494df`) và AI N2b (`c0d8124`).
- Biến Render cho Q163 (theo `nutrition-ai.config.ts`):
  - `NUTRITION_AI_SERVICE_URL`: http(s), không credential/query/fragment;
  - `NUTRITION_INTERNAL_AI_KEY`: phải khác `INTERNAL_AI_KEY`;
  - `NUTRITION_AI_TIMEOUT_MS`: tuỳ chọn, 1000–25000, mặc định 10000.

**Phiên 45:** không đổi API hay database. FE N4 chỉ đọc API Core N3a có sẵn (guest, 60/30 mỗi phút; contract ở `HANDOFF_SESSION_44.md` mục 6.1):
- `GET /api/v1/nutrition/dishes`;
- `GET /api/v1/nutrition/dishes/:dishKey?include_reference_values=`;
- `POST /api/v1/nutrition/dishes/:dishKey/portion`;
- `GET /api/v1/nutrition/ingredients/:ingredientId`.

**Phiên 39–44** (chi tiết trong `HANDOFF_SESSION_39.md`…`HANDOFF_SESSION_44.md`):
- phiên 39: engine N2a, chưa có API;
- phiên 40: AI N2b `/nutrition/*` trên app riêng;
- phiên 41: Core N3a `/api/v1/nutrition/*` (BE #63, merge ở phiên 42);
- phiên 42: Q161 `trust proxy` (BE #64), không đổi API;
- phiên 43–44: chỉ tài liệu.

**Phiên 38:** không đổi API hay database. Chưa có Nutrition API; `EMPTY_CATALOG` vẫn rỗng; `/predict-food` không đổi.

**Phiên 37:** không đổi API hay database. Dữ liệu N1 là file JSON trong repo AI (`data/nutrition/`), không được runtime đọc, không có collection Mongo mới.

**Phiên 35:** F1 (`GET /api/v1/media/avatars/:id`, collection `avatars.files`/`avatars.chunks`) **đã lên `main` và Render**. AI Nutrition: chỉ đề xuất (chưa duyệt), chi tiết ở báo cáo mục 8: AI `POST /nutrition/analyze` (1..5 file; `images[].items[]` có `recognition`/`portion`/`per100g`/`nutrients`/`nutrition.basis`; `totals` chỉ cộng item được chọn), `POST /nutrition/recalculate`, `GET /nutrition/dishes`; BE proxy `/api/v1/nutrition/*` có rate limit. Không đổi DB nếu chưa lưu lịch sử (Q123).

**Phiên 33, phần 2 (F1, chưa merge):**
- `POST /api/v1/auth/avatar`: request/response không đổi (`file` multipart → `{ picture }`); `picture` nay là `${PUBLIC_GATEWAY_URL}/api/v1/media/avatars/<ObjectId>` thay cho `/uploads/avatars/<uuid>.<ext>`. Lỗi mới có thể gặp: 503 khi DB lỗi (trước đây lỗi ghi đĩa là 500).
- **Mới** `GET /api/v1/media/avatars/:id` (công khai): 200 ảnh, 400 id sai, 404 không có, 503 DB lỗi.
- **DB:** collection mới `avatars.files`, `avatars.chunks` trong DB Core. Không migration, không sửa dữ liệu cũ, không đổi schema `users`. Avatar cũ (`/uploads/...`, URL Google) giữ nguyên.

**Phiên 32:** không đổi API/DB. Đề xuất (chưa duyệt) cho AI Nutrition: AI `POST /nutrition/analyze` (`files[]` 1..5), `POST /nutrition/recalculate`, `GET /nutrition/dishes`; BE `POST /nutrition/analyze` (`FilesInterceptor('files', 5)`, 8 MB/ảnh, rate limit), giữ `/predict-food` và `search-by-image`. Dữ liệu dinh dưỡng giai đoạn đầu lưu dạng file có version trong repo AI, không phải MongoDB. Chi tiết mục 7–8 của báo cáo.

**Phiên 31:** không thêm API, không đổi schema hay DB. Admin dùng lại `PATCH /restaurants/:id/review` `{ decision: 'approve' }` (một request mỗi quán, tuần tự) và `GET /restaurants/admin/review-queue`. Contract BE: approve cần `data_quality.approve`; quán không còn chờ duyệt → 409; mỗi quyết định có một audit `RESTAURANT_REVIEW_APPROVE`.

**Phiên 30 (không thay đổi, chỉ đo):**
- Endpoint công khai đang trả demo: `GET /restaurants`, `/restaurants/:id`, `/restaurants/:id/dishes`, `/reviews/restaurant/:id`, `/recommendations/food`, `/restaurants/recommended`, `/restaurants/weather-recommend`, `POST /restaurants/chat`, `POST /restaurants/search-by-image`. Collection: `restaurants`, `menu_items`, `reviews`, `users` (core), `itineraries` (planning).
- Dấu hiệu demo: `isDemo: true`, `externalSource: 'gastrowise_demo'`, `ingestionBatchId: 'm10-3-demo-seed-20261203'`, tên có "(Demo)". Dữ liệu thật: `externalSource: 'foody_shopeefood'`, quarantine `status: closed` + `requiresManualReview: true` + `quarantineReason: MISSING_UPSTREAM_STATUS`.
- Tên biến môi trường cần có (theo code, chưa xác minh trên nền tảng):
  - Core: `MONGODB_URI`, `CORE_DB_NAME`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `AUTH_ENCRYPTION_KEY`, `INTERNAL_SERVICE_KEY`, `INTERNAL_AI_KEY`, `AI_SERVICE_URL`, `FRONTEND_URL`, `BACKEND_URL`, `PUBLIC_GATEWAY_URL`, `GOOGLE_CLIENT_ID/SECRET`, `GEMINI_API_KEY`, `SMTP_HOST/PORT/USER/PASS`, `REDIS_URL`, `NODE_ENV`, `PORT`;
  - Planning: `MONGODB_URI`, `PLANNING_DB_NAME`, `JWT_SECRET`, `CORE_SERVICE_URL`, `AI_SERVICE_URL`, `INTERNAL_SERVICE_KEY`, `INTERNAL_AI_KEY`, `PORT`;
  - AI (Modal secret `gastrowise-ai-secrets`): `MONGODB_URI`, `MONGODB_DB_NAME`, `MONGODB_COLLECTION_NAME`, `INTERNAL_AI_KEY`;
  - FE: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_GATEWAY_URL`, `BACKEND_INTERNAL_URL`, `API_GATEWAY_INTERNAL_URL`;
  - Admin: `NEXT_PUBLIC_API_URL`;
  - Mobile (EAS): `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_PLANNING_API_URL`.

**Phiên 29 (nay trên BE `main` `d8d3811`):**
- `POST /auth/login`: email không tồn tại / tài khoản không có mật khẩu / sai mật khẩu → cùng `401 Invalid credentials` (trước: 404 kèm email, 500 với tài khoản Google). Banned → 403 chỉ khi đúng mật khẩu.
- `GET /reviews`, `GET /reviews/all`, `GET /reviews/restaurant/:id` (công khai): chỉ trả review không ở trạng thái `hidden`/`pending`, bỏ qua `?status`; `/reviews/all` bỏ review của quán chưa xác minh (`pending`, `requiresManualReview`, `reviewStatus: rejected`), `limit` tối đa 100; `/reviews/restaurant/:id` trả 404 cho quán không tồn tại/chưa xác minh, `[]` khi không có review (bỏ `generateFallbackReviews`).
- `GET /admin/reviews` (`reviews.read`) vẫn thấy mọi trạng thái.
- Script `npm run seed:demo-accounts` (chỉ DB loopback `gastro_core_test`/`gastro_planning_test`). Không đổi schema; user demo có thêm field `isDemo`, `demoBatchId`.
- Không có migration; không chạm Atlas/production.

**Phiên 25:** không đổi API hay schema. Seed ghi vào Mongo Docker local `gw-demo-mongo` (volume `gw-demo-mongo-data`, DB `gastro_core_test`/`gastro_planning_test`).
- User demo có thêm field `isDemo`, `demoBatchId`. Đây là dữ liệu thêm, không đổi schema; Mongoose bỏ qua khi đọc.
- Không chạm Atlas, Render hay production.

**Phiên 24, phần 2:** không đổi API hay database. Contract của #54 + #55 nay đã nằm trên BE `main` `d14aa27`; Admin FE gọi đúng các route đó (danh sách ở log phiên 24, mục 10.1).

**Phiên 24:** không đổi API hay database. Contract #55 đã được xác nhận bằng chạy thật:
- GET trả cả review `hidden`/`pending` của quán mình; `restaurantId` của quán khác trả 403; `ownerId` bị bỏ qua;
- PATCH chỉ nhận một key `isFeatured`/`pinnedAt`, key khác 400.

E2E chỉ ghi vào Mongo Docker tạm `gw-owner-e2e-mongo` (đã xoá).

**Phiên 23:** không đổi API hay database (chỉ Admin FE). Admin FE gọi:
- `GET /admin/owner/reviews` (query từ `buildOwnerReviewsQuery`, không có `ownerId`);
- `PATCH /admin/owner/reviews/:id` (một key);
- `GET /admin/restaurants` (bộ lọc quán của owner);
- `GET /reviews/stats` và `/favorites/top?limit=5` (chỉ khi có `analytics.read`);
- `GET /itineraries/all` (biểu đồ, cần thêm `itineraries.read`).

E2E chỉ ghi vào Mongo Docker tạm (`gw-owner-e2e-mongo`), đã xoá.

**Phiên 22:** không đổi API hay database. Admin FE sẽ gọi `GET/PATCH /admin/owner/reviews` đúng contract #55 (mục 4 của log phiên 22): không gửi `ownerId`; PATCH gửi đúng một key (`{ pinnedAt: ISO|null }` hoặc `{ isFeatured: boolean }`). Endpoint là `@Roles('owner')`: super_admin/admin nhận 403, nên route FE là owner-only.

**Phiên 21 (BE #55, chưa merge):** thêm 2 endpoint, không đổi schema, không có migration.
- `GET /api/v1/admin/owner/reviews`, chỉ role owner:
  - query: `page` 1–1000; `limit` 1–100 (mặc định 10); `search` ≤ 100; `status` `all|active|hidden|pending`; `restaurantId` (MongoId, phải thuộc owner);
  - trả về `{ data, total, page, limit, totalPages }`, `restaurantId` populate `tenQuan diaChi`.
- `PATCH /api/v1/admin/owner/reviews/:id`, chỉ role owner:
  - body `{ isFeatured?: boolean, pinnedAt?: ISO string | null }`, cần ít nhất một trường;
  - key khác trả 400; quán không thuộc owner trả 403; review không tồn tại trả 404;
  - trả về review đã cập nhật.
- Dữ liệu dùng: `Review.restaurantId` → `Restaurant.ownerId` → User.

Admin FE phiên 21 dùng thêm `GET /admin/restaurants` (`limit=1`, `status=all`) để đếm quán trên Dashboard và AI Insights, và `GET /admin/reviews?limit=5` cho review gần đây.

**Phiên 20 (Admin FE):** không đổi API hay database. Admin FE chuyển sang dùng `GET /admin/restaurants`, `/admin/menu-items`, `/admin/reviews`, `GET /admin/permissions`, `PATCH /users/:id/permissions` của BE #54 (chưa merge). Trên BE `main` hiện tại các endpoint này **chưa có**, nên Admin FE mới chỉ chạy được sau khi BE #54 được deploy.

**Phiên 19, phần 2 (BE #54, chưa merge):**
- **Database:** `users.permissions: string[]` (mặc định `[]`, chỉ có hiệu lực khi `role === 'admin'`). Không migration, không ghi dữ liệu thật; document cũ không có trường này được hiểu là `[]`.
- **API mới:**
  - `PATCH /api/v1/users/:id/permissions` (super_admin; body `{ permissions: string[] }`, thay toàn bộ danh sách; chỉ áp cho admin, nếu không thì 400);
  - `GET /api/v1/admin/permissions` (danh mục);
  - `GET /api/v1/admin/restaurants` (`page`, `limit`, `search`, `status=all|open|closed|pending`; trả `{ data, meta, total, page, limit, totalPages }` như danh sách public);
  - `GET /api/v1/admin/menu-items` (query như `GET /dishes`);
  - `GET /api/v1/admin/reviews` (query như `/reviews/all`).
- **API đổi hành vi (chỉ với người gọi có đặc quyền):**
  - admin cần permission cho mọi endpoint quản trị;
  - `GET /restaurants?status=…` và `GET /restaurants/:id` (quán chưa duyệt) cần `restaurants.read`;
  - `GET /users/:id` của người khác cần `users.read`;
  - `PATCH`/`DELETE /users/:id` theo quy tắc mục 9;
  - admin thiếu `restaurants.approve` tạo quán ở trạng thái `pending`.
- **Trường mới thêm vào response:** `permissions` trong `/auth/profile`, `/users*`, login và internal auth-status.
- **Danh mục 22 permission:** `restaurants.read|create|update|delete|approve`, `menu.read|create|update|delete`, `reviews.read|moderate`, `users.read|manage`, `data_quality.preview|approve|reject`, `contacts.read|manage`, `itineraries.read|manage`, `analytics.read`, `system.maintenance`.

**Phiên 19:** không đổi API, schema hay dữ liệu. Không chạy backend, không kết nối DB. Chỉ đọc code BE `main` `7895336` để đối chiếu contract (`mapRestaurantToDTO`, `publicVisibilityFilter`, `favorites.service.ts`).

**Phiên 18:** không đổi API, schema hay dữ liệu. Chưa kết nối Atlas. Công cụ chỉ được phép ghi `restaurants.avatarUrl` và `restaurants.rawPreserved.avatarUrl` (giữ URL cũ). URL mới sẽ là `https://res.cloudinary.com/<cloud>/image/upload/.../gastrowise/restaurants/avatars/<_id>`; contract vẫn là một chuỗi URL.

**Phiên 17:** không đổi API, schema hay dữ liệu. Chỉ đọc `gastro_core_test` local. Kế hoạch đề xuất (chưa duyệt) thêm các trường provenance tuỳ chọn: `sourceFetchedAt`, `sourceLicense`, `sourceAttribution`, `verificationLevel`, `verifiedAt`, `verifiedBy`, `verificationEvidenceUrl` (câu hỏi 46). BE #53 đã merge nên contract ảnh rỗng `''` giờ đã ở `main`.

**Phiên 16:** không đổi API hay database. Hiện trạng đã ghi lại (trên `main`): ảnh quán `restaurants.avatarUrl` và ảnh món `menu_items.image` đều là một chuỗi URL, DTO chỉ có `@IsString()`; upload file chỉ có `POST /api/v1/auth/avatar` (5 MB, kiểm tra magic bytes, lưu đĩa local) và `POST /api/v1/restaurants/search-by-image` (8 MB, không lưu).


**Phiên 15 (BE #53, chưa merge):**

| Trường | Trước | Sau |
|---|---|---|
| Restaurant `avatarUrl`, `coverImage`, khi có ảnh | URL thật | không đổi |
| Restaurant `avatarUrl`, `coverImage`, khi không có ảnh | `https://picsum.photos/seed/<id>/1200/500` | `''` |
| `menu_items.image` khi owner/admin tạo món không có ảnh | URL Unsplash (ghi vào DB) | `''` (giống pipeline ingestion món và `mapDishToDTO`) |

Kiểu dữ liệu vẫn `string`. Database: không đổi schema, không migration, không ghi dữ liệu. Admin #6 gửi `image: ''` thay vì URL Unsplash.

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

**Phiên 9:** không đổi API hay database. Mobile chỉ thay đổi hành vi phía client: warm-up gọi `GET /health` ở 2 host, và GET được retry 1 lần khi không có response.

## 9. Nghiệp vụ và quyết định
**Phiên 46 (người dùng, 2026-12-13):**
- **Q175:** chỉ merge FE PR #19 sau khi Q163 hoàn thành và `GET /api/v1/nutrition/dishes` trên Render Core trả HTTP 200. Không merge chỉ vì CI xanh.
- **Q176:** tạm hoãn danh sách nguyên liệu đầy đủ. Sau khi N4 ổn định trên Production, tạo task riêng AI + BE để trả đủ nguyên liệu thay vì chỉ id. Không mở rộng phạm vi N4.

**Phiên 45 (người dùng, 2026-12-13):**
- **Q170:** hiện nguyên liệu với nhãn bắt buộc "Nguyên liệu được nhắc tới (không đầy đủ)"; không tự suy diễn/bổ sung; danh sách đầy đủ là task AI + BE riêng (Q176).
- **Q171:** giữ nguyên card dinh dưỡng của `search-by-image` (nghiệp vụ A).
- **Q172:** section mới dưới phần nhận diện ảnh, không dùng tab.
- **Q173:** timeout 35 s chỉ cho client Nutrition.
- **Q174:** dịch blocker sang tiếng Việt, kèm nguyên văn tiếng Anh trong mục mở rộng.
- **Áp dụng cùng các quyết định cũ:**
  - Q162: 60/30;
  - Q164: không tạo số, `null` không thành `0`;
  - Q165: FE không biết key;
  - Q169a/b: FNDDS opt-in, luôn kèm `reference_notice`.

**Phiên 38:**
- (Người dùng) **Không đánh đồng nguồn có license với độ tương đồng dinh dưỡng.** `UNMAPPED` và `PROXY` không đủ điều kiện cho `recipe_derived`. `CLOSE` chấp nhận được nhưng phải có `match_note`. Chỉ nguyên liệu đạt điều kiện mới được tính cho recipe-derived catalog.
- (Người dùng) Định hướng N2:
  - Nutrition Engine dựa trên dataset N1, tra cứu theo nguyên liệu và công thức đã xác minh;
  - tính kcal, protein, carb, fat;
  - trả trạng thái `no_data` / `reference_proxy` cho món thiếu dữ liệu;
  - không tạo số/gram, không đổi `/predict-food`;
  - chưa tích hợp API hay BE/FE khi chưa duyệt.

**Phiên 37:**
- (Người dùng) Giao N1 thay vì hardening A; giữ giới hạn: chưa API, không đổi `/predict-food`, không dịch vụ trả phí, không tải dữ liệu lớn khi chưa xác minh license, không đưa dữ liệu giả vào catalog, không chuyển sang N2 khi N1 chưa review.
- (Claude, chờ duyệt qua PR #9) Mọi số trên 100 g phần ăn được, 4 chỉ số (FDC nutrient 1008/1003/1005/1004); thiếu là `null`. Chỉ nguồn `verified` mới được `usable_for_values`. `match_quality` exact/close/proxy/unmapped, proxy bắt buộc có ghi chú. `model_class` = tên lớp `data.yaml`. Món chỉ thành `recipe_derived` khi công thức nhóm đã cân + mọi nguyên liệu có nguồn; tham chiếu FNDDS chỉ là `reference_proxy`. Không có định lượng do Claude đặt.

**Phiên 35 (người dùng chốt phạm vi AI Nutrition):** hỗ trợ 1 món/ảnh, nhiều món/ảnh, nhiều ảnh; phân tích riêng từng món; dinh dưỡng từng món + tổng; người dùng chỉnh khẩu phần và tính lại; ưu tiên mã nguồn mở và miễn phí; không API AI trả phí; tách nhận diện, ước lượng khẩu phần, tra cứu dinh dưỡng; **không tạo số kcal hoặc khối lượng giả**; giai đoạn này chỉ audit, chờ duyệt kế hoạch trước khi code.
- (Phiên 35, Claude đề xuất, chưa duyệt) Chưa có `ai_estimated` cho khối lượng tới khi benchmark segmentation chứng minh; khẩu phần mặc định phải là số cân thật có nguồn; thiếu dữ liệu là `null`; tổng không tự gộp trùng giữa các ảnh.

**Phiên 32:** chưa có quyết định mới từ người dùng. Ràng buộc người dùng nêu: ưu tiên miễn phí/mã nguồn mở/tự triển khai; không phụ thuộc API AI trả phí; giữ kiến trúc microservices; không thay công nghệ theo xu hướng; kiểm license kỹ ("miễn phí tải" không có nghĩa là "được dùng thương mại"); không bao giờ hiển thị dinh dưỡng bịa (trả `null`/"chưa xác định").

- (Phiên 31, người dùng) Bulk approval: checkbox header chỉ chọn trang hiện tại, không chọn cả hàng chờ; lỗi từng quán không dừng cả đợt; chỉ thêm bulk API khi thật cần; không đổi luồng duyệt một quán.
- (Phiên 31, Claude) Không thêm bulk API vì endpoint hiện có đã kiểm quyền, trạng thái và ghi audit theo từng quán; gọi **tuần tự** (không song song) để giữ thứ tự audit và dưới giới hạn nginx. Không có bulk reject (ngoài phạm vi). Ghi chú duyệt hàng loạt không có (gửi `{ decision: 'approve' }`).

- (Phiên 30, người dùng, điều kiện công khai) Một quán chỉ được công khai khi: có nguồn xác định, được duyệt theo chính sách, có định danh hợp lệ, không phải demo, không quarantine hoặc hidden, không tự điền giá, giờ, số điện thoại hay điểm. Không tự động duyệt chỉ vì bản ghi tồn tại.
- (Phiên 30, người dùng) Ẩn demo khỏi luồng công khai **không được** thực hiện bằng cách đổi tên hay bỏ nhãn; không tạo dữ liệu thay thế; không xoá dữ liệu MongoDB/Atlas.
- (Phiên 30, Claude đề xuất, chưa chốt) Review Foody (760) không import thành review native, chỉ giữ điểm tổng hợp có ghi nguồn; dữ liệu demo giữ trong DB, chỉ Admin thấy.

- (Phiên 29, người dùng) Giữ #58, đóng #61 không merge, xoá nhánh và worktree của #61 (Q102). Merge #58 rồi #59/#56/#57 và FE #18 (người dùng tự merge). Cập nhật PR bằng merge `main` vào nhánh, không rebase/force push, không mở PR thay thế.
- (Phiên 29, người dùng) #59 chỉ sửa login; register/forgot/reset cần task riêng (issue #60).
- (Phiên 29, Claude) Seed demo giữ **chỉ local** (không thêm chế độ staging), vì chặt hơn yêu cầu.

- (Phiên 25, người dùng) Tài khoản demo theo bảng 8 vai; mật khẩu chỉ từ `GASTROWISE_DEMO_PASSWORD`; chỉ DB local; không deploy, không merge; đổi schema/auth/bootstrap phải báo trước.
- (Phiên 25, Claude) Owner demo lưu `role: 'owner'` (schema không nhận `restaurant_owner`). Super_admin tạo bằng seed ghi thẳng DB local (không có bootstrap nào khác, không đổi code auth). Thêm 3 tài khoản `reviewer_1..3` (vai `user`) làm tác giả review cho dữ liệu owner. `admin_full` = toàn bộ 22 quyền. Review seed không gán nhãn sentiment.
- (Phiên 24, phần 2, người dùng) Merge BE #54 + #55; cho phép gộp commit, push và mở PR Admin FE (trả lời Q82). PR mở dạng Ready vì BE đã merge (Q86 coi như đã giải quyết). Không merge PR, không force push, không đổi repo khác.
- (Phiên 24, người dùng) Giao lại cùng task, nhắc lại Q70–Q73 đúng như phiên 22. Chỉ đề xuất squash/push/PR khi mọi kiểm thử quan trọng đạt; **chờ người dùng xác nhận trước khi push hoặc tạo PR**.
- (Phiên 24, Claude) `/settings` giữ nguyên ngoài sidebar (như `main`), mở được qua URL cho mọi vai Portal. Q84 hỏi có muốn thêm vào sidebar không.
- (Phiên 23, người dùng) Giao lại task Owner Reviews + Real Analytics + E2E, giữ nguyên Q70–Q73. Không push/PR trước khi kiểm thử xong và người dùng xác nhận.
- (Phiên 23, Claude tạm chọn, chờ người dùng xem; Q74–Q78 chưa trả lời):
  - Q74: dò chữ ký `24, 21, 18…`, hiện "Chưa có lượt lưu quán nào";
  - Q75: biểu đồ chỉ đếm lộ trình theo `created_at`, cần thêm `itineraries.read`, không có series đặt bàn;
  - Q77: FE không sắp xếp lại, chỉ hiện badge "Đã ghim";
  - Q78: review ẩn chỉ đọc hoàn toàn.
  - Ngoài ra: số liệu thiếu, lỗi hay thiếu quyền hiện "—" kèm lý do. Review không có nhãn sentiment hiện "Chưa phân tích". Quán không có ảnh hiện biểu tượng "chưa có ảnh", không dùng ảnh placeholder.
- (Phiên 22, người dùng, 2026-12-11) **Q70:** chấp nhận contract #55: owner xem review quán mình, pin/unpin, feature/unfeature; không ẩn/xoá; BE tự xác định phạm vi; không `ownerId` từ client; không review giả.
- (Phiên 22, người dùng) **Q71:** `analytics.read` mở thống kê và biểu đồ phân tích, kể cả thống kê review tổng hợp, không cần `reviews.read`. Danh sách review chi tiết vẫn cần `reviews.read`. Không mở rộng thêm.
- (Phiên 22, người dùng) **Q72:** owner xem review bị ẩn của quán mình, chỉ đọc; không bỏ ẩn, xoá hay đổi trạng thái kiểm duyệt; phân biệt rõ trên giao diện; BE bảo đảm phạm vi, FE không tự lọc thay BE.
- (Phiên 22, người dùng) **Q73:** bỏ dữ liệu giả Dashboard + AI Insights + CSV. Chỉ hiện dữ liệu thật; thiếu hay lỗi thì hiện trạng thái, không thay bằng 0; không tạo dữ liệu mẫu.
- (Phiên 22, quyết định của Claude, cần người dùng xem):
  - Trang owner là `/owner-reviews`, owner-only (super_admin cũng bị chặn) vì endpoint là `@Roles('owner')`.
  - Review `hidden` không có nút pin/feature nào trên giao diện (Q76, Q78).

- (Phiên 21, người dùng) **Hướng A** cho review của owner:
  - PR BE riêng (#55), không sửa #54;
  - owner xem review quán mình sở hữu, chỉ cập nhật `pinnedAt`/`isFeatured`;
  - không ẩn, xoá hay kiểm duyệt; không xem/sửa quán khác; không review giả;
  - ownership xác minh từ tài khoản đăng nhập, không nhận `ownerId` từ client;
  - Admin FE chỉ tích hợp khi contract BE hoàn tất.
- (Phiên 21, người dùng) Không mở rộng quyền ngầm. Admin chỉ có `menu.*`: danh sách quán suy ra từ món, không tự cấp `restaurants.read` (Q67 → giữ nguyên). Được commit WIP ở local (Q69 → có).
- (Phiên 21, quyết định của Claude, cần người dùng xem):
  - widget Dashboard và AI Insights gate theo quyền của dữ liệu, kể cả khi endpoint BE công khai: thống kê review cần `reviews.read`; top yêu thích, biểu đồ hoạt động, AI Insights cần `analytics.read` (Q71);
  - owner API cho xem cả review `hidden` của quán mình (chỉ đọc) (Q72);
  - admin và super_admin nhận 403 ở owner API (họ dùng API review hiện có);
  - `pinnedAt` nhận mọi ngày ISO hợp lệ, giống DTO của admin.

- (Phiên 20, người dùng) Bắt đầu Admin FE RBAC dựa trên contract BE #54, không chờ merge (Q63). Không giả lập permission/API response để test pass. Nếu contract BE mơ hồ thì dừng và báo, không sửa BE.
- (Phiên 20, quyết định thiết kế của Claude, cần người dùng xem) Luật route: `/restaurants` cần `restaurants.read`, `/menu` cần `menu.read` (owner vào được cả hai); `/reviews`, `/data-quality`, `/itineraries`, `/bookings`, `/contacts`, `/users` theo quyền đọc tương ứng, owner không vào; `/`, `/ai-insights`, `/settings` mở cho mọi role Portal. Sidebar dùng chính luật này. Không ai tự quản lý tài khoản của mình trên trang Users. Dialog phân quyền chỉ cảnh báo khi thiếu quyền đọc, không tự thêm quyền.
- (Phiên 19, phần 2, người dùng quyết định) RBAC: giữ 4 role; super_admin có mọi quyền và là role duy nhất quản lý role admin và permission; admin chỉ có quyền được cấp, **mặc định không có**; owner chỉ dữ liệu của mình; user không vào Admin API.
- (Phiên 19, phần 2) Admin có `users.manage` chỉ tác động tài khoản user/owner và chỉ gán role user/owner. Không ai tự đổi role/status (403 khi giá trị đổi). Không ai tự xoá tài khoản. Đổi role thì xoá permission.
- (Phiên 19, phần 2) Không cấp quyền mặc định khi deploy. Không có script cấp hàng loạt; nếu cần thì làm script dry-run riêng và **không tự chạy**.
- (Phiên 19, phần 2) API public của Web/Mobile giữ nguyên; dữ liệu quản trị đi qua `/admin/*`. Nhánh đặc quyền trong API public đòi `restaurants.read`, không dựa vào role.
- (Phiên 19, phần 2, đề xuất của Claude đã nằm trong PR, chờ người dùng xác nhận khi review) `restaurants.approve` quản lý `status`/`isVerified`/`isFeatured`, và admin thiếu quyền này tạo quán ở trạng thái `pending`. Approve/reject ở data-quality dùng `data_quality.approve`/`data_quality.reject` theo `decision`. Người tạo lộ trình luôn thao tác được lộ trình của mình. Owner không vào được `/admin/reviews`.
- (Phiên 19, người dùng quyết định khi review PR #17) `status` null, thiếu hoặc không hợp lệ **không** được hiểu là quán đang hoạt động. Card chỉ hiện badge khi dữ liệu có `open`/`closed`/`pending`; không suy ra `open` ở client.
- (Phiên 19) Badge trạng thái hiển thị trạng thái hoạt động (`status`), ghi "Đang hoạt động", không ghi "Đang mở cửa", vì giờ mở cửa do mapper tự điền khi thiếu.
- (Phiên 19) Card chỉ chọn tag để hiển thị (tối đa 3 + `+N`): tag trùng bộ lọc đang chọn lên đầu, tag chung chung xếp cuối; dữ liệu tags gốc không đổi. Không tự thêm tag "Nhà hàng" khi quán không có tag.
- (Phiên 19) Giá chỉ đổi cách hiển thị; chuỗi không đọc chắc (`Liên hệ`, `1,5 triệu`, khoảng ngược) giữ nguyên văn.
- (Phiên 18, người dùng quyết định 2026-12-09) Chuẩn hoá ảnh đại diện: chỉ 21 quán (17 logo mặc định + 4 lệch/nghi lệch); giữ ảnh thật của mọi quán khác. Lưu trên Cloudinary gói Free (biến `CLOUDINARY_*`). Nguồn ảnh chỉ Pexels, Unsplash, CC0/PDM; không dùng Wikimedia CC BY/BY-SA (app không có chỗ ghi công). Atlas: `ATLAS_READONLY_URI` cho survey/dry-run/verify, `ATLAS_WRITE_URI` (chỉ `readWrite` trên `gastrowise.restaurants`) cho apply/rollback sau khi người dùng duyệt manifest. Không đọc `.env` để lấy credential.
- (Phiên 18) Quyết định trên **thay thế, chỉ trong phạm vi ảnh đại diện của 21 quán này**, hai quy tắc cũ bên dưới: "không tự tìm ảnh trên Internet" (phiên 16) và "không dùng ảnh stock làm dữ liệu thật" (phiên 15). Ảnh thay thế là ảnh minh hoạ món, không phải ảnh của chính quán; nguồn và giấy phép chỉ ghi trong manifest (người dùng giới hạn không thêm trường mới).
- (Phiên 18) Quán có tên không đủ căn cứ để xác định món (Thiên Trù, MEO Food & Drinks, Ăn Vặt Mai, Lilliput, KOKO): giữ ảnh cũ, đánh dấu kiểm tra thủ công.
- (Phiên 17) Dataset mới: mặc định đóng (`closed`, `requiresManualReview: true`, `UNVERIFIED_OPERATING_STATUS`). Không bước tự động nào được đặt `open`; chỉ Admin duyệt mới public. Ngưỡng T2 hay T3 do người dùng chọn (câu hỏi 43).
- (Phiên 17) Không dùng ShopeeFood (reCAPTCHA), không dùng Google Places để tạo dataset, không thu thập hàng loạt từ Foody khi chưa rà điều khoản, không dùng `crawl_shopeefood.py`.
- (Phiên 17) Giữ địa chỉ đúng như nguồn ghi (địa giới cũ/mới sau sáp nhập 2025); lọc khu vực bằng toạ độ.
- (Phiên 16) Task audit chỉ đọc: không suy đoán nhà cung cấp lưu trữ, không tự chọn dịch vụ trả phí; nơi lưu ảnh do người dùng quyết định.
- (Phiên 16) Không tự tìm ảnh trên Internet để gắn cho quán hay món. Import ảnh chỉ từ manifest do nhóm cung cấp, có dry-run.
- (Phiên 16) Roadmap ảnh: mỗi giai đoạn tối đa một repo code; giữ contract một chuỗi URL, rỗng `''` khi không có ảnh.
- (Phiên 15) Không tự sinh ảnh, không dùng placeholder hay ảnh stock làm dữ liệu thật. Không có ảnh thì API trả `''` (contract `string`); client tự hiện fallback giao diện.
- (Phiên 15) Không làm `images[]` và không backfill 178 quán cho tới khi có yêu cầu sản phẩm về gallery ảnh.
- (Phiên 15) Atlas chỉ được kiểm tra bằng DB user riêng chỉ có quyền `read`. Không có thì dừng, không dùng credential khác, không tìm cách nâng quyền.
- (Phiên 15) Dữ liệu demo (`isDemo: true`) tách khỏi dữ liệu thật; ảnh Unsplash trong seed demo được giữ nguyên.
- Lỗi AI hoặc upstream thì trả 4xx/5xx đúng nghĩa. Fallback chỉ dùng khi nó là dữ liệu thật (danh sách quán gần, quán đánh giá cao, tìm theo từ khóa), và phải có cờ `degraded`.
- Không bịa điểm AI, không bịa thời tiết. Thời tiết chỉ là tín hiệu phụ cho gợi ý cá nhân hóa: lỗi thì bỏ qua.
- Không đổi thuật toán hay trọng số recommendation (không có bằng chứng cho thấy chúng gây lỗi).
- Sửa CI AI bằng PR riêng, không sửa trong #6 (người dùng đã quyết định ở phiên 4).
- Các quyết định M13.3 vẫn giữ: quán owner tạo vào `pending`; quán `closed` vẫn xem được theo ID; giới hạn body 3 MB. **Ba thay đổi hành vi này vẫn chờ người dùng xác nhận** (mục 18).
- (Phiên 9) Không đổi URL, kiến trúc routing hay auth khi chưa có bằng chứng lỗi. Chỉ retry request đọc (GET/HEAD) đúng 1 lần, và chỉ khi không có response. Request ghi (generate, chat, upload, review, favorite…) không bao giờ tự retry. Không đổi runtimeVersion khi chưa đánh giá tương thích.
- (Phiên 9) Biến môi trường của bản Preview phải nằm trong EAS environment `preview`, không dựa vào `.env` của máy publish.
- Quy tắc hiển thị công khai: `status ∈ {open, null}` AND `requiresManualReview ≠ true` AND `reviewStatus ≠ 'rejected'` (BE `restaurant-visibility.ts`).

## 10. Kết quả kiểm thử
**Phiên 46 (FE `feat/ai-nutrition-n4-ui` `28052e0`, local Node v26.14.0, npm 11.21.3):**
- `npm test` **173/173** (45 suite), chạy ở cả 46a và 46b;
- 46a: `npm run type-check` exit 0; `npm run lint` **0 error** / 447 warning (16 ở file mới); `npm run build` env như CI OK (`/ai-nutri` 22.9 kB, first load 245 kB).
- CI #19: 4 check pass (không chạy lại).
- **Không chạy:** E2E, Vercel Preview, production. Render chỉ GET: nutrition 503 (≈ 0.2 s khi ấm), `/health` 200.

**Phiên 45 (FE `feat/ai-nutrition-n4-ui` `28052e0`, local Node 26.14.0; chi tiết `HANDOFF_SESSION_45.md` mục 7):**
- **Local:**
  - `npm test` **173/173** (`main` 68; 105 mới);
  - `type-check` 0 lỗi;
  - `lint` 0 error / 447 warning (`main` 431; 16 warning mới đều là `no-unused-vars` trên tham số kiểu hàm, `main` có sẵn 55 warning cùng loại);
  - `build` OK: `/ai-nutri` 22.9 kB, first load 245 kB (`main`: 7.74 kB, 216 kB).
- **CI (Node 20.20.2):** run 49077407037 (push) và 49077576673 (PR) success; Vercel success.
- **E2E local 88/88 × 2, 0 lỗi console:**
  - danh sách, chi tiết, FNDDS, khẩu phần, nguyên liệu, mobile;
  - 404, key sai, 401 giả lập (không chuyển `/login`), response bị sửa;
  - **503 thật**, timeout 35 s, **429 thật trên Core local**;
  - **luồng ảnh A với YOLO thật**.
- **Chưa kiểm:** production (Render 503), Vercel Preview, dark mode, Safari/Firefox, trình đọc màn hình, món `recipe_derived` thật.

**Phiên 38 (AI, cùng env phiên 37):**
- `tests`: **102 OK** (93 − 1 test cũ sai + 10 `ReadinessRulesTest`), gồm golden `/predict-food` với `best.pt` thật.
- `evaluation/tests`: **36 OK**. 3 file test gốc: **24 OK**. `py_compile` OK.
- **CI PR #9** (head `918c7af`): run 48999474139 và 48999478144 pass (2 job). **CI `main` sau merge:** run 48999914980 success (`3848d77`).
- `fdc_extract --check` không chạy lại (không có dump; dữ liệu không đổi). Ruff không có local; ruff fatal trên CI đạt.

**Phiên 37 (AI, local `.venv` Python 3.9.6; env `MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k YOLO_AUTOINSTALL=False`):**
- `unittest discover -s tests`: **93 OK** (main 67; +25 dataset, +1 isolation), gồm golden `/predict-food` với `best.pt` thật.
- `unittest discover -s evaluation/tests`: **36 OK** (main 29; +7 `fdc_extract`).
- 3 file test gốc: 24 OK. `py_compile` file mới OK.
- `python -m evaluation.nutrition.fdc_extract --check` trên bản dump FDC thật: `OK: dataset matches the FDC dumps`.
- CI PR #9 run 48994020066 **success** (2 job). Ruff advisory 447 (main 395), tăng do UP006/UP045 (`List`/`Optional`, giữ tương thích 3.9); ruff fatal đạt.
- Bug bắt được trước push: `sync()` alias dict nguồn → sửa `deepcopy`. Một commit local từng được tạo khi 1 test đỏ (lệnh nối bằng `;`), đã sửa test và amend **trước khi push**.
- Chưa kiểm: không E2E (không có API); chưa đối chiếu với bảng Việt Nam.

**Phiên 36 (AI, local `.venv` Python 3.9.6, torch 2.8.0, ultralytics 8.4.216):**
- `unittest discover -s tests`: **67 OK** (main 28; thêm 14 regression `/predict-food` + 25 `app/nutrition`).
- `unittest discover -s evaluation/tests`: **29 OK** (main 10).
- `test_internal_auth.py test_m7_recommender_quality.py test_routing_contract.py`: 24 OK.
- `py_compile` mọi file `.py`: OK. Ruff không chạy local (không cài thêm).
- **Kiểm thử ngược:**
  - A: đổi ngưỡng, 450 kcal, `conf`, CLAHE hoặc 500→400 đều làm test fail;
  - cách ly import: thêm import cấm ở cả hai chiều đều làm test fail.
- Thứ tự chạy bất lợi (golden trước, test package sau): OK.
- CI: **xanh** (run 48991273221, Python 3.12, torch 2.15.0, ultralytics 8.4.225: `tests` 67 OK gồm golden thật, `evaluation/tests` 29 OK, 24 OK, ruff fatal OK, startup smoke OK; PR `CLEAN`).

**Phiên 35:** không đổi code nên không chạy test/tsc/lint/build. Đo `best.pt` bằng script scratchpad (`.venv` clone AI, ultralytics 8.4.216, torch 2.8.0, Mac CPU, 20 ảnh test):

| Luồng | Load + ảnh đầu | p50 | p95 | 5 ảnh | RAM đỉnh |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.6 s | 105 ms | 114 ms | 582 ms | 1514 MB |
| 2 | 1.4 s | 101 ms | 102 ms | 524 ms | 1607 MB |
| 4 | 1.4 s | 101 ms | 103 ms | 535 ms | 1609 MB |

Chưa kiểm: Modal (CPU x86), ONNX Runtime, F1 trên production sau deploy. BE `main` `2b5757f`: Backend CI success (run của GitHub, không chạy lại local).

**Phiên 34 (BE F1, `b53f057`):**

| Lệnh | Kết quả |
| --- | --- |
| E2E `.temp/avatar-gridfs-wip/s34/run-e2e.sh` (mongo:7.0 :27119, core dist :3961) | **68/68**: PNG + JPEG, 5 header, >5 MB 413, MIME/nội dung giả 400, id 400/404, upload lỗi giữ avatar cũ, URL `/uploads` cũ, restart core, DB tắt 503 / bật lại 200, ≤ 2 file/owner, 0 chunk mồ côi, không ghi đĩa |
| `npx jest apps/core-service/src/auth/avatar.controller.spec.ts` | 21/21 |
| `npm run test:microservices` | **701/701**, 65 suite |
| `npx tsc -p tsconfig.build.json --noEmit` / `apps/core-service/tsconfig.app.json` | 0 lỗi |
| `npx tsc -p tsconfig.json` (gồm spec) | 10 lỗi, đều ở spec F1 không đụng (có sẵn) |
| ESLint 8 file F1 | 3 vấn đề có sẵn ở handler Google OAuth (`main` giống hệt); file mới 0 |
| `npm run build:all` | OK |
| CI PR #62 | **xanh** (Build, Typecheck, Lint & Test + Python Syntax Check, cả run push và pull_request), MERGEABLE/CLEAN |

**Phiên 33, phần 2 (BE F1, trong `wt-be-avatar-storage`, code chưa commit):**

| Lệnh | Kết quả |
| --- | --- |
| `npx jest apps/core-service/src/auth/avatar.controller.spec.ts` | **21/21** (HTTP thật qua supertest + multer thật; GridFS là bucket giả trong bộ nhớ): upload PNG hợp lệ, contract `{picture}`, đọc lại đúng byte + header, đọc từ app instance mới, > 5 MB → 413, HTML giả PNG / PNG khai JPEG / SVG / `.php` → 400, thiếu file → 400, không token → 403 (guard giả), 4 id sai → 400, id không có → 404, DB lỗi → 503, stream lỗi → 503, upload lỗi → avatar cũ vẫn đọc được, dọn file giữ đúng 2, không xoá khi đọc profile lỗi, không đụng file user khác/URL cũ |
| `npx jest apps/core-service/src/auth` | 96/96 (10 suite) |
| `npm run test:microservices` | **701/701**, 65 suite (mốc `main` 681; +21 mới, −1 test upload cũ đã chuyển) |
| `npx tsc -p tsconfig.build.json --noEmit` | OK |
| `npx eslint` 4 file `avatar*` + `auth.module.ts` | 0 lỗi, 0 cảnh báo |
| ESLint file cũ đã sửa (so với `main`) | `auth.controller.ts` 4E/3W → 2E/1W; `auth.controller.spec.ts` 6E → 0; `auth-phase231-hardening.spec.ts` 4E → 0 (còn lại là lỗi cũ) |
| `npm run build:all` | OK |
| E2E MongoDB thật (`run-e2e.sh`, container riêng `gw-avatar-gridfs-e2e-mongo` cổng 27119, core từ `dist` cổng 3961) | **CHƯA CHẠY ĐƯỢC**: core thoát lúc khởi động `TypeError: OAuth2Strategy requires a clientID option` (env test thiếu `GOOGLE_CLIENT_ID`). Không có bước kiểm thử nào chạy. Đã xác nhận: không còn container/tiến trình, đã xoá `core.env` tạm |
| Chưa kiểm | Restart core thật, DB tắt/bật, chunk mồ côi, CI GitHub, UI User FE thật (chỉ đối chiếu code `profile.api.ts`/`profile/page.tsx`) |

**Phiên 32 (không đổi code, nên không chạy npm test/tsc/lint/build/pytest):**

| Lệnh | Đối tượng | Kết quả |
|---|---|---|
| ultralytics `val` split test (CPU, `.venv` 8.4.216) | AI `best.pt` @ `9932854` | P 0.739, R 0.683, mAP50 0.764, mAP50-95 0.437 |
| `predict` 30 ảnh test | như trên | khoảng 107 ms/ảnh (Mac, không phải Modal) |
| ảnh ghép 4 món (1 mẫu) | như trên | 3/4 món đúng, bỏ sót Bột chiên |
| `curl` GET Render Core | production | review probe 200 (trước #56), 134 quán, `degraded` |
| quét license lockfile `main` | BE/FE/Admin/Mobile | xem log mục 3 |

| (Phiên 31, Admin FE) Lệnh | Commit | Kết quả |
|---|---|---|
| `npm test` | `003aee2` (`main` trước) | 169/169 |
| `npm test` | `7806baf` | **201/201** (+32) |
| `npx tsc --noEmit -p tsconfig.json` | `7806baf` | 0 lỗi |
| `npx eslint` trên file mới / `npm run lint` | `7806baf` | 0 lỗi; chỉ cảnh báo cũ ở trang khác |
| `npm run build` | `7806baf` | Đạt |
| CI + Vercel | PR #8, `main` `edd6714` | success; Production `edd6714` |
| E2E UI với backend | — | **Chưa chạy** |

Phiên 30: không chạy test suite (không đổi code). Các phép đo chỉ đọc, kèm kết quả, ở log phiên 30 mục 2–5. Trên `main`: mọi check-run của 6 repo đều success lúc 05:00 UTC.


| (Phiên 29) Lệnh | Nhánh / commit | Kết quả |
|---|---|---|
| `npx jest apps/core-service/src/owner-reviews` | `d14aa27` (trước sửa) / `3dc533c` | 35/36 / **36/36** |
| `npm run test:microservices` | `3dc533c` (#61) | 638/638 |
| `npx eslint owner-reviews.spec.ts` | `d14aa27` và `3dc533c` | 169 lỗi / 8 cảnh báo, giống hệt (nợ `no-unsafe-*` có sẵn; ESLint trong CI chỉ advisory) |
| `npx jest apps/core-service/src/reviews apps/core-service/src/owner-reviews` | #56 `37b8c40` | 70/70 |
| `npm run test:microservices` | #56 `37b8c40` | 653/653 (62 suite) |
| `npx jest libs/shared/src/seeding` | #57 `54604f0` | 21/21 |
| `npm run test:microservices` | #57 `54604f0` | 656/656 |
| `npx jest apps/core-service/src/auth` | #59 `c1d2942` | 76/76 |
| `npm run test:microservices` | #59 `c1d2942` | 650/650 |
| `npx tsc -p tsconfig.build.json --noEmit` | cả 3 nhánh | 0 lỗi |
| `git merge-tree` chéo 3 nhánh | | 0 conflict |
| CI GitHub | #61, #56, #57, #59 | success, CLEAN |
| CI BE `main` | `d8d3811` | **success, 681/681** (64 suite); `62cf46b` success; `9d82550` cancelled (bị run mới thay thế) |
| CI FE `main` | `6459537` | success |

Chưa kiểm thử ở phiên 29: chạy thật trên stack `.local-demo` với `main` mới (dựa vào kết quả phiên 26 + unit/HTTP spec), `npm run build:all` (CI đã chạy), Render/production, Mobile với BE mới.


| (Phiên 25) Hạng mục | Kết quả | Ghi chú |
|---|---|---|
| `npx jest libs/shared/src/seeding` (BE `feat/local-demo-accounts`) | **21/21** (17 mới) | `wt-be-demo-accounts` |
| `npx eslint` 3 file mới | 0 problems | |
| `npx tsc --noEmit -p tsconfig.json` | 0 lỗi trong file mới | lỗi có sẵn trên `main` ở 7 file spec cũ |
| `npm ci` + build BE / Admin / FE (worktree `main`) | OK / OK / OK | |
| Seed dry-run → apply → chạy lại trên Mongo local | create 11 → **unchanged 11**, written 0 | idempotent PASS |
| `seed:demo` (catalog) | 30 quán / 120 món / 12 user / 120 review…, `verified_unchanged` | |
| Health stack demo | Core 200, Planning 200, Admin GW 200, Web GW 200, AI chưa chạy | |
| `tests/api_test.py` | **chưa có kết quả** (lần 1: 429 ở lần đăng nhập thứ 11; lần 2 bị dừng) | |
| UI Admin / User FE / Mobile / AI | **chưa kiểm thử** | |
| `npm run test:microservices` | chưa chạy | |

| Hạng mục | Kết quả | Áp dụng cho |
|---|---|---|
| (Phiên 24, phần 2) So tree BE `main` `d14aa27` với bản gộp E2E `f8400e2` | **Trùng** (`10474a6`) | `gh api …/git/commits` |
| (Phiên 24, phần 2) Đối chiếu endpoint Admin FE với route trên BE `main` | Tương thích hết | log phiên 24, mục 10.1 |
| (Phiên 24, phần 2) Admin tsc / test / lint / build trước khi commit | 0 / 169/169 / 0E/10W / OK | `wt-admin-rbac` |
| (Phiên 24, phần 2) Admin tsc / test trên commit `510ac8e` | 0 / 169/169 | như trên |
| (Phiên 24, phần 2) CI [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) | Lint, Typecheck, Test & Build success (push + pull_request); Vercel success; Vercel Preview Comments success | GitHub |
| (Phiên 24, phần 2) CI BE `main` `d14aa27` | **failure**: 637/638 (`owner-reviews.spec.ts`) | run 48742238596 |
| (Phiên 24) Admin `npx tsc --noEmit` | 0 lỗi (đầu phiên và sau build lại) | Admin, chưa commit trên `d2241ba` |
| (Phiên 24) Admin `npm test` | **169/169** | như trên |
| (Phiên 24) Admin `npm run lint` | 0 lỗi, 10 cảnh báo (có từ trước) | như trên |
| (Phiên 24) Admin `npm run build` | OK, 17 trang (build E2E rồi build lại bình thường; `.next/static` không còn `127.0.0.1:3930`) | như trên |
| (Phiên 24) E2E API pha rỗng (`run_api.py empty`) | **5/5** | stack tạm, BE `f8400e2` |
| (Phiên 24) E2E API pha đầy đủ (`run_api.py full`) | **46/46** (ownerA 23, adminNone 7, adminAnalytics 5, adminFull 3, super 2, adminReviews 2, userA 2, ownerB 1, ẩn danh 1) | như trên |
| (Phiên 24) E2E giao diện Edge headless pha rỗng (`node ui_e2e.mjs empty`) | **51/51** (lần đầu 49/50 vì kỳ vọng `/settings` sai, đã sửa script) | `.temp/owner-reviews-e2e/ui-empty/` |
| (Phiên 24) E2E giao diện Edge headless pha đầy đủ (`node ui_e2e.mjs full`) | **63/63** | `.temp/owner-reviews-e2e/ui-full/` |
| (Phiên 24) CSV | Rỗng: "Chưa có đánh giá nào", không có 85/4.8, "Chưa có lượt lưu quán nào". Đầy đủ: `Tổng số đánh giá,6`, 50%/33%, 3.2, `"1. E2E Quán A, Q1",2` | như trên |
| (Phiên 24) Chưa kiểm thử | Môi trường deploy (Vercel/Render), dữ liệu thật, thiết bị di động; BE sau khi merge thật #54/#55 trên `main` | |
| (Phiên 23) Admin `npx tsc --noEmit` | 0 lỗi | Admin, chưa commit trên `d2241ba` |
| (Phiên 23) Admin `npm test` | **169/169** (đầu phiên 124/127) | như trên |
| (Phiên 23) Admin `npm run lint` | 0 lỗi, 10 cảnh báo (trước 12) | như trên |
| (Phiên 23) Admin `npm run build` | OK, 17 trang (có `/owner-reviews`) | như trên |
| (Phiên 23) BE gộp local #54 + #55: build | OK | `wt-be-e2e-rbac-owner` `f8400e2`, không push |
| (Phiên 23) BE gộp local `npm run test:microservices` | **637/638**: `owner-reviews.spec.ts:671` mong admin (không có quyền) kiểm duyệt được; sau #54 trả 403 là đúng; cần sửa spec khi merge | như trên |
| (Phiên 23) E2E API pha rỗng (`run_api.py empty`) | **5/5**: `/reviews/stats` trả 85%/4.8 khi 0 review; `/favorites/top` trả 24/21/18 khi chưa ai lưu; owner reviews rỗng 200 | stack tạm `.temp/owner-reviews-e2e` |
| (Phiên 23) E2E API pha đầy đủ, 4 vai | **chưa chạy** | |
| (Phiên 23) E2E giao diện Edge headless, CSV | **chưa chạy** (script chưa viết) | |
| (Phiên 22, task 1) Admin `npx tsc --noEmit` | 0 lỗi | Admin, chưa commit trên `d2241ba` |
| (Phiên 22, task 1) Admin `npm test` | **127/127** (trước 43; thêm 84 test ở 4 file) | như trên |
| (Phiên 22, task 1) Admin `npm run lint` | 0 lỗi, 12 cảnh báo (bằng mốc) | như trên |
| (Phiên 22, task 1) Admin `npm run build` | OK (16 trang) | như trên |
| (Phiên 22, task 1) Kiểm tra bằng đột biến | 3 lỗi cài thử (owner hưởng quyền đã lưu; owner vào `/reviews`; Lưu khi không đổi) làm 5 / 2 / 1 test fail; đã khôi phục code | như trên |
| (Phiên 22, lúc bàn giao) Admin `npx tsc --noEmit` | 0 lỗi | Admin, trạng thái dở dang |
| (Phiên 22, lúc bàn giao) Admin `npm test` | **124/127**: 3 test luật route fail (viết trước luật owner-only `/owner-reviews`, cần cập nhật) | như trên |
| (Phiên 22, lúc bàn giao) Admin `npm run lint` | 0 lỗi, 12 cảnh báo | như trên |
| (Phiên 22) Admin build, E2E 4 vai, Edge headless | **chưa chạy** trên trạng thái dở dang | như trên |
| (Phiên 21) BE #55 `npx tsc -p tsconfig.build.json --noEmit` | 0 lỗi (`tsconfig.json` đầy đủ: 9 lỗi, bằng mốc main, đều ở spec cũ) | BE `9679133` |
| (Phiên 21) BE #55 `npm run build:shared && npm run build:all` | OK | như trên |
| (Phiên 21) BE #55 `npm run test:microservices` | **565/565** (main 529, thêm 36) | như trên |
| (Phiên 21) BE #55 `npm run test:e2e:safety` | 9/9 | như trên |
| (Phiên 21) BE #55 E2E thật (Core build + Mongo Docker riêng :27120) | **58/58** (lần đầu 57/58 do lỗi đọc ngày trong script, đã sửa script) | như trên |
| (Phiên 21) BE #55 CI GitHub | SUCCESS (Build/Typecheck/Lint/Test, Python syntax) | như trên |
| (Phiên 21) BE #55 ESLint | file production 0 lỗi; spec 177 lỗi `no-unsafe-*` (tương đương spec #54; CI ESLint chỉ advisory) | như trên |
| (Phiên 21) Admin `npx tsc --noEmit` | 0 lỗi | Admin `d2241ba` (local) |
| (Phiên 21) Admin `npm test` | **43/43** (main 42) | như trên |
| (Phiên 21) Admin `npm run lint` | 0 error, 12 warning (mốc main chưa đo) | như trên |
| (Phiên 21) Admin `npm run build` | OK | như trên |
| (Phiên 21) Admin E2E, giao diện, test helper mới | **chưa làm** | như trên |
| (Phiên 20) Admin `npx tsc --noEmit` | 20 lỗi, tất cả ở `src/shared/lib/__tests__/auth.test.ts` (test cũ chưa cập nhật); code ứng dụng 0 lỗi | Admin, working tree `wt-admin-rbac` (chưa commit) |
| (Phiên 20) Admin `npm run lint` | 0 error, 12 warning (mốc `main` chưa đo lại) | như trên |
| (Phiên 20) Admin `npm test` | **FAIL** (không biên dịch được, cùng 20 lỗi); mốc `main` 42/42 | như trên |
| (Phiên 20) Admin build, E2E | **chưa chạy** | như trên |
| (Phiên 19, phần 2) BE `npx tsc -p tsconfig.build.json --noEmit` | pass (main cũng pass) | BE `1b3c9f4` |
| (Phiên 19, phần 2) BE `npm run test:microservices` | **602/602**, 60 suite (main 529/529, 55 suite) | BE `1b3c9f4` |
| (Phiên 19, phần 2) BE `npm run build:shared && npm run build:all`; `test:e2e:safety` + `test:e2e:smoke:safety` | pass / pass | BE `1b3c9f4` |
| (Phiên 19, phần 2) BE ESLint (`npx eslint`, CI chỉ khuyến nghị) | main 3219 vấn đề; file sửa thêm chủ yếu `no-unsafe-*`; Prettier sạch trên dòng mới | BE `1b3c9f4` |
| (Phiên 19, phần 2) Kiểm tra ngược | 3 lỗi cố ý (bỏ filter owner, kiểm tra theo role, bỏ guard) đều bị test bắt | BE |
| (Phiên 19, phần 2) CI BE #54 | Build/Typecheck/Lint/Test + Python check: pass (2 lượt) | BE PR #54 |
| (Phiên 19, phần 2) E2E thật (Core + Planning `dist`, `mongo:7.0` riêng :27119) | **93/93**: đăng nhập 6/6, super_admin 9/9, admin không quyền 8/8, cấp quyền + giới hạn 9/9, approve 3/3, leo quyền + bảo vệ super_admin 13/13, users.manage 2/2, thu hồi + Planning + hạ cấp 7/7, owner 15/15, user 8/8, API public 13/13 | BE `1b3c9f4` |
| (Phiên 19, phần 2) Admin FE baseline `main` `2ae18ed` | `npm test` 42/42, `tsc` pass, `lint` exit 0 (11 warning), `build` pass | Admin `main` |
| (Phiên 19, phần 2) Chưa kiểm thử: Admin FE với BE mới, Render, dữ liệu thật | – | – |
| (Phiên 19) FE `npm test` | **50/50 pass** (chạy lại lúc bàn giao); `main` 29/29 | FE `d15de27` |
| (Phiên 19) FE `npm run type-check` | pass (chạy lại lúc bàn giao) | FE `d15de27` |
| (Phiên 19) FE `npm run lint` | exit 0, 0 lỗi, 436 warning (main 445); file đã sửa 0 warning | FE `d15de27` |
| (Phiên 19) FE `npm run build`; `prettier --check` và `secretlint` file đã sửa | pass / pass / sạch | FE `d15de27` |
| (Phiên 19) CI GitHub FE + Vercel Preview | success: run 48128866445, 48128960712 (`45e6b3e`), 48130061072, 48130078417 (`d15de27`) | FE PR #17 |
| (Phiên 19) Kiểm tra trực quan (trang tạm, Edge headless) | lưới 4 cột cao đều; card 358 px và 280–300 px không tràn | FE `45e6b3e` (sửa `d15de27` chỉ đổi hàm thuần + test) |
| (Phiên 19) Chưa kiểm thử: thiết bị thật, dữ liệu Core thật, dark mode, tiếng Anh, screen reader | – | – |
| (Phiên 19) BE `npx jest scripts/avatar-normalization` (khôi phục và bàn giao) | 19/19 pass | BE `75760b9` |
| (Phiên 18) `npx jest scripts/avatar-normalization` | **19/19 pass** (chạy lại lúc bàn giao) | BE `75760b9` |
| (Phiên 18) `npx tsc --noEmit --types node,jest scripts/avatar-normalization/*.ts`; `npx eslint scripts/avatar-normalization/` | sạch / sạch (`scripts/` không nằm trong lint CI) | BE `75760b9` |
| (Phiên 18) E2E cô lập `gw-avatar-e2e-mongo` (`mongo:7.0`, cổng 27118, 6 document từ dump, 4 dạng `rawPreserved`) | dry-run 3 update / 1 conflict / 1 skip; apply chỉ đổi `avatarUrl` + `rawPreserved.avatarUrl` trên 3/6; apply lại không ghi; sai `--confirm` bị từ chối; verify 3/3; rollback 3/3, **6/6 document giống hệt**; container đã xoá | BE `75760b9` |
| (Phiên 18) Chưa kiểm thử: Atlas thật, upload Cloudinary thật (chữ ký chỉ kiểm bằng ví dụ trong tài liệu Cloudinary), quyền user Atlas, hiển thị ảnh mới trên Web/Admin/Mobile | – | – |
| (Phiên 17) Không chạy test code: chỉ thêm tài liệu. Kiểm tra tài liệu: `git diff --check` sạch; script kiểm số cột bảng Markdown khớp; không có secret. Kiểm tra dữ liệu (chỉ đọc): Python đếm 178 quán; `mongosh` đếm `gastro_core_test` (211 quán); Overpass 1 truy vấn đếm (thành công), 2 lần thử sau lỗi 502 / lỗi DB của mirror | – | Docs #8 |
| (Phiên 17) CI `main` sau merge #53 / #6 | Backend CI `7895336` success; Web Admin CI `2ae18ed` success. Backup theo lịch và restore drill BE vẫn failure (`11ff293`, 2026-12-07/08) | BE, Admin `main` |
| (Phiên 16) Không chạy test: chỉ thêm tài liệu. Đã chạy kiểm tra đọc: `git grep`/`git show` trên `main` 6 repo; `gh pr list`/`gh pr checks`; quét báo cáo tìm secret (không có) | – | Docs #7 |
| (Phiên 15) Spec `restaurants.image-integrity.spec.ts` trên code `main` | **11 fail / 4 pass** (4 ca giữ ảnh thật vốn đã đúng) | BE `11ff293` |
| (Phiên 15) Spec đó sau khi sửa | **15/15** | BE #53 `5240d02` |
| (Phiên 15) Mutation BE: picsum `coverImage` / ảnh mặc định món / bỏ trim | 7 / 3 / 4 fail | BE #53 |
| (Phiên 15) `npm run test:microservices` | **529/529** (55 suite) | BE #53 |
| (Phiên 15) `tsc -p tsconfig.build.json --noEmit`, `build:shared` + `build:all` | sạch, thành công | BE #53 |
| (Phiên 15) prettier / eslint | spec sạch; service 9 hunk prettier có sẵn trên `main`, không thêm; eslint service 490 → 483 (có sẵn), spec 40 `no-unsafe-*` (như spec hiện có; CI lint advisory) | BE #53 |
| (Phiên 15) CI BE #53 | Build/Typecheck/Lint/Test + Python check success, `CLEAN` | BE #53 |
| (Phiên 15) Admin `npm test` trước khi có helper / sau khi sửa | TS2307 / **42/42** (35 cũ + 7 mới) | Admin #6 `796c3e1` |
| (Phiên 15) Mutation Admin (trả URL stock) | 5 fail | Admin #6 |
| (Phiên 15) Admin `tsc --noEmit`, eslint, `npm run build` | sạch; 1 warning giống `main`; thành công | Admin #6 |
| (Phiên 15) CI Admin #6 | Lint/Typecheck/Test/Build success, Vercel preview comment success, `CLEAN` | Admin #6 |
| (Phiên 15) Audit archive, đối chiếu chuẩn hoá, HEAD 176 asset | xem mục 5.12 | archive SHA `bcbb69d6…` |
| (Phiên 13) `npx jest apps/planning-service` | trước 57/57; sau **64/64** (7 suite) | BE #52 `6887463` |
| (Phiên 13) `npm run test:microservices` (`jest libs/ apps/`) | **514/514** (54 suite) | BE #52 |
| (Phiên 13) `tsc -p tsconfig.build.json --noEmit`, `build:shared` + `build:all` | sạch, thành công (lần đầu TS2559, đã sửa trước commit) | BE #52 |
| (Phiên 13) eslint 3 file thay đổi | file mới sạch; `main.ts` 1 error + 1 warning **có sẵn trên `b116ca4`** | BE #52 |
| (Phiên 13) mutation | bỏ `PORT` thì 4/7 fail; đảo thứ tự thì 1/7 fail | BE #52 |
| (Phiên 13) CI | Build/Typecheck/Lint/Test + Python check pass (47630166517, 47630201489) | BE #52 |
| (Phiên 13) `jest src` (ngoài CI) | 10 fail ở `src/restaurants`, `src/reviews` (cây cũ, có sẵn, không liên quan) | BE `main` |
| (Phiên 13) Render thật | **chưa kiểm thử** | BE #52 |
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

| Mobile `npm run type-check` | sạch | `33bad9b` |
| Mobile `npm test` | **46/46** (34 mới + 12 cũ; baseline `main` 12/12). Mutation retry-POST: 8 fail; mutation LAN: 1 fail (test bắt đúng) | `33bad9b` |
| Mobile `expo export` iOS + Android (env CI) | exit 0 | `33bad9b` |
| Mobile `expo config` (có `app.config.js`) so với `main` | giống hệt | `33bad9b` |
| Guard export kiểu EAS (`EXPO_NO_DOTENV=1`) | không có biến: chặn; URL Render: pass, bundle nhúng 2 URL | `33bad9b` |
| Warm-up thật với Render (05:19 UTC) | Core 200 / 27,8 s, Planning 200 / 28,1 s, song song 28,1 s | `33bad9b` |
| CI Mobile nhánh (run 47612562453) | success (type-check, test, export, expo-doctor) | `33bad9b` |
| Probe Render (audit, 04:35–04:38 UTC) | xem `docs/audit/…` mục 2.3 | deploy hiện tại |
| (Phiên 10) Mobile `npm run type-check` + `npm test` chạy lại | sạch / **46/46** | `33bad9b` |
| (Phiên 10) CI PR #6: Mobile Quality CI / E2E | success (47615043398) / **failure** do thiếu `AUTH_ENCRYPTION_KEY` (47615043339) | `33bad9b` |
| (Phiên 10) Parse YAML (ruby) + `actionlint` 1.7.12 (Docker, `--network none`) | OK / không lỗi (cả bản gốc `main`) | `446ffa1` |
| (Phiên 10) Script sinh file trích từ workflow + `docker compose config` với compose BE `main` | chỉ `core-service` có key (64 hex); không override → thiếu key (tái hiện lỗi); xoá key → compose fail-fast; 0 container tạo ra | `446ffa1` |
| (Phiên 10) CI PR #7: Mobile Quality CI (push 47616205238, PR 47616241213) | success | `446ffa1` |
| (Phiên 10) CI PR #7: E2E (47616241293) | build ✓, Core/Planning **Healthy** ✓, seed 2 quán ✓, AUTH-01..04 ✓, REST-01..02 ✓, **REST-03 ✗** (503, không có AI), PLAN-01..03 và AUTH-05 chưa chạy, teardown ✓ | `446ffa1` |
| (Phiên 10) Quét log run và artifact `docker-logs` tìm key | không có giá trị key; 14 chuỗi hex64 trong log đều là digest sha256 (13 image + 1 zip artifact); artifact 0 hex64, 0 `AUTH_ENCRYPTION` | `446ffa1` |

| (Phiên 11) `bash -n`, `shellcheck` `scripts/e2e.sh` | OK / sạch | `d616d3f` |
| (Phiên 11) Script E2E với gateway giả lập, 8 kịch bản REST-03 | 8/8 đúng kỳ vọng (2 pass, 6 fail đúng lý do) | `d616d3f` |
| (Phiên 11) CI PR #7: Mobile Quality CI (push 47624063019, PR 47624066946) | success | `d616d3f` |
| (Phiên 11) CI PR #7: E2E (47624066895) | **11/11 PASS**: AUTH-01..05, REST-01..03 (REST-03 = 503 đúng contract), PLAN-01..03 | `d616d3f` |
| (Phiên 11) Quét secret log E2E + artifact | 0 giá trị key; 13 hex64 = digest sha256; 0 JWT; 0 artifact | `d616d3f` |
| (Phiên 11) CI Mobile `main` sau merge #7 | Mobile Quality CI 47625138344 success; E2E 47625138356 success | `6d5b003` |

| (Phiên 12) Mobile `npm run type-check` | sạch | `2d9dbc8` |
| (Phiên 12) Mobile `npm test` | **56/56** (46 cũ + 10 mới). Mutation: bỏ Core khỏi `ensurePlanningReady` → 3 fail; guard về `app.config.js` → 1 fail; bỏ `if (!ready)` → 4 fail | `2d9dbc8` |
| (Phiên 12) `bash -n`, `shellcheck` `scripts/e2e.sh` | sạch | `8d60ea4` |
| (Phiên 12) `EXPO_NO_DOTENV=1 npx expo config` / `eas env:list --environment preview` | exit 0 / chạy được, "No variables found" (trước khi sửa: cả hai fail) | `ff68337` |
| (Phiên 12) `expo export` Android ở chế độ EAS: không biến / URL LAN / `EAS_BUILD=true` / https (`--clear`) / kiểu CI | exit 1 / 1 / 1 / 0 (URL có trong `.hbc`) / 0 | `ff68337` |
| (Phiên 12) CI PR #6 `8d60ea4`, `ff68337` | Quality + E2E success, 11/11 | |
| (Phiên 12) CI PR #6 `2d9dbc8`: Quality (47628856752, 47628859899), E2E (47628859883) | success / **11/11 PASS**, PLAN-01 `Gastronomic Greedy Fallback` 2 stop; 0 JWT, 0 Atlas trong log | `2d9dbc8` |

**Chưa chạy (phiên 12):** thiết bị thật iOS/Android; `eas update` (chưa có biến EAS); luồng Core ngủ → 401 trên Render (cần token thật; suy ra từ code); stack có AI thật (PLAN-01 với OR-Tools); `npm run lint` (Mobile không có script lint).

**Chưa chạy (phiên 15):** UI thật (Web/Admin/Mobile) với quán hoặc món không có ảnh, sau BE #53; truy vấn Atlas (không có thông tin kết nối); E2E Mobile và BE trên nhánh #53 (CI BE không có E2E; Mobile E2E chỉ chạy với BE `main`); `jest src` của cây cũ (ngoài CI, có sẵn 10 test fail, cùng fallback cũ).

**Chưa chạy (phiên 11):** E2E của PR #6 trên `main` mới (cần cập nhật nhánh, chờ người dùng cho phép); xác minh PLAN-01 dùng AI optimizer hay fallback (log container chỉ thu khi fail).

**Chưa chạy (phiên 10):** full stack compose ở local (BE compose đặt cố định `container_name: gastrowise-*`, trùng stack local của người dùng, không được đụng); PLAN-01..03, AUTH-05 trong CI.

**Chưa chạy (phiên 9):** UI Mobile trên thiết bị thật; luồng cần JWT trên Render; `eas update` với biến môi trường EAS; Expo Go hay development build.

**Chưa chạy:**
- E2E BE và Web với AI thật, qua nginx gateway;
- (Đã chạy ở phiên 7: test AI Python 3.12 và tái hiện F1, xem mục 5.4.) Còn thiếu: build Docker image AI thật;
- deploy Render/Modal (probe bị từ chối quyền);
- UI Mobile, Admin (UI Web đã chạy với AI giả lập ở phiên 8); Safari/iOS.

**Lỗi cũ trên main:** 4 suite legacy trong `src/` của BE; lỗi tsc trong 7 file spec BE; 11 warning lint của Admin FE; 463 warning lint của Web FE `a106c33` (giảm còn 445 sau #16, không có error). Không có lỗi mới do phiên 5–8 gây ra.

## 11. Branch, commit, PR
Phiên 51:
- Không có nhánh/commit code. **Admin PR #9 MERGED** 08:02:35 UTC → `main` `17b95ab`.
- **Docs:** commit bàn giao phiên 51 trên `docs/session-47-handoff` ([Docs PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/9)), nối sau `7c2b2af`.

Phiên 50:
- **Admin FE:** nhánh `feat/admin-login-ui-polish` (từ `main` `edd6714`), commit **`3331b7a`** `[feat]: thien polish admin login form and validation`; [Admin FE PR #9](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/9); CI 4/4 đạt (run push 49239593700, pull_request 49239650856, Vercel Preview); worktree `wt-admin-login-ui` (sạch).
- **FE:** PR #20 đã merge (01:14:43 UTC) → `main` `9f326d4`.
- **Docs:** commit bàn giao phiên 50 trên `docs/session-47-handoff` ([Docs PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/9)), nối sau `9a42a5a`.

Phiên 46:
- Không có nhánh/commit code mới.
- FE `feat/ai-nutrition-n4-ui` vẫn **`28052e0`** (local == GitHub), [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19).
- **Docs:** commit bàn giao phiên 46 trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `53f095d`.

Phiên 45:
- **FE:**
  - nhánh `feat/ai-nutrition-n4-ui` (từ `main` `6459537`);
  - commit **`28052e0`** `[feat]: thien add ai nutrition lookup section to ai-nutri`, push qua URL sạch;
  - [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19) mở 2026-12-13 06:37 UTC;
  - worktree `wt-fe-ai-nutrition-n4` (sạch).
- **Docs:** commit bàn giao phiên 45 trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `a08aff8`.

Phiên 44: không có nhánh code mới, chưa tạo `wt-fe-ai-nutrition-n4` / `feat/ai-nutrition-n4-ui`. Docs: commit bàn giao phiên 44 trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `58b9c2f`.

Phiên 43: không có nhánh code mới. BE #64 (`fix/q161-core-trust-proxy`, `8f0b74c`) merge → `main` `9b494df`; nhánh remote và worktree `wt-be-q161-trust-proxy` còn, sạch. Docs: 3 commit trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)) nối sau `5040b85`: `9aa68de`, `d8b001e`, và commit bàn giao phiên 43.

Phiên 38: AI nhánh `feat/ai-nutrition-n1-dataset` thêm commit `918c7af` (push fast-forward qua URL sạch, không force), merge qua #9 → `3848d77`. Docs: commit `[docs]: thien update nutrition n1 handoff` trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `59693b9`.

Phiên 37: AI nhánh `feat/ai-nutrition-n1-dataset` (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n1`, cha `deebfea`), 1 commit `dc4cae4`, push qua URL sạch (remote branch == `dc4cae4`), [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) vào `main`. Local `ahead 1` so với upstream `origin/main` là bình thường (upstream mặc định khi tạo worktree). Nhánh N0 `feat/ai-nutrition-n0-foundation` đã merge qua #8 (worktree `wt-ai-nutrition-n0` còn, sạch). Docs: commit bàn giao trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `5450f03`.

Phiên 36: AI nhánh `feat/ai-nutrition-n0-foundation` (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n0`, cha `9932854`), 5 commit `35e0021`, `cf5e9df`, `e6b0793`, `55512ab`, `cadbefd`, push qua URL sạch, [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) vào `main`. CI: **xanh** (run 48991273221, Python 3.12, torch 2.15.0, ultralytics 8.4.225: `tests` 67 OK gồm golden thật, `evaluation/tests` 29 OK, 24 OK, ruff fatal OK, startup smoke OK; PR `CLEAN`). Docs: commit bàn giao trên `docs/m13-3-session-handoff` nối sau `02b130b`.

Phiên 35: không có nhánh code mới. Docs: commit bàn giao trên `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `8f0503d`. BE nhánh `feat/avatar-gridfs-storage` (`b53f057`) đã merge qua #62 (merge commit `2b5757f`); nhánh remote và worktree `wt-be-avatar-storage` còn, sạch.

Phiên 34: BE nhánh `feat/avatar-gridfs-storage` commit **`b53f057`** (cha `d8d3811`), đã push (URL sạch), [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) vào `main`, CI: **xanh** (Build, Typecheck, Lint & Test + Python Syntax Check, cả run push và pull_request), MERGEABLE/CLEAN. Docs: log + handoff phiên 34 trên nhánh `docs/m13-3-session-handoff` (PR #5).

Phiên 33, phần 2: BE nhánh `feat/avatar-gridfs-storage` (worktree `/Users/thin/Developer/Gastrowise/wt-be-avatar-storage`) tại `d8d3811`, **chưa có commit mới, chưa push, chưa có PR** (`gh api .../branches/feat/avatar-gridfs-storage` → 404). Thay đổi chỉ nằm trong working tree + bản sao lưu `.temp/avatar-gridfs-wip/s33/`. Docs: nhánh `docs/m13-3-session-handoff` (PR #5).

Phiên 32: chỉ có commit tài liệu trên nhánh Docs `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), nối sau `d5d4d0d`. Không có nhánh code mới. Commit chỉ ở local: `75760b9` (`wt-be-avatar-normalization`, từ phiên 18).

Phiên 31: Admin FE nhánh `feat/bulk-restaurant-approval` (worktree `/Users/thin/Developer/Gastrowise/wt-admin-bulk-approval`), commit `7806baf`, [PR #8](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/8) **MERGED** `edd6714`. Docs: nhánh `docs/m13-3-session-handoff`, commit bàn giao phiên 31 nối sau `69e5f6b` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)). Commit chưa push: chỉ `75760b9` (BE, avatar, BLOCKED).

Phiên 30: chỉ có nhánh Docs `docs/m13-3-session-handoff` ([Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5)), commit bàn giao phiên 30 nối sau `91cd821`. Không có nhánh code mới. Commit chưa push duy nhất ở repo code: `75760b9` (`wt-be-avatar-normalization`, chưa có cho phép push, Q52).



| Repo | Branch | Commit | PR |
|---|---|---|---|
| **BE (phiên 29)** | `fix/q96-prevent-email-enumeration` (`wt-be-q96`) | `c1d2942` (merge `main`) | [#59](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/59) **MERGED** `62cf46b` |
| **BE (phiên 29)** | `fix/public-review-visibility` (`wt-be-review-visibility`) | `37b8c40` (merge `main`) | [#56](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/56) **MERGED** `9d82550` |
| **BE (phiên 29)** | `feat/local-demo-accounts` (`wt-be-demo-accounts`) | `54604f0` (merge `main`) | [#57](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/57) **MERGED** `d8d3811` |
| **BE (phiên 28)** | `fix/q87-owner-reviews-ci` (`wt-be-q87`) | `597e757` | [#58](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/58) **MERGED** `b0307fa` |
| **BE (phiên 29)** | `fix/owner-reviews-spec-permissions` (đã xoá cả remote/local/worktree) | `3dc533c` | [#61](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/61) **CLOSED** không merge |
| **FE (phiên 26)** | `fix/honest-restaurant-detail` (`wt-fe-honest-detail`) | `e30cbae` | [#18](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/18) **MERGED** `6459537` |
| **Docs (phiên 29)** | `docs/m13-3-session-handoff` (`wt-docs-m13-3`) | xem mục 12 | [Docs #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **BE (phiên 25)** | `feat/local-demo-accounts` (worktree `wt-be-demo-accounts`, từ `d14aa27`) | **chưa commit** (4 mục) | chưa có; GitHub 404 |
| **Admin/FE/Mobile/AI (phiên 25)** | detached `main` (`wt-demo-admin` `003aee2`, `wt-demo-fe` `d9d6c90`, `wt-demo-mobile` `5019d76`, `wt-demo-ai` `9932854`) | sạch | không có |
| **Admin FE (phiên 24, phần 2)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, sạch) | **`510ac8e`** (cha `2ae18ed`), đã push | [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) mở, CI xanh, chưa merge |
| **BE (phiên 24, phần 2)** | `main` | `4f0dd6a` (#54), `d14aa27` (#55) | [#54](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/54), [#55](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/55) **đã merge** |
| **Admin FE (phiên 24, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, base `2ae18ed`) | `e94d98a` → `d2241ba` (WIP, chỉ local) **+ 17 mục chưa commit** (không đổi so với phiên 23; sao lưu `.temp/rbac-wip/s24/`) | chưa push (GitHub 404), chưa PR, chờ Q82 |
| **Docs (phiên 24, bàn giao)** | `docs/m13-3-session-handoff` (worktree `wt-docs-m13-3`) | xem mục 12 | [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **Admin FE (phiên 23, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, base `2ae18ed`) | `e94d98a` → `d2241ba` (WIP, chỉ local) **+ thay đổi chưa commit** (11 mục mới, 7 file sửa; sao lưu `.temp/rbac-wip/s23/`) | chưa push (GitHub 404), chưa PR |
| **BE (phiên 23, chỉ để E2E)** | worktree `wt-be-e2e-rbac-owner`, detached | merge local `f8400e2` (`1b3c9f4` + `9679133`) | không push, không PR |
| **Docs (phiên 23, bàn giao)** | `docs/m13-3-session-handoff` (worktree `wt-docs-m13-3`) | xem mục 12 | [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **Admin FE (phiên 22, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, base `2ae18ed`) | `e94d98a` → `d2241ba` (WIP, chỉ local) **+ thay đổi chưa commit** (5 file mới, 4 file sửa; sao lưu `.temp/rbac-wip/s22/`) | chưa push (GitHub 404), chưa PR |
| **Docs (phiên 22, bàn giao)** | `docs/m13-3-session-handoff` (worktree `wt-docs-m13-3`) | xem mục 12 | [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **BE (phiên 21, Owner Reviews)** | `feat/owner-reviews-api` (worktree `wt-be-owner-reviews`, base `7895336`) | `9679133` | [BE PR #55](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/55) **mở, 0 review**, CI pass, `mergeable=CLEAN` |
| **Admin FE (phiên 21, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, base `2ae18ed`) | `e94d98a` → `d2241ba` (**WIP, chỉ local**) | chưa push (GitHub 404), chưa PR |
| **Admin FE (phiên 20, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, base `2ae18ed`) | **chưa commit** (HEAD `2ae18ed`; thay đổi nằm trong working tree; sao lưu ở `.temp/rbac-wip/`) | chưa có, nhánh chưa push (GitHub 404) |
| **BE (phiên 19, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-be-rbac`, base `7895336`) | `1b3c9f4` | [BE PR #54](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/54) **mở, 0 review**, CI pass |
| **Admin FE (phiên 19, RBAC)** | `feat/granular-admin-permissions` (worktree `wt-admin-rbac`, base `2ae18ed`) | (chưa commit) | **chưa push, chưa PR** |
| **Docs (phiên 19, bàn giao lần 2)** | `docs/m13-3-session-handoff` | xem commit bàn giao RBAC | [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **FE (phiên 19, Restaurant Card)** | `feat/restaurant-card-redesign` (worktree `wt-fe-card-redesign`, base `d61ae37`) | `45e6b3e`, `d15de27` | [FE PR #17](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/17) **đã merge** 2026-12-08 18:30 UTC (`d9d6c90`), CI `main` success |
| **Docs (phiên 19, handoff)** | `docs/m13-3-session-handoff` (worktree `wt-docs-m13-3`) | xem commit bàn giao phiên 19 | [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **BE (phiên 18, chuẩn hoá ảnh)** | `feat/restaurant-avatar-normalization` (worktree `wt-be-avatar-normalization`, base `7895336`) | `75760b9` | **Chưa push, chưa có PR** (chỉ ở local) |
| **Docs (phiên 18, handoff)** | `docs/m13-3-session-handoff` (worktree `wt-docs-m13-3`) | xem commit bàn giao phiên 18 | [Docs PR #5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| **Docs (phiên 17, kế hoạch dataset)** | `feat/restaurant-dataset-expansion-plan` (worktree `wt-docs-dataset-plan`) | `eb601fc` | [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8) **mở, chờ review**, `MERGEABLE`, không có CI |
| **Docs (phiên 16, audit upload/import ảnh)** | `audit/image-upload-import-architecture` (worktree `wt-docs-upload-audit`) | `2bc13de` | [Docs PR #7](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/7) **mở, chờ review**, `MERGEABLE`, không có CI |
| **BE (phiên 15, ảnh)** | `fix/image-placeholder-integrity` (worktree `wt-be-image-integrity`) | `5240d02` | [BE PR #53](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/53) **đã merge** 2026-12-08 09:35 UTC (`7895336`) |
| **Admin FE (phiên 15, ảnh)** | `fix/image-placeholder-integrity` (worktree `wt-admin-image-integrity`) | `796c3e1` | [Admin PR #6](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/6) **đã merge** 2026-12-08 09:35 UTC (`2ae18ed`) |
| **Docs (phiên 15, báo cáo audit)** | `fix/image-placeholder-integrity` (worktree `wt-docs-image-integrity`) | `b3e5ad2` | [Docs PR #6](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/6) **mở** |
| BE | `fix/ai-integration-stability` (worktree `wt-be-ai-fix`) | `ffc9b55` | [#51](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/51) **đã merge** (`b116ca4`) |
| AI (Phase B) | `fix/ai-ci-pin-dependencies` (worktree `wt-ai-ai-fix`) | `fe5817c` | [#7](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/7) **đã merge** (`9932854`) |
| FE (Phase C) | `fix/ai-integration-ui` (worktree `wt-fe-ai-fix`) | `de1b52b` | [#16](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/16) **đã merge** (`d61ae37`) |
| AI | `feat/m13-3-ai-verified-data-only` | `bdc21f8` | [#6](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/6) draft, CI đỏ |
| Docs (M13.0) | `docs/m13-product-gap-audit` | `8258316` | [#4](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/4) mở |
| **Mobile (phiên 9, Task A)** | `fix/mobile-render-cold-start` (worktree `wt-mobile-cold-start`) | `2d9dbc8` | [#6](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/6) **đã merge** 2026-12-06 09:00 UTC (`5019d76`) |
| **Mobile (phiên 10–11, CI E2E)** | `fix/mobile-e2e-auth-encryption-key` (worktree `wt-mobile-e2e-key`) | `446ffa1`, `d616d3f` | [#7](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/pull/7) **đã merge** 07:54 UTC (`6d5b003`) |
| **BE (Task B, phiên 13)** | `fix/planning-render-port` (worktree `wt-be-planning-port`) | `6887463` | [#52](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/52) **đã merge** 2026-12-06 09:00 UTC (`11ff293`) |
| Docs (handoff) | `docs/m13-3-session-handoff` | commit mới nhất trên nhánh | [#5](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/5) mở |
| Admin FE / BE (M13.3) | `feat/m13-3-admin-data-quality` | `4299161` / `db86458` | #5 / #50 **đã merge** |

`main` trên GitHub lúc bàn giao phiên 17 (2026-12-08):
- **BE `7895336`** (merge #53), FE `d61ae37`, **Admin `2ae18ed`** (merge #6), Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- 6 clone chính và **16 worktree** (thêm `wt-docs-dataset-plan`) sạch. Đã so từng nhánh có worktree với GitHub: HEAD trùng hết, không có gì chưa push.
- Clone chính ở nhánh cũ (BE `feature/phase-2-3-1-auth-hardening`, Admin `feat/phase-2-2-rbac-alignment`, Docs `docs/m13-product-gap-audit`, Mobile `main` cũ `91e55ee`), không đổi.
- PR mở: Docs #4, #5, #6, #7, **#8**; AI #6 draft.

`origin/main` lúc bàn giao phiên 16 (audit 09:35 UTC 2026-12-08): không đổi: BE `11ff293`, FE `d61ae37`, Admin `ae89789`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. 6 clone chính và **15 worktree** (thêm `wt-docs-upload-audit`) sạch; HEAD local trùng head PR; không có gì chưa commit hay chưa push. Clone Mobile chính vẫn ở `main` local cũ `91e55ee` (người dùng tự chuyển).

`origin/main` lúc bàn giao phiên 15 (audit 09:18 UTC 2026-12-08): **BE `11ff293`** (merge #52), FE `d61ae37`, Admin FE `ae89789`, **Mobile `5019d76`** (merge #6), AI `9932854`, Docs `74d7ea5`. 6 clone chính và **14 worktree** sạch; HEAD local trùng head PR; không có gì chưa push. PR mở: BE #53, Admin #6, Docs #4, #5, #6, AI #6 (draft).

`origin/main` lúc bàn giao phiên 13 (audit 08:58 UTC): không đổi: BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, Mobile `6d5b003`, AI `9932854`, Docs `74d7ea5`. 6 clone chính và **11 worktree** (thêm `wt-be-planning-port`) sạch; nhánh của mọi worktree có commit mới đều đã push (đã so local với GitHub). PR mở: **BE #52** (`6887463`), Mobile #6 (`2d9dbc8`, 0 review, `CLEAN`), AI #6 (draft, `bdc21f8`, `UNSTABLE`), Docs #4, #5.

`origin/main` lúc bàn giao phiên 12 (~09:00 UTC): không đổi so với phiên 11: BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, Mobile `6d5b003`, AI `9932854`, Docs `74d7ea5`. 6 clone chính và 10 worktree sạch; mọi nhánh đã push. PR mở: Mobile #6 (`2d9dbc8`), AI #6 (draft), Docs #4, #5.

`origin/main` lúc bàn giao phiên 11 (~08:10 UTC): BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, **Mobile `6d5b003`** (merge #7), AI `9932854`, Docs `74d7ea5`. 6 clone chính và 10 worktree đều sạch; mọi nhánh đã push. PR mở: Mobile #6, AI #6 (draft), Docs #4, #5.

`origin/main` lúc bàn giao phiên 10 (06:30 UTC): không đổi: BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5`. Mọi clone/worktree sạch, mọi nhánh đã push.

`origin/main` lúc bàn giao phiên 9 (05:20 UTC): không đổi so với phiên 8: BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5`.

`origin/main` lúc bàn giao (phiên 8): BE `b116ca4`, Admin FE `ae89789`, FE `d61ae37`, Mobile `16144fe`, AI `9932854`, Docs `74d7ea5`.

## 12. Review và merge
Phiên 46 (kiểm 15:23, 15:32, 16:05, 16:13 UTC):
- [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19): OPEN, `CLEAN`, `MERGEABLE`, 0 review, 0 comment inline, 1 comment bot Vercel, 4 check pass, **chưa merge**.
- **Claude review (xong mức code):** không lỗi chặn; R1, R2 đề xuất sửa trước merge (Q177); N2/N4/N5 ghi chú; N3 rút lại. Không đăng comment lên PR.
- **Merge chặn theo Q175** cho tới khi Q163 xong và Render nutrition = 200.
- PR mở khác: Docs #4–#8 (không đổi). BE/AI/Admin/Mobile: không có PR mở.

Phiên 45:
- [FE PR #19](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/19):
  - OPEN, `CLEAN`, `MERGEABLE`;
  - CI success (push + PR);
  - 0 review; 1 comment của bot Vercel (Preview).
  - **Chưa merge.** Merge vào `main` sẽ làm Vercel tự deploy Production (Q175).
- PR mở khác: Docs #4–#8. BE/AI/Admin/Mobile: không có PR mở.

Phiên 38:
- Người dùng review [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) và yêu cầu chặn `PROXY` (đã sửa ở `918c7af`).
- **MERGED** 16:49:33 UTC bởi `thienthiencute`, merge commit `3848d77`, CI `main` success.
- PR mở: AI #6 (draft cũ), Docs #4–#8. BE/FE/Admin/Mobile: không có PR mở.

Phiên 37: [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) **MERGED** 15:32:59 UTC bởi `thienthiencute` (0 review, 0 comment), merge commit `deebfea`, CI `main` success. [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) mở, `CLEAN`, 0 review, **không merge**. PR mở khác: AI #6 (draft cũ), Docs #4–#8.

Phiên 36: [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) mở, chưa review, **không merge**. Không có merge nào khác trong phiên.

Phiên 35 (14:57 UTC): [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) **MERGED** lúc 14:31:11 UTC bởi `thienthiencute` (0 review formal, 0 comment), merge commit `2b5757f`, Backend CI `main` success; Render đã deploy (fingerprint 400). Không có merge nào khác. PR mở: AI #6 (draft), Docs #4–#8 (0 review).

Phiên 34: [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) mở, 0 review, chưa merge. Kiểm lại 14:25 UTC: OPEN, `mergeStateStatus` CLEAN, 2 check pass, 0 comment. Docs #5 head `8dddf67` trở lên, 0 review. Không có merge nào khác kể từ phiên 33.

Phiên 32 (13:38 UTC): không có merge, review hay PR mới kể từ phiên 31. Docs #5: 0 review, OPEN. AI #6 draft. Docs #4/#6/#7/#8 mở.

Phiên 31 (09:50 UTC): người dùng `thienthiencute` merge Admin #8 lúc 06:17:26 UTC (0 review formal, 1 comment bot Vercel). `main`: BE `d8d3811`, FE `6459537`, **Admin `edd6714`** (CI success, Vercel Production 06:18), Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. PR mở: AI #6 (draft), Docs #4–#8 (0 review). Issue BE #60, #9. Nhánh remote đã merge còn giữ: thêm `feat/bulk-restaurant-approval` (Admin). Local: 6 clone + 33 worktree sạch.

Phiên 30 (05:34 UTC): không có merge, review hay comment mới kể từ phiên 29. Docs #5: 0 review, MERGEABLE. Không có PR code mở.

Phiên 29 (audit lúc bàn giao, 2026-12-12 04:48 UTC):
- `main`: BE `d8d3811` (CI success 681/681), FE `6459537` (CI success), Admin `003aee2` (success), Mobile `5019d76` (success), AI `9932854` (success), Docs `74d7ea5`.
- Người dùng merge (0 review formal): FE #18 04:25:29, BE #58 04:26:02, #59 04:34:01, #56 04:34:27, #57 04:34:40 UTC. #61 đóng 04:23:33.
- PR mở: **không có PR code nào** ở BE/FE/Admin/Mobile. AI #6 (draft), Docs #4, #5, #6, #7, #8.
- Issue BE mở: #60 (lộ email ở register/forgot/reset, 0 comment), #9 (refactor microservices, cũ).
- Nhánh remote đã merge còn giữ (`delete_branch_on_merge=false`): `fix/public-review-visibility`, `feat/local-demo-accounts`, `fix/q96-prevent-email-enumeration`, `fix/q87-owner-reviews-ci`. Chưa xoá (chờ người dùng).
- Local: 6 clone + 31 worktree đều sạch (chỉ symlink `node_modules`/file ignore). Chỉ 2 HEAD không có trên GitHub: BE `feat/restaurant-avatar-normalization` `75760b9` (phiên 18, task BLOCKED, **nguy cơ mất nếu xoá worktree**) và `wt-be-e2e-rbac-owner` `f8400e2` (bản gộp E2E tạm, tree trùng `d14aa27`, không có code riêng).
- Clone chính đứng ở nhánh/commit cũ (BE `feature/phase-2-3-1-auth-hardening`, Admin `feat/phase-2-2-rbac-alignment`, Docs `docs/m13-product-gap-audit`…), tất cả đã có trên GitHub; không checkout lại.
- Docker: `gastrowise-*` (5 container) đang chạy, không do Claude khởi động, không đụng. Volume `gw-demo-mongo-data` còn giữ; stack `.local-demo` tắt.


Phiên 25 (audit lúc bàn giao, 2026-12-11):
- [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) **MERGED** 08:18:36 UTC (0 review). Admin `main` `003aee2`, CI success, Vercel Production 08:19 UTC.
- `main`: BE `d14aa27` (CI failure, Q87), FE `d9d6c90`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. PR mở: AI #6 (draft), Docs #4–#8. Không có PR code nào đang mở.
- Chưa push: BE `feat/restaurant-avatar-normalization` `75760b9` (từ phiên 18), BE `feat/local-demo-accounts` (chưa commit).
- Worktree bẩn: `wt-be-demo-accounts` (4 mục của task), `wt-fe-card-redesign` (symlink `node_modules`).

Phiên 24, phần 2 (audit lúc bàn giao, 2026-12-11):
- BE #54, #55 **MERGED** 08:08 UTC, không có review chính thức. BE `main` `d14aa27`, CI failure (spec); `4f0dd6a` CI success.
- [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) OPEN, CLEAN, CI 4/4 success, 0 review (comment duy nhất của bot Vercel).
- `main` khác không đổi: FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở khác: AI #6 (draft), Docs #4–#8.
- Chưa push: chỉ BE `feat/restaurant-avatar-normalization` `75760b9` (từ phiên 18). Admin FE đã push hết.
- Worktree bẩn: chỉ `wt-fe-card-redesign` (symlink `node_modules`). Không còn container E2E.
- Backup MongoDB theo lịch của BE: vẫn thất bại (lần gần nhất 2026-12-10).

Phiên 24 (audit lúc bàn giao, 2026-12-11):
- Không có merge, review hay comment mới so với `653620c`.
- `main` không đổi: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: BE #54 (`1b3c9f4`, CI 4/4 xanh, CLEAN), BE #55 (`9679133`, CI 4/4 xanh, CLEAN), AI #6 (draft), Docs #4–#8; tất cả 0 review.
- Chưa push: Admin FE `feat/granular-admin-permissions` (2 commit WIP + 17 mục chưa commit); BE `feat/restaurant-avatar-normalization` `75760b9` (từ phiên 18).
- Worktree bẩn: chỉ `wt-admin-rbac` (code task) và `wt-fe-card-redesign` (symlink `node_modules`).
- Backup MongoDB theo lịch của BE: lần gần nhất 2026-12-10 08:04 UTC vẫn thất bại.

Phiên 23 (audit lúc bàn giao, 2026-12-11):
- Không có merge, review hay comment mới so với `59179be`.
- `main` không đổi: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: BE #54 (`1b3c9f4`), BE #55 (`9679133`), AI #6, Docs #4–#8; tất cả chưa có review.
- 5 clone chính sạch. `wt-admin-rbac` có thay đổi chưa commit (của phiên 22–23). `wt-be-e2e-rbac-owner` mới tạo (detached, chỉ để E2E). `wt-be-avatar-normalization` vẫn có `75760b9` chưa push.
- Backup MongoDB theo lịch của BE: lần gần nhất 2026-12-10 08:04 UTC vẫn thất bại.

Phiên 22 (audit lúc bàn giao, 2026-12-11):
- Không có merge, review hay comment mới.
- `main` không đổi: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: BE #54 (`1b3c9f4`, CLEAN), BE #55 (`9679133`, CLEAN), AI #6 (draft, UNSTABLE), Docs #4–#8.
- Clone và worktree: chỉ `wt-admin-rbac` có thay đổi chưa commit (của phiên này); còn lại sạch (`wt-fe-card-redesign` chỉ có symlink `node_modules`).
- Workflow backup MongoDB theo lịch của BE: lần gần nhất 2026-12-10 08:04 UTC vẫn thất bại.

Phiên 21 (audit lúc bàn giao, 2026-12-10):
- Không có merge, review hay comment mới.
- `main` không đổi: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
- PR mở: BE #54 (`1b3c9f4`), BE #55 (`9679133`, mới), AI #6 (draft), Docs #4–#8.
- 6 clone và 21 worktree sạch.

Phiên 20 (audit lúc bàn giao, 2026-12-10): không merge, review hay comment mới. `main`: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. PR mở: BE #54, AI #6 (draft), Docs #4–#8. Workflow BE "Scheduled MongoDB Encrypted Backup" thất bại (các lần chạy 2026-12-08, 12-09, 12-10 thấy trong phiên này) và "Weekly MongoDB Restore Verification Drill" thất bại (2026-12-07).

Phiên 19, phần 2 (audit lúc bàn giao lần 2): **người dùng đã merge FE #17** (`d9d6c90`, 2026-12-08 18:30 UTC, 0 review chính thức, CI `main` success). BE #54 mở, 0 review, 0 comment, CI pass. Main khác không đổi: BE `7895336`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`. Docs #4–#8 mở; AI #6 draft, CI đỏ.

Phiên 19 (audit lúc bàn giao, 2026-12-09): không có merge mới; `main` 6 repo không đổi. FE #17 mở, 0 review chính thức; 2 comment: Vercel bot và comment của Claude giải thích `d15de27` (người dùng đã review trong chat và yêu cầu sửa status). Docs #4–#8 mở, 0 review. AI #6 draft, CI đỏ. BE `75760b9` vẫn chưa push.

Phiên 18 (audit 2026-12-09): không có merge hay review mới. `main` không đổi. PR mở: Docs #4–#8 (0 review); AI #6 draft, CI đỏ. Nhánh BE phiên 18 chưa push.

Phiên 17: **người dùng merge BE #53 (`7895336`) và Admin #6 (`2ae18ed`) lúc 2026-12-08 09:35 UTC**, 0 review chính thức (Admin #6 chỉ có comment của Vercel bot). Docs #4–#8 mở, 0 review. AI #6 draft.

Phiên 16 (audit 09:35 UTC 2026-12-08): không có merge hay review mới. PR mở: BE #53, Admin #6, Docs #4, #5, #6, **#7 (mới)**; AI #6 draft. Tất cả `MERGEABLE`, 0 review chính thức.

Phiên 15 (audit 09:18 UTC 2026-12-08): BE #53, Admin #6 mở, 0 review, `CLEAN`, CI success. Docs #6 mở, `CLEAN`. Docs #4, #5 mở. AI #6 draft `UNSTABLE`. Người dùng đã merge Mobile #6 và BE #52 lúc 2026-12-06 09:00 UTC (merge commit, 0 review chính thức).

Phiên 13 (audit 08:58 UTC): BE #52 mở, 0 review, 0 comment, `CLEAN`, check SUCCESS. Mobile #6 mở, 0 review chính thức, 3 comment (của Claude), `CLEAN`, check SUCCESS. AI #6 draft, `UNSTABLE`, check FAILURE. Docs #4, #5 mở, `CLEAN`. Không có merge mới; `main` của 6 repo không đổi.

Phiên 12: người dùng review `ff68337` qua chat (chưa có review chính thức trên GitHub) và yêu cầu sửa gate ở màn chi tiết; đã sửa ở `2d9dbc8`. Mobile #6: mở, 0 review chính thức, `CLEAN`. Không có merge mới.

Phiên 11: người dùng merge Mobile #7 lúc 07:54 UTC (merge commit `6d5b003`, 0 review chính thức). Mobile #6: mở, 0 review, `MERGEABLE`/`UNSTABLE` (E2E đỏ ở run cũ trước khi #7 merge).

Phiên 10: tạo Mobile PR #6 (Task A) và PR #7 (CI E2E). Cả hai mergeable, `mergeStateStatus` UNSTABLE (E2E đỏ), 0 review, mỗi PR có 1 comment của Claude giải thích CI. Phiên 9: chưa tạo PR nào.

BE #51 được người dùng merge 2026-12-05 17:30 UTC (sau phiên 6). AI #7 merge 17:54 UTC (sau phiên 7). FE #16 mở ở phiên 8, người dùng merge 18:17 UTC (merge commit, không squash). Chưa PR nào có review chính thức trên GitHub (FE #16 chỉ có comment tự động của Vercel bot). AI #6 draft. Docs #4, #5 mở. Không có review chính thức trên GitHub.

## 13. Lỗi tồn tại và rủi ro
**Phiên 46:**
- 🟠 **Q163 chưa làm** → nutrition 503 trên Render; #19 bị chặn merge theo Q175.
- 🟡 **R1** (nguyên liệu lặp trong công thức → trùng key React/mục nguyên liệu; AI không cấm lặp) và **R2** (helper "5.000 g" nhưng "." là dấu thập phân → "1.500" = 1,5 g) trên #19, chờ Q177.
- 🟡 Chưa mở Vercel Preview; bộ E2E N4 không có trong repo; test UI chỉ SSR.
- **Rủi ro cũ (không đổi):** Q161 chưa xác minh (Q167); sao lưu fail; issue #60; quán demo công khai; credential trong URL `origin` 5 clone (Q6); card A hiện số ước tính (Q171).

**Phiên 45:**
- 🟠 Merge FE #19 trước Q163 → section trên production ở trạng thái 503 (trung thực, không ảnh hưởng A) (Q175).
- 🟡 Nguyên liệu của món bị chặn chỉ hiện id cho tới khi mở chi tiết; danh sách không đầy đủ (Q170/Q176).
- 🟡 `/ai-nutri` first load +29 kB (zod + component); có thể lazy-load sau.
- 🟡 Bộ E2E N4 chỉ nằm trong scratchpad tạm (không commit).
- **Rủi ro cũ vẫn còn:**
  - Q163; Q161 chưa xác minh (Q167);
  - sao lưu fail (lần 07:51 UTC hôm nay);
  - issue #60; quán demo công khai;
  - credential trong URL `origin` của 5 clone (Q6);
  - card dinh dưỡng A vẫn hiện số ước tính (giữ theo Q171).

**Phiên 38:**
- 🟠 **Rủi ro thiết kế N2:** `NutritionLookupResult` cho phép `available` + `referenced` khi có reference `verified`. FNDDS là CC0/verified, nên nếu map thẳng thì proxy cấp món sẽ thành `available`. N2 phải mang `data_quality` và chỉ hiện số proxy khi Q146 cho phép.
- 🟡 Cả 5 món bị chặn bởi proxy/unmapped. Engine N2 chỉ kiểm được bằng fixture trong test cho tới khi dữ liệu được bổ sung.
- Rủi ro cũ vẫn còn (sao lưu, #60, demo công khai, rủi ro A ở Q143, Modal RAM).

**Phiên 37:**
- 🟠 **Không có nguồn dinh dưỡng Việt Nam được phép dùng.** Số USDA cho nguyên liệu tương đương có thể lệch món Việt (nước dùng có mỡ, bánh mì Việt nhẹ hơn, pa tê/bơ tự làm). Cần Q145.
- 🟠 **Tham chiếu FNDDS là công thức Mỹ** (phở 20% thịt, gỏi cuốn không có bún/ba chỉ). Nếu hiển thị thì phải ghi rõ (Q146).
- 🟡 **Chưa có định lượng thật** → chưa món nào đủ điều kiện vào catalog. Chưa xử lý hao hụt khi nấu (Q149).
- 🟡 Lớp `Bun` gộp nhiều món; `Pho` không phân biệt bò/gà.
- 🟡 Sandbox của Claude chặn DNS `api.nal.usda.gov`; phiên sau dùng bản dump qua web-fetch (giới hạn 10 MB: SR Legacy dùng bản CSV 6 MB, không dùng JSON 12 MB). Bản dump tạm đã mất cùng scratchpad.
- Rủi ro cũ vẫn còn: sao lưu fail, issue #60, demo công khai, ultralytics tự cài package (A), CLAHE.

**Phiên 36:**
- 🟠 **ultralytics tự cài package khi đang chạy:** bản vá `PIL.Image.open` gọi `check_requirements("pi-heif")` khi gặp ảnh không nhận dạng được. Trên Modal (có mạng, `YOLO_AUTOINSTALL` mặc định bật), một ảnh rác gửi tới `/predict-food` có thể kích hoạt `pip install` trong container. Chưa sửa (A); đề xuất PR hardening.
- 🟡 **CLAHE** làm giảm top-1 của A (0.70 → 0.66) và mAP50 (0.714 → 0.653) trên test split.
- 🟡 **mAP ghi trong báo cáo cũ là số ở chế độ `val`** (0.764, NMS multi-label). Chế độ phục vụ thật là 0.714.
- 🟡 **RAM:** đo lần này 0.67–0.70 GB khi predict từng ảnh, khác 1.5–1.6 GB của phiên 35. Chưa rõ nguyên nhân; đo lại trên Modal app riêng.
- 🟡 **RF-DETR adapter chưa chạy với checkpoint thật** (ánh xạ `class_id`, API `predict`).
- 🟡 **Golden test phụ thuộc phiên bản torch/ultralytics** (sai số cho phép ±0.05; độ tin cậy của ảnh golden ≥ 0.63).
- 🟡 Dict viết tay còn được `nlu_service` dùng; `food_name` "Bun"/"Bot Chien" không dấu (đã pin, chưa sửa).

**Phiên 35:**
- 🟠 F1 trên production: chưa xác minh `PUBLIC_GATEWAY_URL`; nếu sai, avatar mới sẽ có URL `http://localhost:8080/...`. Cần người dùng kiểm env Render hoặc cho upload thử 1 lần.
- 🔴 AI Nutrition: không có dữ liệu dinh dưỡng có nguồn; số đang hiển thị trên User FE lấy từ dict viết tay (Q136).
- 🟠 `POST /restaurants/search-by-image` công khai, không có rate limit trên Render (chỉ nginx local có).
- 🟠 AI Modal `memory=2048` chung YOLO (1.5–1.6 GB đo trên Mac) và ViSoBERT: nguy cơ OOM.
- 🟠 Nhiều món trong một ảnh chưa đáng tin (dataset 2/1000 ảnh nhiều lớp).
- 🟡 Bài học: fingerprint deploy phải phân biệt được bản cũ/mới. Với #62 dùng id sai định dạng (400 so với 404), không dùng id hợp lệ không tồn tại.

**Phiên 34:**
- 🟡 Upload avatar khi DB tắt trả 401 (`JwtStrategy` không đọc được user) thay vì 503. Có sẵn, ngoài F1.
- 🟡 `PATCH /auth/profile` nhận mọi URL http(s), kể cả URL avatar đã bị dọn. Luồng User Web không gặp.
- 🟠 Sau deploy: `PUBLIC_GATEWAY_URL` trên Render phải là origin công khai, nếu không `picture` trỏ `http://localhost:8080`.
- Rủi ro phiên 33 phần 2 về "chưa push" đã hết; các rủi ro dung lượng (Q134) và 9 avatar trong git (Q135) còn nguyên.

**Phiên 33, phần 2:**
- 🟠 F1 chưa E2E, chưa push: nếu xoá worktree sẽ mất code (đã có bản sao lưu trong `.temp`, cũng nằm trong worktree đó).
- 🟠 Dung lượng: client không nén ảnh, tối đa 5 MB/file, tối đa 2 file/user; Atlas Free 512 MB (tier production chưa xác minh). Có thể cần nén ảnh phía client hoặc giảm giới hạn (Q134).
- 🟠 9 file avatar thật đang được **track trong git BE public** (`uploads/avatars/`): có thể là ảnh cá nhân của người dùng (Q135). Chưa sửa.
- 🟡 File upload đã chọn nhưng không lưu profile sẽ nằm lại tới lần upload kế tiếp của user đó (tối đa 1 file chờ mỗi user).
- 🟡 Route GET avatar đi qua `location /api/v1/` của nginx (`api_limit` 30 r/s, burst 30); trên Render không có nginx.
- 🟡 Cảnh báo cũ: Render không xác minh; Atlas production có quyền tạo collection mới hay không chưa kiểm (user DB thường có `readWrite` trên DB nên đủ).

**Phiên 32:** mọi rủi ro phiên 30/31 còn nguyên. Thêm:
- 🔴 103 quán Cluster01 đã công khai trên production (gồm 22 thiếu giá, 8 ảnh sai) khi N11 chưa sửa và Render chạy bản cũ: có thể đang hiện giá/giờ/điện thoại do mapper tự điền. Sao lưu vẫn fail, trong khi production đang có dữ liệu thật thay đổi.
- 🟠 License: `ultralytics` AGPL-3.0 (cả model đã fine-tune), AI repo public không có LICENSE; `react-leaflet` Hippocratic-2.1 (không phải OSI); BE/FE/Admin không có LICENSE (`UNLICENSED`/không khai báo). Không phải tư vấn pháp lý.
- 🟠 AI Nutrition: mặc định 450 kcal cho món lạ (dinh dưỡng bịa khi thêm lớp); Mobile AI Nutri mô phỏng; ảnh hỏng → 500 lộ `str(e)`; suy luận chặn event loop; nguồn dataset/license chưa rõ.
- 🟡 Gemini `gemini-1.5-flash` có thể đã bị ngừng (chưa xác minh), phân loại liên hệ sẽ luôn rơi về rule-based. `puppeteer` thừa trong BE. QR Mobile phụ thuộc `api.qrserver.com`. Tile OSM gọi trực tiếp.

**Phiên 31:** mọi rủi ro phiên 30 còn nguyên (sao lưu, Render Core cũ, demo công khai, FE giả lập giao dịch, N11, AI degraded, EAS, DB staging?). Thêm:
- 🟠 Bulk approval làm quán công khai ngay sau khi xác nhận. Không dùng để duyệt hàng loạt 178 quán Cluster01 khi chưa duyệt thủ công từng quán (Q111–Q112).
- 🟡 Bulk approval chưa có E2E UI với backend thật (Q117).
- 🔴 Token GitHub vẫn nằm trong URL `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI), kiểm lại phiên 31 bằng regex, không in. Đề xuất thu hồi token và đặt lại remote không kèm token (Q6).

**Phiên 30:**
- 🔴 **Sao lưu:** không có secret nào; chưa có bản sao lưu tự động; restore drill fail.
- 🔴 **Render Core chạy bản cũ:** còn review bịa (`generateFallbackReviews`) và nhiều khả năng login vẫn trả 404 (Q96 chưa có hiệu lực trên production).
- 🔴 **Demo công khai:** 30 quán và 120 review demo trên production; `publicVisibilityFilter` không lọc `isDemo`.
- 🔴 **FE giả lập giao dịch:** đặt đơn và đặt bàn báo thành công mà không gọi API; mã giảm giá viết cứng; favorites viết cứng lưu trong localStorage.
- 🟠 **N11:** mapper tự điền số điện thoại `0901 234 567`, giờ, giá, địa chỉ.
- 🟠 **AI luôn degraded** trên production.
- 🟠 **EAS** không có biến môi trường và channel.
- 🟠 **Có thể production dùng DB staging** (seed demo chỉ cho Atlas `*_staging`). Chưa xác minh.
- 🟠 Quán "Mì Vịt Tiềm Minh Mẫn" (`6b1cc91e24655c94c5f1212b`) tạo trên production lúc 2026-12-12 04:10 UTC, không rõ ai tạo.
- 🟠 Review Foody là nội dung của bên thứ ba, có tên người thật: không nên công khai.
- 🟡 Ảnh quán nằm trên CDN Shopee (bên thứ ba), có thể hết hạn. 21 ảnh sai.
- 🟡 Token GitHub nằm trong URL `origin` của các clone local (Q6): đề xuất thu hồi và đổi sang credential helper. Phiên 30 chỉ in owner/repo, không in URL.

**Phiên 29 (đã giải quyết: B1/Q96 → #59, B2 → #56, B3 → FE #18, B4/Q87 → #58; F2 → #56):**
- **Bảo mật:** issue #60, register/forgot/reset/reset-2fa vẫn cho dò email đã đăng ký hoặc bị khoá (rate limit 5/15 phút chỉ làm chậm).
- **Vận hành:** sao lưu MongoDB theo lịch fail mỗi ngày từ 2026-12-08, nghĩa là không có bản sao lưu tự động gần đây.
- **Credential:** `origin` của 5 clone (BE, FE, Admin-FE, Mobile, AI) **vẫn nhúng token GitHub** dạng chữ thường (kiểm bằng regex, không in). Đề xuất thu hồi token và đặt lại remote (Q6). Docs `origin` sạch.
- **Deploy:** chưa biết Render đã chạy BE `main` `d8d3811` chưa; Admin Production đã gọi `/admin/*`, FE Production đã dùng contract review mới.
- **Dữ liệu giả còn lại:** Mobile (Q99), mapper BE tự điền giá/giờ/điện thoại (N11), nhãn sentiment theo từ khoá lưu như AI (Q91), `seed:demo` cũ viết cứng mật khẩu và có chế độ Atlas staging (Q93).
- **Quy trình:** hai phiên Claude chạy song song cùng repo đã tạo PR trùng (#61). Trước mỗi task phải `gh pr list` lại.
- **Mất code:** `75760b9` (ảnh đại diện) chỉ có ở local.


00000000000000000. **Phiên 25:**
   - Code seed chỉ có ở local, chưa commit. Không `checkout`/`reset`/`stash`/`clean` trong `wt-be-demo-accounts`. Sao lưu ở `.temp/demo-accounts-wip/s25/`.
   - **F2 (cần xác minh, có thể là lỗi bảo mật):** `GET /reviews/all` không có guard, nhận `?status=hidden`, có thể lộ review bị ẩn cho người chưa đăng nhập.
   - **F3:** review mới gán nhãn `NEUTRAL`/0.5 khi AI lỗi (nhãn giả, không phân biệt được với kết quả AI thật).
   - **F1:** limiter đăng nhập 10 lần/15 phút mỗi IP, tính cả lần thành công. Demo đổi vai liên tục trên một máy sẽ gặp 429; local thì restart Core (`start-node.sh core`).
   - `seed-demo.ts` hardcode mật khẩu demo (có từ trước), có chế độ Atlas staging.
   - Admin Production đã gọi `/admin/*`. Nếu Render chưa deploy BE `d14aa27` thì các trang đó lỗi 404 (chưa kiểm tra).
   - Image AI kéo CUDA trên aarch64 (vài GB). Web User mặc định gọi `localhost:8080` (stack `gastrowise-*`) nếu không đặt env.
0000000000000000. **Phiên 24, phần 2:**
   - **CI của BE `main` đỏ** từ `d14aa27`: mọi PR BE mới sẽ kế thừa test fail này cho tới khi sửa spec (Q87).
   - Admin FE PR #7 chưa merge. Merge trước khi BE `main` được deploy thì Portal sẽ gọi `/admin/*` mà BE cũ chưa có (404). Kiểm tra Render đã deploy `d14aa27` chưa trước khi merge/deploy Admin.
   - Sau khi deploy, admin không có quyền nào cho tới khi Super Admin cấp (thiết kế "không quyền mặc định"); cần báo trước cho người dùng.
   - Các điểm BE còn thiếu ở log phiên 23, mục 7 vẫn còn (nay nằm trên `main`).
   - Token GitHub trong URL `origin` của 5 clone (Q6) chưa thu hồi.
00000000000000. **Phiên 24:**
   - **Code Admin FE vẫn chưa commit** (17 mục trên `d2241ba`), chỉ có bản sao lưu local trong `.temp`. Không `checkout`/`reset --hard`/`stash`/`clean` trong `wt-admin-rbac`.
   - Bộ E2E (`.temp/owner-reviews-e2e`, gồm `ui_e2e.mjs`) chỉ có ở local. Mất worktree là mất script (Q85).
   - E2E chạy trên bản **gộp local** #54 + #55. Nếu một trong hai PR đổi head trước khi merge, phải chạy lại E2E.
   - Các điểm BE vẫn mở như phiên 23 (đã xác nhận lại bằng E2E): stats/favorites bịa số khi rỗng; #55 nhận pin/feature review ẩn; không sắp theo `pinnedAt`; spec `owner-reviews.spec.ts:671` đỏ khi gộp; `search` của `/admin/reviews` chưa escape.
   - Admin FE không được merge/deploy trước BE #54 và #55 (profile thiếu `permissions`, `/admin/*` và `/admin/owner/reviews` trả 404).
   - Token GitHub vẫn nằm trong URL `origin` của 5 clone (Q6). Không in remote.
0000000000000. **Phiên 23:**
   - **Code Admin FE vẫn chưa commit** (11 mục mới, 7 file sửa trên `d2241ba`). Không `checkout`/`reset`/`stash` trong `wt-admin-rbac`. Sao lưu `.temp/rbac-wip/s23/`.
   - E2E chưa xong: chưa chứng minh bằng chạy thật owner scope, review ẩn chỉ đọc trên giao diện, gating 4 vai trên giao diện và CSV. Không được coi task là PASS.
   - Gộp #54 + #55 làm 1 unit test BE đỏ (`owner-reviews.spec.ts:671`). PR merge sau cần sửa spec (cấp `reviews.moderate` cho admin trong test).
   - BE vẫn bịa số (đã xác nhận bằng E2E): `/reviews/stats` (85/5/10%, 4.8, điểm thiếu tính là 5) và `/favorites/top` (24/21/18). FE đã coi các trường hợp này là "chưa có dữ liệu", nhưng nếu dữ liệu thật trùng dãy 24/21/18 thì FE cũng sẽ ẩn (rủi ro rất thấp).
   - #55 vẫn cho pin/feature review `hidden` nếu gọi thẳng API. FE chỉ ẩn nút.
   - `GET /admin/reviews` đưa `search` thẳng vào `$regex` (có từ trước).
   - Admin FE hiện có `.next` build bình thường. Nếu build lại cho E2E (`NEXT_PUBLIC_API_URL` trỏ gateway tạm) thì phải build lại trước khi deploy.
000000000000. **Phiên 22:**
   - **Code Admin FE chưa commit** (5 file mới, 4 file sửa trên `d2241ba`). Không `checkout`/`reset`/`stash` trong `wt-admin-rbac`. Sao lưu `.temp/rbac-wip/s22/`.
   - **Sidebar của owner trỏ tới `/owner-reviews` chưa có trang** (404) cho tới khi viết trang. Không push trạng thái này.
   - 3 test luật route đỏ (cần cập nhật theo luật owner-only); build, E2E, Edge chưa chạy.
   - BE trả dữ liệu giả, đề xuất task BE riêng:
     - (a) `/reviews/stats` trả 85/5/10% và `avgRating` 4.8 khi không có review (`reviews.service.ts`, `getReviewStats`);
     - (b) `/favorites/top` bịa `count = max(1, 24 − 3i)` khi chưa có lượt lưu (`favorites.service.ts`, `getTopFavoritedRestaurants`).
   - BE #55 chưa đáp ứng Q72: PATCH không chặn pin/feature review `hidden`. Danh sách không sắp theo `pinnedAt`.
   - Không có dữ liệu đặt bàn ở BE: biểu đồ "đặt bàn" không có nguồn thật.
   - Dashboard đọc `tenNguoiDung`, nhưng schema Review là `userName`.
   - Workflow backup MongoDB vẫn thất bại (Q68). Token GitHub trong `origin` của 5 clone vẫn cần thu hồi (Q6/Q51).
00000000000. **Phiên 21:**
   - Code Admin FE chỉ có ở local (2 commit WIP). Đừng xoá worktree `wt-admin-rbac` hay nhánh local `feat/granular-admin-permissions` của clone Admin. Có sao lưu `.temp/rbac-wip/patches/`.
   - Admin FE chưa có test cho helper mới; chưa chạy E2E, chưa kiểm tra giao diện (kể cả làm mới profile nền trong `AdminLayout`).
   - Dữ liệu giả có từ trước (ngoài phạm vi RBAC, chưa sửa): AI Insights `revenueGrowth` cứng '+28.4%', CSV "Tỷ lệ hài lòng 89%" và "Vượt chỉ tiêu 15%"; Dashboard `activityChartData` tĩnh.
   - BE #55 chưa được thêm vào spec coverage của #54 (follow-up sau khi merge).
   - Trên Admin `main`, owner vẫn đọc được review của mọi nhà hàng (`/reviews/all`) cho tới khi Admin FE RBAC merge.
   - Workflow backup MongoDB theo lịch của BE vẫn thất bại (Q68).
0000000000. **Phiên 20 (Admin FE RBAC):**
   - **Code Admin FE chỉ nằm trong working tree `wt-admin-rbac` (chưa commit).** Xoá worktree hoặc `git checkout .` sẽ mất. Sao lưu: `.temp/rbac-wip/` (cũng mất nếu xoá worktree).
   - `npm test` hiện không biên dịch được (test cũ). Chưa có test nào cho code mới; chưa build; chưa E2E; chưa xem giao diện.
   - Làm mới profile nền khi đổi trang trong `AdminLayout`: đã phân tích để tránh vòng lặp (ref theo pathname, chỉ set khi quyền đổi) nhưng **chưa kiểm chứng trên trình duyệt**.
   - `isSameAccount` dựa vào `id`/`_id` dạng chuỗi trong `/auth/profile` và `/users`: chưa xác minh định dạng thật của `_id` trong profile.
   - Dashboard và Data Quality vẫn theo role: admin thiếu quyền sẽ thấy lỗi 403 ở widget, và nút Duyệt/Từ chối vẫn hiện (BE vẫn chặn).
   - Admin FE mới cần BE #54 đã deploy (dùng `/admin/*`). Merge Admin FE trước BE sẽ làm hỏng trang Restaurants/Menu/Reviews.
   - Workflow backup MongoDB theo lịch của BE thất bại liên tục: hiện không có bản backup tự động thành công (chưa điều tra nguyên nhân).
   - Catalog quyền ở FE là bản sao của BE; dialog phân quyền lấy catalog từ máy chủ và cảnh báo khi lệch.
000000000. **Phiên 19, phần 2 (RBAC):**
   - **Rủi ro chính khi deploy BE #54:** mọi tài khoản admin hiện có nhận 403 trên Admin API cho tới khi Super Admin cấp quyền. Admin FE `main` chưa có giao diện phân quyền: tới lúc đó chỉ cấp được qua API.
   - Admin FE `main` liệt kê nhà hàng bằng `GET /restaurants?status=all`: admin thiếu `restaurants.read` chỉ thấy quán công khai. Dashboard gọi `/users`, `/itineraries/all`: admin thiếu quyền sẽ thấy lỗi 403 cho tới khi Admin FE xử lý.
   - Admin FE vẫn cho admin gán role `admin` trên UI (`getAssignableRoles`); BE sẽ trả 403. Cần sửa ở PR Admin FE.
   - Nhánh Admin FE `feat/granular-admin-permissions` chỉ có ở local và chưa có commit; không có gì để mất.
   - E2E dùng model giả lập ở test HTTP; E2E thật đã chạy local (93/93), chưa chạy trên Render.
   - ESLint `no-unsafe-*` tăng ở file sửa (nợ lint có sẵn; CI chỉ khuyến nghị).
   - Enum `restaurant_owner` vẫn còn trong `roles.enum.ts` (không có trong schema).
00000000. **Phiên 19 (Restaurant Card):**
   - Core `mapRestaurantToDTO` vẫn bịa `status: 'open'`, `priceRange` `'30.000đ - 150.000đ'`, giờ `08:00 - 22:00`, rating 3.0. Card mới hiển thị lại các giá trị này (Q35, Q58).
   - Card vẫn dùng ảnh `picsum.photos` khi quán không có ảnh (Q32). `handleToggleFavorite` vẫn ghi mặc định `4.8`, `'40.000đ - 100.000đ'`, `'Món Việt'` vào store local.
   - `wt-fe-card-redesign/node_modules` là symlink chưa track (`.gitignore` không khớp symlink): không dùng `git add .` hay `git add -A` trong worktree này.
   - FE `.agents/AGENTS.md` trỏ tới `docs/01…08` (không tồn tại) và đường dẫn BE sai.
   - Lint FE còn 436 warning có sẵn.
   - `origin` của 5 clone vẫn chứa credential nhúng (kiểm tra lúc bàn giao bằng regex đếm, không in): chưa có xác nhận thu hồi token (Q51).
0000000. **Phiên 18 (chuẩn hoá ảnh đại diện):**
   - **Nhánh BE `feat/restaurant-avatar-normalization` (`75760b9`) chỉ ở local:** mất nếu xoá worktree. Cần người dùng cho phép push.
   - Hiện vật khảo sát (`classification.tsv`, `manifest.draft.json`, `e2e/`) chỉ ở `.temp/` của worktree (gitignored); bảng 21 quán có trong session log.
   - Chưa biết Atlas thật chứa bản dump gốc hay bản chuẩn hoá (có `rawPreserved`, `status: closed`), có thêm quán demo không, và Render có dùng database này không (nếu có, `apply` là ghi production).
   - Ảnh thay thế là ảnh minh hoạ, không phải ảnh của quán; không có trường ghi nguồn trong DB. Nếu cả 178 quán đang `closed`, thay ảnh chưa hiện trên app.
   - Kho CC0 thiếu ảnh món Việt; cần `PEXELS_API_KEY`.
   - `origin` của 5 clone vẫn chứa credential nhúng (kiểm tra 2026-12-09 bằng regex, không in). Một mật khẩu Docker local mẫu bị in ra output local (không phải Atlas).
   - Ảnh của 7 quán chỉ là không gian quán, 4 quán chỉ là logo thương hiệu: để nguyên (không thuộc phạm vi đã duyệt).
000000. **Phiên 17 (dataset expansion, chi tiết ở mục 10.2 và 12 của Docs #8):**
   - **Bảo mật:** token GitHub trong `origin` của 5 clone bị in ra output local ở đầu phiên (`git remote -v`). **Thu hồi token ngay**, rồi `git remote set-url origin https://github.com/<owner>/<repo>.git`.
   - AI `app/db/mongo.py` `find({})` nạp cả quán quarantine vào DataFrame gợi ý. Chưa kiểm tra Core có lọc lại hay không.
   - `mapRestaurantToDTO` bịa giá/giờ/số điện thoại/địa chỉ. Nếu import dữ liệu OSM thiếu trường, đa số quán sẽ hiện giá trị giả.
   - `checkIsOpen` dùng giờ server (có thể lệch 7 giờ nếu container chạy UTC, chưa xác minh). Planning ACL điền `open 08:00` / `close 22:00` khi thiếu.
   - ODbL share-alike nếu trộn OSM vào DB public: cần người dùng hoặc giảng viên quyết định.
   - `crawl_shopeefood.py` (thư mục gốc BE) dùng Selenium với UA giả trên trang có reCAPTCHA: rủi ro điều khoản.
   - Overpass công khai từ chối truy cập tự động: pipeline phải dùng extract Geofabrik.
   - 178 avatar Cluster01 hotlink CDN ShopeeFood: quyền sử dụng chưa xác minh.
   - Admin "Simulate AI Scan" (Critical, phiên 16) vẫn còn trên Admin `main` `2ae18ed`.
00000. **Phiên 16 (audit upload/import ảnh, chi tiết ở mục 7 của báo cáo Docs #7):**
   - **Critical:** Admin "Simulate AI Scan" ghi món giả vào thực đơn thật; chưa có PR sửa.
   - Avatar lưu trên đĩa container, không volume: có thể mất khi Render redeploy (chưa xác minh). `PUBLIC_GATEWAY_URL` thiếu thì URL avatar là `localhost`.
   - **9 avatar người dùng nằm trong Git** (`uploads/avatars/`, BE) và trong Docker image. Gỡ khỏi lịch sử Git cần người dùng quyết định.
   - URL ảnh không được validate (`@IsString()`); Web `next/image` chỉ nhận 4 host.
   - Import món chạy lại ghi đè ảnh; ingestion không kiểm tra URL ảnh còn sống.
   - Web điền Unsplash cho ảnh món rỗng (`restaurant/[id]/page.tsx:77`); Mobile "AI Nutri" là mô phỏng không có nhãn.
   - Review giả cả khi slug quán không tồn tại (`reviews.service.ts:291`).
   - Credential plaintext vẫn nằm trong `origin` của 5 clone (kiểm tra 09:35 UTC bằng regex, không in giá trị). **Cần thu hồi token.** Backup MongoDB theo lịch và restore drill vẫn fail.
0000. **Phiên 15 (Image Data Integrity):**
   - **Review giả:** `reviews.service.ts` `generateFallbackReviews` trả 5 review bịa (tên, nội dung, điểm, avatar) khi quán chưa có review. Rủi ro lớn nhất về tính trung thực.
   - **Admin "Simulate AI Scan"** lưu một món cố định (tên, giá, ảnh Unsplash) vào thực đơn thật.
   - Món tạo trước #53/#6 có thể đang mang URL Unsplash trong DB (chưa thống kê, cần Atlas chỉ đọc).
   - Client (Web, Admin, Mobile) vẫn hiện ảnh picsum/Unsplash khi không có ảnh; trông như ảnh thật của quán.
   - `mapRestaurantToDTO` còn tự điền `0901 234 567`, `30.000đ - 150.000đ`, `08:00 - 22:00`, `TP. Hồ Chí Minh`.
   - Web `next/image` báo lỗi với host ngoài `remotePatterns` (rủi ro có sẵn).
   - `ingestion.pipeline.ts` không ghi `images`; `extractImages()` loại trùng theo URL.
   - Backup MongoDB theo lịch và restore drill hằng tuần vẫn fail (2026-12-07, 2026-12-08).
   - Credential trong `origin` của 5 clone vẫn còn (kiểm tra 2026-12-08, không in giá trị). **Cần thu hồi token.**
   - Planning trên Render sau khi merge #52: chưa kiểm tra.
000. **Phiên 13 (Task B, PR #52):**
   - Trên Render **không được đặt** `PLANNING_SERVICE_PORT`; nếu đặt, nó được ưu tiên hơn `PORT` của Render.
   - Nếu Render chạy bằng Dockerfile: `HEALTHCHECK` và `EXPOSE` trong `apps/planning-service/Dockerfile` vẫn cố định 3003. Chưa rõ Render có dùng `HEALTHCHECK` của Docker không; nếu cần thì làm PR riêng.
   - Hành vi mới: port sai định dạng làm service dừng khi khởi động (trước đây giá trị được truyền thẳng vào `listen()`).
   - Chưa thử trên Render thật.
00. **Phiên 12:**
   - **BE `jwt.strategy` (Planning) đổi lỗi kết nối tới Core thành 401.** Mobile đã giảm rủi ro bằng readiness gate (PR #6), nhưng vẫn còn cửa sổ nhỏ: Core có thể ngủ lại sau lần kiểm tra cuối (TTL readiness 10 phút, Render ngủ sau khoảng 15 phút không có request). Web FE và Admin chưa được rà cho lỗi này. Cần BE PR.
   - UI Mobile luôn ghi "AI tối ưu", kể cả khi dùng fallback (sai sự thật với người dùng).
   - EAS `preview` chưa có biến; publish sẽ bị guard chặn (đúng ý đồ). Metro cache có thể inline giá trị cũ: dùng `--clear-cache`.
   - Credential trong `origin` của 5 clone vẫn còn (kiểm tra lại cuối phiên 13, không in giá trị; phiên 13 luôn che khi in); trong phiên 12, URL có token bị in ra terminal local một lần (không gửi đi đâu). **Cần thu hồi token.**
0. **Phiên 9:**
   - Render free tier ngủ: cold start 28–33 s. Mobile đã xử lý (Task A, chưa merge). Web FE chưa được rà cho trường hợp này.
   - Tính năng AI trên Render hỏng: weather 503, recommended `degraded`. Chưa rõ gốc.
   - Bản EAS Preview hiện tại build từ `.env` local, chưa có biến môi trường trên EAS. Publish tiếp với `--environment preview` khi chưa tạo biến sẽ bị guard chặn (sau khi Task A merge); trên code `main` cũ, bundle sẽ âm thầm trỏ về localhost.
   - Planning bỏ qua `PORT` (Task B): **đã sửa trong BE PR #52 (chưa merge)**.
   - **(Phiên 11) Đã xử lý:** E2E Mobile xanh trên `main` (`6d5b003`). Hai mục (Phiên 10) bên dưới về `AUTH_ENCRYPTION_KEY` trong CI và REST-03 đã được sửa bởi #7. PR mở trước đó (#6) phải cập nhật nhánh mới hết đỏ.
   - **(Phiên 11) Giới hạn của E2E:** PLAN-01 chạy khi không có `ai-service`; Planning có nhánh dự phòng khi AI optimizer lỗi, và test chỉ kiểm tra `stops` là mảng (có thể rỗng). Chưa xác minh nhánh nào đã chạy. Khi cần, siết test hoặc thu log container cả khi pass (cần người dùng quyết định).
   - **(Phiên 10) Job E2E của Mobile CI đỏ với mọi PR:** `e2e-integration.yml` build BE `main`, nhưng `.env.docker.ci` không có `AUTH_ENCRYPTION_KEY` mà Core bắt buộc từ BE #49 (merge 2026-12-04). Core thoát ngay. E2E xanh cuối: 2026-12-03 (run 47192436763). **Đã sửa trong PR #7 (chưa merge).**
   - **(Phiên 10) REST-03 trong `scripts/e2e.sh` lỗi thời:** khẳng định `weather-recommend` trả 200 dù stack CI không có AI; từ BE #51 Core trả 503 đúng nghĩa. Job E2E sẽ tiếp tục đỏ cho tới khi sửa test hoặc thêm AI vào CI. PLAN-01..03, AUTH-05 chưa được chạy lại kể từ 2026-12-03, có thể còn lỗi khác.
   - **(Phiên 10) BE `docker-compose.yml` không truyền `AUTH_ENCRYPTION_KEY` vào `core-service`:** stack Docker local dựng từ BE `main` cũng sẽ không khởi động được. Cần BE PR riêng.
   - Chưa rõ Expo Go có mở được update runtime `1.0.0` không.
   - Cả 5 container `gastrowise-*` đang chạy lúc 05:20 UTC (không phải do Claude).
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
- (Phiên 46) Theo Q175, thứ tự bắt buộc:
  1. Q163: AI deploy `modal_nutrition_app.py`, rồi đặt 2 biến Render Core;
  2. GET Render nutrition 200;
  3. merge FE #19.
  - Q176 (AI thêm danh sách nguyên liệu → BE pass-through → FE bỏ nhãn) chỉ bắt đầu sau khi N4 ổn định trên Production.
- (Phiên 45) Phụ thuộc của N4 và các việc sau:
  - **N4 (FE #19)** phụ thuộc Core N3a (đã merge, đã chạy trên Render) và app AI nutrition (chưa deploy, Q163).
  - **Merge #19** không cần thay đổi BE/AI; chức năng thật trên production cần Q163.
  - **Task danh sách nguyên liệu (Q176):** AI thêm trường → BE pass-through (có thể không cần sửa) → FE bỏ nhãn "không đầy đủ".
  - **N4b Mobile** dùng cùng contract Core.
- (Phiên 38) N2a (engine) chỉ ở AI, không phụ thuộc BE/FE. N2b (API, Modal app riêng) → N3 (BE proxy) → N4 (FE `/ai-nutri`) → Mobile.
- (Phiên 37) N1 chỉ ở AI (dữ liệu + validator). N2 dựng catalog từ `data/nutrition` (AI), sau đó N3 BE proxy, N4 FE, rồi Mobile. Dữ liệu nhóm cân (Q120) là phụ thuộc ngoài code.

- (Phiên 36) N0 chỉ ở AI, không cần BE/FE. B dùng chung `best.pt` với A nhưng pipeline riêng. Khi B có API (N2) thì BE proxy (N3), rồi FE tách `/ai-nutri` (Q142, N4), rồi Mobile (Q141).

- (Phiên 35) AI Nutrition: N0, N1, N2 chỉ ở AI; N3 BE phụ thuộc contract N2; N4 FE phụ thuộc N3; N4b Mobile phụ thuộc N3. Merge theo thứ tự AI → BE → FE/Mobile. Copilot (AI) chuyển sang Nutrition DB mới ở N1.

- (Phiên 33, phần 2) F1 chỉ đổi BE. User FE đọc `data?.data?.picture || data?.picture` rồi `PATCH /auth/profile`: không cần sửa FE. Admin/Mobile chỉ hiển thị `user.picture`. Sau khi deploy, `PUBLIC_GATEWAY_URL` trên Render phải là origin công khai của Core (hoặc gateway), nếu không URL avatar sai.

- (Phiên 32) AI Nutrition N2 cần đổi cùng lúc AI (endpoint mới) → BE (proxy nhiều file, giữ `items`) → FE/Mobile (UI). N0/N1 chỉ ở AI. Gỡ `puppeteer` chỉ ở BE. Thay `react-leaflet` chỉ ở FE.

- (Phiên 31) Admin #8 chỉ dùng API có sẵn từ BE #50/#54 (đã có trên Render Core đang chạy). Không phụ thuộc repo khác.

- (Phiên 30) Ẩn demo phải làm ở **BE** trước (FE không nhận biết được demo vì mapper bỏ `isDemo`). FE #18 chỉ hiện "Chưa có …" khi BE trả trống, nên cần sửa N11 ở BE. Dọn nội dung giả ở FE (favorites, giỏ hàng, đặt bàn, Hero) độc lập với BE. Mobile có thể có các vấn đề tương tự (Q99). Đưa dữ liệu thật phụ thuộc: sao lưu → Atlas chỉ đọc → bộ lọc demo + N11 đã deploy → luồng duyệt trên Admin (M13.3).

- (Phiên 29) Issue #60 cần đổi BE trước, rồi Web (`src/app/(auth)/forgot-password/page.tsx`) và Mobile (`src/app/(auth)/forgot-password.tsx`) vì thông báo lỗi hiện ra cho người dùng. FE #18 phụ thuộc #56 (đã merge cả hai). Mobile Q99 độc lập với BE.
- (Phiên 25) Seed tài khoản demo nằm trong BE, độc lập với repo khác. Kiểm thử UI cần build Admin/FE trỏ về proxy demo (3940/3950). AI cần image `gw-demo-ai` từ AI `main`.
- (Phiên 24, phần 2) BE #54 + #55 đã merge, nên Admin FE PR #7 chỉ còn phụ thuộc vào việc deploy BE `main`. Bộ E2E cần bản gộp nay có thể dựng thẳng từ BE `main`.
- (Phiên 24) Không đổi so với phiên 23.
- (Phiên 23) Không đổi so với phiên 22. Thêm: biểu đồ lộ trình trên Dashboard dùng `GET /itineraries/all` của Planning (BE #54, `itineraries.read`). Khi #54 và #55 cùng merge thì phải sửa spec của #55 (mục 13).
- (Phiên 22) Trang Owner Reviews của Admin FE phụ thuộc cứng BE #55 (chưa merge). Gating còn lại phụ thuộc #54. E2E cần gộp cả hai ở local. Nếu sửa 2 chỗ BE trả dữ liệu giả (mục 13), Admin FE không cần đổi contract: FE đã coi `totalReviews === 0` là rỗng.
- (Phiên 21) BE #55 độc lập với #54: tạo từ `main`, merge chung không xung đột. Phần owner reviews của Admin FE phụ thuộc #55; phần còn lại phụ thuộc #54.
- (Phiên 20) Admin FE RBAC (chưa commit) **phụ thuộc cứng** BE #54: dùng `/admin/restaurants`, `/admin/menu-items`, `/admin/reviews`, `/admin/permissions`, `PATCH /users/:id/permissions` và trường `permissions` trong profile.
- (Phiên 19, phần 2) Admin FE RBAC phụ thuộc contract của BE #54 (`permissions` trong profile, `/admin/*`, `PATCH /users/:id/permissions`). Planning nằm trong cùng PR BE. Web/Mobile/AI không phụ thuộc (đã grep `main`). Nếu Admin FE merge trước BE: profile không có `permissions` và `/admin/*` trả 404, nên Admin FE phải merge sau BE (hoặc fallback có kiểm soát).
- (Phiên 19) FE #17 độc lập, không cần BE mới. Nếu sau này BE thôi mặc định `status: 'open'` (Q58), FE #17 tự ẩn badge cho quán thiếu `status`, không cần sửa FE. Admin và Mobile có card riêng, không bị ảnh hưởng.
- (Phiên 18) Công cụ ảnh (BE) độc lập về build, không đổi code runtime. Web đã cho phép `res.cloudinary.com`; Admin/Mobile chưa rà host ảnh (cần kiểm tra trước `apply`). Thứ tự: biến môi trường → survey → tìm ảnh → upload → dry-run → duyệt → apply → verify → PR.
- (Phiên 17) Docs #8 độc lập. Thứ tự code đề xuất trước khi import: BE mapper (Q35) → AI/Core lọc visibility → BE normalizer OSM → pilot local → staging. AI và BE độc lập về build, nhưng nên merge cả hai trước khi đưa dữ liệu mới lên staging.
- (Phiên 16) Docs #7 chỉ là tài liệu, độc lập. Task Admin "Simulate AI Scan" sửa cùng file `src/app/menu/page.tsx` với Admin #6: làm sau khi #6 merge (hoặc tạo nhánh từ #6 nếu người dùng cho phép). PR validate URL ở BE nên làm sau khi BE #53 merge (cùng `restaurants.service.ts`).
- (Phiên 15) BE #53 và Admin #6 độc lập, merge theo thứ tự nào cũng được. Docs #6 chỉ là tài liệu. Contract `''` đã tương thích với client hiện tại, không cần sửa client trước.
- BE PR (sửa tích hợp) độc lập về build. Nhưng Web FE cần sửa F3/F4 để tận dụng `confidence`/`nutrition` và xử lý 400/503. FE PR nên merge **sau hoặc cùng lúc** với BE PR.
- AI PR ghim dependency phải merge trước khi cập nhật AI #6.
- BE đã lọc hiển thị khi hydrate ID từ AI. Sau khi sửa F7, quán chưa xác minh không lộ ra kể cả khi #6 chưa merge.

- (Phiên 12) PR #6 đã chứa `main`. BE PR `jwt.strategy` (nếu làm) độc lập với #6; gate của Mobile vẫn hữu ích sau khi BE sửa (tránh lỗi do cold start). Biến EAS phải được tạo trước `update:preview`.
- (Phiên 11) #7 đã merge. PR #6 cần cập nhật nhánh từ `main` (`6d5b003`) để E2E chạy với workflow/script mới.
- (Phiên 10) Mobile PR #7 độc lập với PR #6 (khác file). Sau khi #7 merge, chạy lại E2E cho #6 (re-run job hoặc merge `main` vào nhánh, cần người dùng cho phép). Nếu BE sửa `docker-compose.yml` (thêm `AUTH_ENCRYPTION_KEY`), override trong CI vẫn tương thích.
- (Phiên 9) Mobile Task A độc lập với BE. Task B (BE `PORT`) độc lập về build, nhưng người dùng muốn làm sau khi PR Task A được review. Biến môi trường EAS `preview` phải được tạo trước lần `eas update --environment preview` đầu tiên.

## 15. Thứ tự triển khai và merge đề xuất
0. (Phiên 46, theo Q175/Q176 đã quyết định)
   1. Review FE #19 đã xong mức code (phiên 46). Nếu người dùng chọn Q177: sửa R1 + R2 (`[fix]: thien ...`).
   2. Hướng dẫn Q163 đã soạn (`HANDOFF_SESSION_46.md` mục 6); người dùng duyệt và thao tác.
   3. Người dùng làm Q163:
      - tạo secret `gastrowise-ai-nutrition-secrets` với key mới;
      - `modal deploy modal_nutrition_app.py`;
      - đặt `NUTRITION_AI_SERVICE_URL` + `NUTRITION_INTERNAL_AI_KEY` trên Render Core.
   4. Claude GET kiểm: `/api/v1/nutrition/dishes` = 200 và các tiêu chí ở `HANDOFF_SESSION_46.md` mục 6.
   5. Người dùng merge #19 → Vercel tự deploy Production → GET `/ai-nutri` production. Rollback: revert merge commit trên FE `main`.
   6. Sau khi N4 ổn định trên Production: task AI + BE danh sách nguyên liệu (Q176) và/hoặc N4b Mobile; mỗi việc lập kế hoạch, chờ duyệt.
0. (Phiên 45) Thứ tự đề xuất:
   1. Người dùng review FE #19 (sửa nếu có yêu cầu).
   2. Q163: deploy Modal nutrition + đặt 2 biến Render Core → GET `/api/v1/nutrition/dishes` = 200.
   3. Merge FE #19 → Vercel tự deploy Production → kiểm `/ai-nutri` (Q175). Merge trước Q163 cũng an toàn nhưng section sẽ hiện 503.
      - Rollback nếu cần: revert merge commit trên FE `main` (không có migration, không đổi BE/AI).
   4. Sau đó: task AI + BE danh sách nguyên liệu (Q176) và/hoặc N4b Mobile. Mỗi việc lập kế hoạch, chờ duyệt.
0. (Phiên 38) N1 đã merge. Thứ tự tiếp theo:
   - duyệt N2 (Q153) → **N2a engine** (PR riêng);
   - song song, dữ liệu: Q152 (`match_note`), Q154 (proxy), Q150 (unmapped), nhóm cân (Q148/Q149);
   - sau đó N2b API → N3 → N4.
   - Hardening A (Q143) độc lập.
0. (Phiên 37) Review/merge AI #9 → trả lời Q145–Q151 → nhóm cân 5 món (cập nhật `team_recipe`, chạy test) → N2 (AI, Modal app riêng) → N3 → N4. Hardening A (Q143) độc lập, có thể làm bất kỳ lúc nào sau khi được duyệt.

0. (Phiên 36) Review/merge AI #8 → PR hardening A (riêng, có regression test bảo vệ) → chuẩn bị dữ liệu N1 → N1 → N2 (Modal app riêng để đo, Q140). RF-DETR benchmark song song, không thay model khi chưa có số liệu và chưa đánh giá cả A và B.

0. (Phiên 35) F1 xong phần merge/deploy; còn kiểm `PUBLIC_GATEWAY_URL` + upload thử. AI Nutrition (khi được duyệt): N0 → N1 → N2 → N3 → N4 (→ N4b); N5 (dataset) và N6 (benchmark có cân) chạy song song, cần người thật chụp/cân; N7 tuỳ chọn. Việc an toàn dữ liệu (sao lưu F2, ẩn demo + N11, issue #60) vẫn nên làm sớm.

0. (Phiên 33, phần 2) E2E F1 → commit/push/PR BE → người dùng review/merge → Render deploy → kiểm upload thật một lần bằng tài khoản test (không upload hàng loạt). Không phụ thuộc PR khác.

0. (Phiên 32) Ưu tiên an toàn dữ liệu trước: sao lưu (người dùng cấu hình secret) → xác nhận 103 quán + N11 (BE) → issue #60. Song song, khi người dùng duyệt: hoàn tất báo cáo Free-First (chỉ đọc) → AI Nutrition N0 (PR AI riêng) → N1 → N2 (AI → BE → FE/Mobile, theo thứ tự merge đó).

0. (Phiên 31) Không đổi so với phiên 30 bên dưới. Admin #8 đã merge và deploy; không còn PR code nào chờ.

0. (Phiên 30) Thứ tự đề xuất:
   1. Người dùng cấu hình secret sao lưu, chạy backup tay một lần và restore drill.
   2. PR BE issue #60 (Q103).
   3. PR BE ẩn demo + N11 (Q106).
   4. PR FE dọn nội dung giả (Q107–Q109).
   5. Người dùng merge, rồi xác minh Render deploy đúng `main` bằng các phép đo ở mục 17.
   6. Atlas chỉ đọc (Q110) → dry-run `prepare-atlas-transfer.ts` → backup → import 178 quán ở trạng thái quarantine (người dùng duyệt manifest) → duyệt thủ công nhóm A trên Admin.
   7. Khi đủ ngưỡng quán thật, bộ lọc demo có hiệu lực (đã deploy ở bước 3).
   8. Bootstrap super_admin (Q100); AI/Modal; EAS env và channel, rồi `eas update`.

0. (Phiên 29) Thứ tự đề xuất:
   1. Người dùng chốt hướng issue #60 (Q103) → PR BE → PR Web + Mobile (sau khi BE merge hoặc cùng lúc, giữ tương thích).
   2. Song song (chỉ đọc): đọc log workflow sao lưu để tìm nguyên nhân (Q104).
   3. Mobile Q99 (PR Mobile riêng).
   4. Trước deploy: xác minh Render chạy `main` mới (Q4), bootstrap super_admin production (Q100), thu hồi token trong remote (Q6).

00000000000000000. (Phiên 25) Thứ tự đề xuất:
   1. Hoàn tất kiểm thử local (mục 6, phiên 25), rồi PR BE `feat/local-demo-accounts` (không merge).
   2. Nếu F2 xác nhận là lộ dữ liệu: PR BE riêng thêm guard cho `GET /reviews/all` (cần người dùng đồng ý, Q90).
   3. Q87 (spec đỏ) trước mọi PR BE khác, để CI có ý nghĩa.
   4. Chỉ cân nhắc deploy online khi kiểm thử vai và nghiệp vụ đạt, và Render chạy BE `main` mới.
0000000000000000. (Phiên 24, phần 2) Thứ tự đề xuất:
   1. (Tuỳ người dùng, Q87) PR BE sửa `owner-reviews.spec.ts` để `main` xanh.
   2. Đảm bảo BE `main` (`d14aa27` hoặc mới hơn) đã deploy lên Render.
   3. Người dùng review và merge Admin FE PR #7, rồi deploy Admin (Vercel).
   4. Super Admin cấp quyền cho các admin; kiểm tra Portal trên bản deploy.
   5. (Tuỳ chọn, Q81) PR BE cho các điểm bịa số và thiếu chặn.
000000000000000. (Phiên 24) Thứ tự đề xuất:
   1. Người dùng xác nhận Q82, rồi squash, push và mở PR Admin FE (không merge).
   2. Người dùng review BE #54, #55. PR merge sau sửa `owner-reviews.spec.ts` (Q80). (Tuỳ chọn) PR BE riêng cho các điểm ở mục 13 (Q81).
   3. Merge + deploy BE (#54, #55) **trước** Admin FE.
   4. Super Admin cấp quyền cho các admin (không có quyền mặc định).
   5. Merge + deploy Admin FE, rồi kiểm tra trên môi trường deploy.
00000000000000. (Phiên 23) Thứ tự đề xuất:
   1. Chạy nốt E2E (API pha đầy đủ + Edge) cho Admin FE; người dùng xác nhận rồi mới mở PR Admin.
   2. Người dùng review BE #54, #55. PR merge sau sửa `owner-reviews.spec.ts` (mục 13). (Tuỳ chọn) PR BE riêng cho `/reviews/stats`, `/favorites/top`, chặn pin/feature review ẩn, escape `search`.
   3. Merge + deploy BE (#54, #55) **trước** Admin FE.
   4. Super Admin cấp quyền cho các admin.
   5. Merge + deploy Admin FE.
0000000000000. (Phiên 22) Thứ tự đề xuất:
   1. Hoàn tất Admin FE (mục 6, phiên 22) đến E2E + Edge.
   2. Người dùng review BE #54, #55. (Tuỳ chọn) PR BE riêng sửa `/reviews/stats`, `/favorites/top` và chặn pin/feature review ẩn ở #55 hoặc PR sau.
   3. Merge + deploy BE (#54, #55) **trước** Admin FE.
   4. Super Admin cấp quyền cho các admin.
   5. Merge + deploy Admin FE.
   6. PR spec coverage cho `OwnerReviewsController`.
000000000000. (Phiên 21) Thứ tự đề xuất:
   1. Người dùng review BE #54 và #55 (thứ tự nào cũng được).
   2. Hoàn tất Admin FE: test, tích hợp owner reviews, E2E với #54 + #55, mở PR Admin.
   3. Merge và deploy BE #54 + #55 (Core + Planning) **trước** Admin FE.
   4. Super Admin cấp quyền cho các admin hiện có.
   5. Merge và deploy Admin FE.
   6. PR nhỏ bổ sung spec coverage.
00000000000. (Phiên 20) Hoàn tất Admin FE (mục 6, phiên 20) → PR Admin → người dùng review BE #54 và PR Admin → merge và deploy BE #54 (Core + Planning) **trước** → Super Admin cấp quyền cho admin hiện có (dùng dialog mới hoặc API) → merge/deploy Admin FE.
0000000000. (Phiên 19, phần 2) Người dùng review/merge BE #54 → deploy Core + Planning cùng lúc → Super Admin cấp quyền cho admin (API hoặc UI) → Admin FE PR (làm sau khi người dùng cho phép) → merge Admin FE → test Portal theo 4 role. Việc cũ: ảnh đại diện (biến môi trường), Docs #4–#8.
000000000. (Phiên 19) Người dùng review/merge FE #17 (độc lập) → (nếu đồng ý Q58) BE PR bỏ mặc định `status`/giá/giờ trong mapper (Q35) → test thiết bị thật. Song song: task ảnh đại diện khi có biến môi trường; Docs #4–#8; Q37.
00000000. (Phiên 18) Người dùng đặt biến môi trường + xác nhận Render/production → survey Atlas → tìm ảnh (16 quán) → upload Cloudinary → dry-run → người dùng duyệt → apply → verify → push nhánh BE + PR. Việc cũ vẫn chờ: Docs #4–#8 review, câu hỏi 42–51, Q37 (Simulate AI Scan).
0000000. (Phiên 17) Người dùng review Docs #8 + trả lời câu hỏi 42–51 → P0 (a) BE mapper, (b) lọc visibility AI/Core, (c) normalizer OSM → P1 pilot (dry-run `gastro_core_test`) → P2 kiểm chéo Overture/FSQ → P3 xác minh thủ công → P4 staging (backup, dry-run read-only, 5 cổng). Song song, việc cũ: Admin "Simulate AI Scan" (Q37, giờ đã không còn phụ thuộc vì Admin #6 đã merge).
000000. (Phiên 16) Người dùng review/merge BE #53, Admin #6, Docs #5, #6, #7 → task Admin "Simulate AI Scan" → BE validate URL ảnh → (khi được duyệt) gỡ `uploads/avatars/`, metadata nguồn ảnh, CLI import ảnh → upload file sau khi chọn nơi lưu trữ.
00000. (Phiên 15) Người dùng review/merge BE #53, Admin #6 (độc lập), Docs #6 và Docs #5 → (khi có thông tin kết nối) Atlas chỉ đọc → quyết định review giả / Simulate AI Scan / fallback client → (nếu cần) task dọn dữ liệu ảnh Unsplash cũ, có dry-run. Việc cũ: kiểm tra Planning trên Render, BE `jwt.strategy` 503 (câu hỏi 23).
0000. (Phiên 13) Người dùng review/merge BE #52 và Mobile #6 (độc lập, thứ tự nào cũng được) → kiểm tra Planning trên Render sau deploy → BE PR `jwt.strategy` 503 (câu hỏi 23) → biến EAS → publish → test thiết bị → PR nhãn "AI tối ưu".
000. (Phiên 12) Người dùng review/merge Mobile #6 (`2d9dbc8`) → Task B (BE `PORT`) → BE PR `jwt.strategy` 503 (nếu đồng ý) → tạo biến EAS `preview` → `eas update --branch preview --environment preview --clear-cache` → test thiết bị theo checklist (mục 17) → Mobile PR nhãn "AI tối ưu".
00. (Phiên 11) #7 đã merge. Tiếp: cập nhật nhánh PR #6 từ `main` (cần cho phép) → E2E + Quality CI xanh → người dùng review/merge #6 → Task B (BE PR riêng) → biến môi trường EAS + `update:preview` → test thiết bị thật.
0a. (Đã xong phiên 11) Mobile #7 (CI) và quyết định REST-03 → (nếu chọn) PR sửa REST-03 → E2E xanh → merge #7 → chạy lại E2E cho #6 → merge #6.
0. (Phiên 9) Mobile PR Task A, rồi người dùng review, rồi Task B (BE PR riêng). Sau khi Mobile PR merge: tạo biến môi trường EAS, `npm run update:preview`, rồi test thiết bị thật.
1. BE #51: **đã merge**.
2. AI #7: **đã merge**.
3. FE #16 (Phase C): **đã merge**.
4. AI #6: merge `main` vào nhánh, CI xanh. Sau đó PR AI riêng cho F9/F10.

Người dùng tự merge. Rollback: revert merge commit; không có migration.

## 16. Tuyệt đối không
- (Phiên 46)
  - Không merge #19 khi Q163 chưa xong hoặc Render nutrition chưa 200 (Q175); việc merge luôn do người dùng làm.
  - Không mở rộng N4 sang danh sách nguyên liệu đầy đủ (Q176).
  - Không tự deploy Modal, không đặt biến Render; key nutrition không được in ra hay ghi vào Git/tài liệu.
  - Không xoá commit chỉ có ở local (`75760b9`, `f8400e2`), không đổi trạng thái Docs PR.
- (Phiên 45)
  - **Client Nutrition:** không dùng `axiosClient`/`axios.ts` (interceptor 401 → `/login`); không thêm `Authorization`; không đổi timeout chung.
  - **Dữ liệu:**
    - không tự tính kcal/macros, không đổi `null` thành `0`;
    - không nhân FNDDS theo khẩu phần; không đưa số tham chiếu vào panel chính thức;
    - không bỏ nhãn "(không đầy đủ)", không tự bổ sung nguyên liệu;
    - không dùng payload `SYNTHETIC_*` ngoài test.
  - **Nghiệp vụ A:** không sửa luồng ảnh/card dinh dưỡng A trong `ai-nutri/page.tsx` (Q171).
  - **Quy trình:** không merge #19 thay người dùng.
- (Phiên 40) Không mount `/nutrition` vào `main.py`/`modal_app.py`. Không đổi `team_weighed_recipes` sang `verified` khi chưa có Q151/Q156. Không nhận công thức/gram/cờ license từ client. Không deploy Modal app nutrition khi chưa có Q157.
- (Phiên 38) Không coi nguồn có license là đủ điều kiện dinh dưỡng. Không nới `RECIPE_ELIGIBLE_MATCHES` (proxy/unmapped). Không tự viết `match_note` khi chưa có Q152. Không map tham chiếu FNDDS thành `recipe_derived` hay `available` khi chưa có Q146. Không làm N2 khi chưa được duyệt.
- (Phiên 37) Không gõ tay số dinh dưỡng vào `data/nutrition/` (chỉ qua `fdc_extract --fill`). Không chép số từ Bảng thành phần thực phẩm Việt Nam/cổng Viện Dinh dưỡng khi chưa có Q145; không dùng PDF trên trang bên thứ ba; không scrape. Không điền gram công thức khi nhóm chưa cân. Không gắn `app.nutrition.dataset` vào catalog/route trước N2 được duyệt. Không commit bản dump FDC. Không nối lệnh test và commit bằng `;` (dùng `&&`).

- (Phiên 36) Không sửa hành vi/response `/predict-food`, `best.pt` hay pipeline A trong các PR AI Nutrition. Không gắn `app/nutrition` vào endpoint của A. Không regenerate golden fixture nếu chưa có thay đổi model được duyệt. Không cài `rfdetr` vào requirements. Không chạy `ultralytics val` trực tiếp trên `datasets/` của repo (ghi đè `labels.cache` đang được track): dùng bản sao.

- (Phiên 35) Không code AI Nutrition trước khi người dùng duyệt kế hoạch. Không tạo kcal/gram mặc định hay "ước lượng" không có nguồn. Không tải Nutrition5k (181 GB) hay FoodSeg103 vào repo. Không deploy app Modal mới hay đổi app production khi chưa có Q140. Không upload thử avatar trên production khi chưa được phép. Không xoá nhánh `feat/avatar-gridfs-storage`/worktree `wt-be-avatar-storage` khi chưa hỏi.

- (Phiên 33, phần 2) Không đổi phương án lưu avatar (Cloudinary, dịch vụ trả phí) khi chưa được duyệt. Không upload thử hàng loạt lên production; không xoá/sửa avatar cũ hay file trong `uploads/avatars/` (đã track trong git) khi chưa có Q135. Không xoá worktree `wt-be-avatar-storage` trước khi code được push. Không đụng container `gastrowise-*` đang chạy (không phải của các phiên này). Không in giá trị trong `core.env` (script tự tạo secret ngẫu nhiên và xoá khi thoát).

- (Phiên 32) Không làm lại audit AI Nutrition hay phần quét lockfile/license của Free-First. Không unpickle file `.pt` lạ ngoài ultralytics; không commit `datasets/*/labels.cache`. Không thay YOLO/Leaflet/hosting trước khi người dùng duyệt báo cáo. Không thêm dịch vụ trả phí làm dependency bắt buộc. Không đưa số liệu dinh dưỡng không có nguồn vào sản phẩm. Không nhập dữ liệu Bảng thành phần thực phẩm VN khi chưa có quyền dùng (Q119).

- (Phiên 31) Không làm lại bulk approval (Admin #8 đã merge). Không thêm bulk API khi chưa có lý do mới (endpoint đơn đã đủ). Không xoá nhánh `feat/bulk-restaurant-approval` hay worktree `wt-admin-bulk-approval` khi người dùng chưa cho phép (Q116). Không dùng bulk approval trên production để duyệt quán Cluster01 thay cho duyệt thủ công.

- (Phiên 30) Không chạy `seed:demo`, `import-cluster01-*`, `prepare-atlas-transfer --apply` hay bất kỳ lệnh ghi nào vào Atlas/production khi chưa được cho phép rõ ràng. Không duyệt quán hàng loạt tự động. Không xoá dữ liệu demo trong DB (chỉ lọc ở API). Không "biến" demo thành thật bằng cách đổi tên hay bỏ nhãn. Không import review Foody thành review native. Không chạy hay trigger workflow sao lưu, không trigger deploy (Render, Vercel, Modal, EAS). Không thử đăng nhập trên production. Không in URL `origin` (có token) hay giá trị secret; lọc giá trị khi chạy `eas env:list`. Không đọc `.env` để lấy thông tin kết nối Atlas.

- (Phiên 29) Không làm lại Q87/Q96/#56/#57/FE #18 (đã merge). Không mở lại #61. Không xoá nhánh remote đã merge hay worktree khi người dùng chưa cho phép. Không xoá `wt-be-avatar-normalization` (`75760b9` chỉ ở local). Không bắt đầu task khi chưa `gh pr list` lại (có thể có phiên Claude khác chạy song song). Không chạy `git remote -v`; push qua `https://github.com/<owner>/<repo>.git`. Không in `~/.config/gastrowise/demo-password.env`.
- (Phiên 25) Không chạy `seed:demo-accounts` hay `seed.sh` nhắm vào Atlas, Render hoặc DB không phải loopback (guard đã chặn; không nới guard). Không in hay commit `.local-demo/env.sh`, mật khẩu demo, token. Không dùng port 8080 hay container `gastrowise-*` cho stack demo. Không làm lại khảo sát auth/bootstrap, code seed hay build worktree (đã xong). Không sửa kỳ vọng bảo mật trong `api_test.py` cho khớp lỗi. Không push hay mở PR BE khi người dùng chưa đồng ý (Q88).
- (Phiên 24, phần 2) Không merge Admin FE PR #7. Không force push nhánh `feat/granular-admin-permissions` (đã có PR). Không làm lại việc gộp commit hay đối chiếu contract (đã xong). Không sửa BE `main` hay spec của #55 khi chưa có Q87.
- (Phiên 24) Không chạy lại hay viết lại E2E khi code và head BE không đổi (đã đạt: API 46/46, Edge 63/63). Không push hay mở PR Admin FE khi người dùng chưa xác nhận Q82. Không `git add .` khi commit (chỉ 17 mục ở mục 7). Không commit thư mục `.temp/`. Không xoá `wt-be-e2e-rbac-owner` khi chưa có Q83.
- (Phiên 23) Không làm lại trang `/owner-reviews`, `insights.ts`, `MetricState.tsx`, việc viết lại Dashboard/AI Insights và các test của phiên 23 (đã xong, 169/169). Không push hay mở PR Admin FE khi E2E pha đầy đủ và Edge chưa đạt, hoặc chưa có xác nhận của người dùng. Không sửa BE (kể cả spec đỏ của #55) trong task Admin. Không push hay xoá `wt-be-e2e-rbac-owner` khi chưa xong E2E. Không ghi token hay secret E2E ra file ngoài `env.sh` (quyền 600, xoá sau khi chạy).
- (Phiên 22) Không làm lại 4 file test helper và phần rà soát gating (đã xong). Không push Admin FE khi trang `/owner-reviews` chưa có, test chưa xanh hoặc E2E/Edge chưa đạt. Không sửa repo BE trong task Admin (ghi nhận thành task BE riêng). Không thay số giả bằng 0. Không tự tạo review hay dữ liệu mẫu để test đạt. Không đọc `.env`, không đụng DB.
- (Phiên 21) Không merge BE #54, #55. Không sửa #54 từ task owner reviews. Không push code Admin FE khi test, E2E hay giao diện chưa đạt. Không xoá `wt-admin-rbac`, `wt-be-owner-reviews`. Không tích hợp Owner Reviews vào Admin FE trước khi người dùng chấp nhận contract #55. Không dùng endpoint công khai (`/reviews/all`, `/reviews/stats`, `/favorites/top`) trong Portal để vượt quyền.
- (Phiên 20) Không xoá worktree `wt-admin-rbac`, không `git checkout .`/`reset`/`stash` trong đó (code chưa commit). Không push hay mở PR Admin FE khi test/build chưa pass. Không giả lập response permission/API để test pass. Không sửa BE #54 từ task Admin FE.
- (Phiên 19, phần 2) Không merge BE #54. Không làm lại audit hay phần BE RBAC (đã xong, chờ review). Không cấp permission mặc định cho admin, không viết hay chạy script cấp quyền trên DB thật khi chưa được phép. Không dùng API public thay cho kiểm tra quyền quản trị. Không cho admin gán role admin/super_admin. Không `npm run lint` ở BE (có `--fix`); dùng `npx eslint`. Không `git add .` trong `wt-be-rbac`/`wt-admin-rbac` (symlink `node_modules`; `.temp/` có script E2E).
- (Phiên 19) Không merge FE #17. Không làm lại redesign card (đã xong, chờ review). Không suy ra `status: 'open'` ở client khi dữ liệu thiếu. Không `git add .` trong `wt-fe-card-redesign` (symlink `node_modules`). Không commit trang preview tạm. Không chạy backend hay đụng `gastrowise-*` để test UI.
- (Phiên 18) Không ghi Atlas khi chưa có dry-run được người dùng duyệt; không dùng URI trong `.env` hay credential nào ngoài `ATLAS_READONLY_URI`/`ATLAS_WRITE_URI` do người dùng đặt. Không thay ảnh của 157 quán ngoài phạm vi. Không dùng ảnh Wikimedia CC BY/BY-SA, ảnh không rõ giấy phép, hay ảnh từ ShopeeFood/Google. Không dùng một ảnh cho nhiều quán. Không thêm trường mới vào document. Không làm lại khảo sát 178 ảnh (kết quả ở session log phiên 18). Không chạy `docker compose` hay đụng `gastrowise-*`; E2E dùng container riêng `gw-avatar-e2e-mongo`.
- (Phiên 17) **Không chạy `git remote -v`** hay bất kỳ lệnh nào in URL remote (đã làm lộ token một lần ở phiên 17).
- (Phiên 17) Không bắt đầu ingestion/import, không ghi `gastro_core_test` khi chưa được phép. Không đổi `status` của 178 quán Cluster01. Không commit dữ liệu thô (để trong `.temp/` của BE, đã gitignore). Không gọi Overpass công khai lặp lại hoặc tự động. Không dùng ShopeeFood, Google Places hay `crawl_shopeefood.py` để thu thập. Không làm lại audit dataset (kết quả ở Docs #8).
- (Phiên 16) Không làm lại audit upload/import ảnh (kết quả ở Docs #7). Không tự chọn nhà cung cấp lưu trữ, không thêm dịch vụ trả phí, không tự tìm ảnh trên Internet để gắn cho quán/món. Không rewrite lịch sử Git BE để gỡ avatar khi chưa được phép.
- (Phiên 15) Không làm `images[]`, không backfill 178 quán khi chưa có yêu cầu gallery. Không làm lại audit ảnh (kết quả ở Docs #6). Không đưa lại ảnh picsum/Unsplash vào API hay DB.
- (Phiên 15) Không kết nối Atlas bằng credential nào khác ngoài DB user chỉ đọc do người dùng cấp. Không đọc `.env` để tìm credential. Không ghi, không migration, không `updateMany`.
- (Phiên 15) Không in remote URL của `origin`, kể cả bản đã che (auto mode từng chặn); fetch/push qua `https://github.com/<owner>/<repo>.git`.
- Không merge PR. Không push thẳng `main`. Không deploy production.
- Không kết nối MongoDB Atlas hoặc production. Không migration, import hay xoá dữ liệu thật.
- Không đụng container `gastrowise-*` (không restart, không rebuild) nếu người dùng chưa cho phép.
- Không chuyển nhánh các clone chính; dùng worktree.
- Không tắt test, guard, validation. Không ghi PASS khi chưa chạy.
- Không ghi secret vào tài liệu, log hay commit.
- Không làm lại phần audit phiên 5 (mục 5.1), M13.3 (#5, #50), hay M13.0.
- Không gọi backend deploy khi chưa có quyền rõ ràng (đã bị từ chối một lần). Phiên 9: người dùng cho phép **audit chỉ đọc** 2 host Render `gastrowise-core` và `gastrowise-planning` (GET/OPTIONS, không token, không ghi). Vẫn chưa được probe Modal.
- Không tạo biến môi trường EAS, không chạy `eas update`/`eas build`, không đổi runtimeVersion hay cấu hình Render nếu người dùng chưa cho phép.
- (Phiên 13) Không làm lại Task B (PR #52). Không đặt `PLANNING_SERVICE_PORT` trên Render.
- Không làm lại audit Mobile ↔ Render hay Task A (phiên 9).
- (Phiên 12) Không làm lại phần merge `main`, readiness gate, guard Metro, log solver của PR #6. Không nới lỏng xử lý 401 ở Mobile (không phân biệt được 401 "bị khoá" với 401 "Core ngủ"). Không sửa BE trong PR #6. Không đưa guard EAS về `app.config.js`.
- (Phiên 11) Không làm lại REST-03 / PR #7 (đã merge). Không đổi REST-03 sang chấp nhận 200 khi stack không có AI.
- (Phiên 10) Không tạo lại PR #6/#7; không sửa REST-03 hay thêm AI vào CI khi người dùng chưa chọn hướng; không sửa Backend để né validation `AUTH_ENCRYPTION_KEY`.
- (Phiên 10) Không chạy `docker compose up` từ BE trên máy local: tên container `gastrowise-*` cố định sẽ đụng stack của người dùng. Chỉ dùng `docker compose config` hoặc đổi tên/project trong bản sao riêng nếu được phép.

## 17. Phiên tiếp theo
**Bắt đầu nhanh (phiên 55, mới nhất):** dùng mục "Prompt khôi phục Session 55" ở cuối `HANDOFF_SESSION_54.md`.

**Bắt đầu nhanh (phiên 54):** dùng mục "Prompt khôi phục Session 54" ở cuối `HANDOFF_SESSION_53.md`.

**Bắt đầu nhanh (phiên 53):** dùng mục "Prompt khôi phục Session 53" ở cuối `HANDOFF_SESSION_52.md`.

**Bắt đầu nhanh (phiên 52, theo phiên 51):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_51.md`** (mục 2: câu hỏi; mục 3: việc còn lại; mục 6: lệnh kiểm và prompt khôi phục) và báo cáo `docs/audit/2026-12-14-restaurant-management-audit.md`.
2. Kiểm GitHub (chỉ GET). `main` lúc bàn giao: BE `9b494df`, AI `c0d8124`, FE `9f326d4`, Admin `17b95ab`, Mobile `5019d76`, Docs `78bd74b`; không PR code nào mở.
3. Lấy quyết định Q184–Q190, Q106, Q112; báo cáo kế hoạch chi tiết; triển khai theo báo cáo mục 8 (mỗi PR một repo, không merge, E2E chỉ trên Mongo local tạm).

**Bắt đầu nhanh (phiên 51, mới nhất, theo phiên 50):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_50.md`** (mục 3 là việc còn lại, mục 6 có lệnh kiểm, công thức E2E và prompt khôi phục) và log `docs/session-logs/2026-12-14-SESSION-50-ADMIN-LOGIN-UI.md`.
2. Kiểm Admin PR #9 (head `3331b7a`): đã có review hoặc đã merge chưa; CI. `main` lúc bàn giao: BE `9b494df`, AI `c0d8124`, FE `9f326d4`, Admin `edd6714`, Mobile `5019d76`, Docs `78bd74b`.
3. Có góp ý → sửa trên `feat/admin-login-ui-polish` (`[fix]: thien ...`, không force push). Đã merge → GET-kiểm Production `/login`; người dùng thử trên Edge bằng tài khoản demo admin.
4. Còn mở: GET-kiểm `/profile/taste-dna`, Q183, tuỳ chọn C, D5 Nutrition → D4 → audit Planning.

**Bắt đầu nhanh (phiên 50, mới nhất, theo phiên 49):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_49.md`** (mục 3 là việc còn lại, mục 6 có lệnh kiểm và prompt khôi phục) và báo cáo `docs/session-logs/2026-12-14-SESSION-49-TASTE-DNA-WEB.md`.
2. Kiểm FE PR #20 (head `237ec6f`): đã có review hoặc đã merge chưa; CI. Các `main` lúc bàn giao: BE `9b494df`, AI `c0d8124`, FE `60f2bc8`, Admin `edd6714`, Mobile `5019d76`, Docs `78bd74b`.
3. Có góp ý → sửa trên nhánh #20 (`[fix]: thien ...`, không force push). Đã merge → GET-kiểm Production `/profile/taste-dna`; người dùng thử bằng tài khoản demo.
4. Còn mở: Q183, tuỳ chọn C, D5 Nutrition → D4 → audit Planning.

**Bắt đầu nhanh (phiên 49, theo phiên 48):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_48.md`** (đọc độc lập được; mục 5 là việc còn lại, mục 7 có lệnh kiểm và prompt khôi phục), cùng `docs/audit/2026-12-14-web-taste-dna-navigation-audit.md`.
2. Kiểm GitHub 6 repo. Lúc bàn giao phiên 48: BE `9b494df`, AI `c0d8124`, FE `60f2bc8`, Admin `edd6714`, Mobile `5019d76`, Docs `78bd74b` (PR #9 mở).
3. Hỏi người dùng Q182 (đề xuất B) và Q183. Nếu Q182 = B: 1 PR FE `[fix]: thien ...` theo báo cáo audit mục 7B và 8; không merge.
4. Song song: D5 giao diện Nutrition (người dùng bấm 9 bước trên Production) → GET-kiểm → D4 → audit Smart Food Planning (không code).

**Bắt đầu nhanh (phiên 48, theo phiên 47):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_47.md`**. File đọc độc lập được: mục 4 là kết quả D5, mục 5 là kịch bản giao diện, mục 12 có lệnh kiểm và prompt khôi phục.
2. Kiểm:
   - GitHub 6 repo (phiên 47: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `78bd74b`);
   - FE #19 (head `4b95d7a`): đã merge chưa;
   - Render nutrition (phiên 47: 200, chỉ GET);
   - Modal `GET /`.
3. Hỏi người dùng Q180 (đề xuất merge #19 rồi kiểm trên Production) và Q181. Sau khi người dùng bấm theo mục 5: GET-kiểm, kết luận D5, rồi làm D4. Chỉ sau đó mới audit Smart Food Planning (không code).
4. Không làm lại: Q177, Q163, D5 phần API. Không POST portion vào production.

**Bắt đầu nhanh (phiên 47, mới nhất, theo phiên 46):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_46.md`** (tự đủ; mục 6 hướng dẫn Q163, mục 12 lệnh kiểm, task và prompt khôi phục).
2. Kiểm: GitHub 6 repo (phiên 46: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`); FE PR #19 (head `28052e0`); Docs #5 head; Render nutrition (503/200, chỉ GET).
3. Hỏi người dùng Q177 (sửa R1 + R2) và Q163 đã làm chưa; làm theo `HANDOFF_SESSION_46.md` mục 12.2.

**Bắt đầu nhanh (phiên 46, theo phiên 45):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_45.md`** (tự đủ; mục 12 có lệnh kiểm, task tiếp theo và prompt khôi phục).
2. Kiểm:
   - GitHub 6 repo (phiên 45: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`);
   - FE PR #19 (head `28052e0`): mở hay đã merge, có review không;
   - Render nutrition (503/200, chỉ GET).
3. Làm theo trạng thái #19:
   - **Có review:** sửa trên `feat/ai-nutrition-n4-ui` (worktree `wt-fe-ai-nutrition-n4`):
     - chạy lại lint/type-check/test/build (+E2E nếu đổi luồng UI);
     - commit `[fix]: thien ...`, push URL sạch.
   - **Đã merge:** kiểm Vercel Production, đồng bộ Docs.
   - **Còn lại:** chờ Q163/Q175/Q176.
4. Không làm lại: N0–N3a, Q161, code N4, quyết định Q162/Q164/Q165/Q169/Q170–Q174.

**Bắt đầu nhanh (phiên 45, theo phiên 44):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_44.md`** (tự đủ; mục 11 có lệnh kiểm và prompt khôi phục).
2. Kiểm GitHub 6 repo (phiên 44: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`), có FE PR/nhánh `feat/ai-nutrition-n4-ui` chưa, Render nutrition (503/200, chỉ GET).
3. Nếu người dùng đã duyệt kế hoạch N4 + trả lời Q170–Q174: làm theo `HANDOFF_SESSION_44.md` mục 6.6. Nếu chưa: báo cáo và chờ.
4. Không làm lại: N0–N3a, Q161, quyết định Q162/Q164/Q165/Q169.

**Bắt đầu nhanh (phiên 44, theo phiên 43):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_43.md`** (tự đủ; mục 14 có lệnh kiểm và prompt khôi phục).
2. Kiểm GitHub: `main` 6 repo (phiên 43: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`), PR mở (code: không), issue #60, sao lưu, Render `/api/v1/nutrition/dishes` (404/503/200). Không in URL remote.
3. Báo cáo khôi phục, chờ người dùng xác nhận.
4. Nếu Render đã deploy: xác minh Q161 theo `HANDOFF_SESSION_42.md` mục 8 (chỉ GET, người dùng gửi log).
5. Nếu duyệt N4 (Q169): worktree mới từ FE `main`, lập kế hoạch trước khi code (`HANDOFF_SESSION_43.md` mục 14 bước 6).
6. Không làm lại: Q161, N0–N3a, F1, quyết định Q162/Q164/Q165.

**Bắt đầu nhanh (phiên 39, mới nhất, theo phiên 38):**
1. Đọc **`docs/development/handoffs/HANDOFF_SESSION_38.md`** (tự đủ), rồi tới mục 18 của file này.
2. Kiểm GitHub (`HANDOFF_SESSION_38.md` mục 9): `main` 6 repo (phiên 38: AI `3848d77`, BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`), PR mở, issue #60, sao lưu, Render. Không in URL remote.
3. Báo cáo khôi phục, chờ người dùng xác nhận.
4. Nếu duyệt **N2a**: làm theo `HANDOFF_SESSION_38.md` mục 7.2–7.3 (worktree `wt-ai-nutrition-n2` từ AI `main`).
5. Không làm lại: mục 8 của log phiên 38 và các mục "không làm lại" cũ.

**Bắt đầu nhanh (phiên 38, mới nhất, theo phiên 37):**
1. Đọc đầu file, mục 5.35, `docs/session-logs/2026-12-12-AI-NUTRITION-N1.md`. Ở repo AI (nhánh N1 hoặc `main` nếu đã merge): `docs/ai/NUTRITION_N1_DATASET.md`, `data/nutrition/README.md`, `app/nutrition/dataset.py`.
2. `gh` (GitHub thắng file này): [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) (CI, review, merged?), `main` 6 repo (phiên 37: AI `deebfea`, BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`), PR mới, issue #60, run sao lưu. Không in URL remote.
3. Nếu #9 có review: sửa trên nhánh `feat/ai-nutrition-n1-dataset` (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n1`, không force push). Test như mục 10 (phiên 37). Nếu đổi mapping/số: tải lại dump FDC (URL + SHA-256 trong `sources.json`, web-fetch, giải nén ngoài repo trong scratchpad), chạy `fdc_extract --fill` rồi `--check`.
4. Chỉ làm khi người dùng duyệt:
   - **(a) N2** (cần Q146, Q147, Q149 và ít nhất một món đã cân): bộ tính công thức → `NutritionLookupResult`, S/M/L/gram/số đơn vị, catalog từ món `dish_readiness()==[]`; worktree mới từ AI `main` sau khi #9 merge.
   - **(b) Nhập công thức nhóm đã cân:** chỉ khi người dùng cung cấp số đo (người cân, ngày, cân).
   - **(c) PR hardening A (Q143)** như mục 4a của "Bắt đầu nhanh (phiên 37)" bên dưới.
5. Không làm lại: mục 8 của log phiên 37.

**Bắt đầu nhanh (phiên 37, mới nhất, theo phiên 36):**
1. Đọc đầu file, mục 5.34, `docs/session-logs/2026-12-12-AI-NUTRITION-N0.md`. Ở repo AI, đọc `docs/ai/AI_NUTRITION_N0.md` và `docs/ai/NUTRITION_DATA_AUDIT.md`.
2. `gh` (GitHub thắng file này): [AI PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/8) (CI, review, merged?), `main` 6 repo, PR mới, issue #60, run sao lưu. Không in URL remote.
3. Nếu #8 có review: sửa trên nhánh `feat/ai-nutrition-n0-foundation` (worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n0`, không force push).
   - Test:
     ```
     MONGODB_URI=mongodb://127.0.0.1:1/x MONGODB_DB_NAME=x MONGODB_COLLECTION_NAME=restaurants INTERNAL_AI_KEY=k \
       <clone AI>/.venv/bin/python -m unittest discover -s tests -p 'test_*.py'
     ```
     cộng `evaluation/tests` và 3 file test gốc.
4. Chỉ làm khi người dùng duyệt:
   - **(a) PR hardening A:** worktree mới từ AI `main`. Đổi ảnh hỏng thành 400 (Core đã map 400), `run_in_threadpool` + `threading.Lock` quanh model, `YOLO_AUTOINSTALL=False` trong env Modal. Cập nhật đúng test `test_unreadable_image_currently_returns_500` và giữ mọi test A khác.
   - **(b) Chuẩn bị dữ liệu N1:** chỉ tài liệu/dữ liệu, không code calculator.
   - **(c) RF-DETR trên Modal app riêng:** cần giới hạn chi phí.
5. Không làm lại: mục 9 của log phiên 36.

**Bắt đầu nhanh (phiên 36, mới nhất, theo phiên 35):**
1. Đọc đầu file, mục 5.33, `docs/session-logs/2026-12-12-AI-NUTRITION-ANALYSIS-PLAN.md`, `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md` (mục 5, 8, 10, 12) và audit phiên 32 `docs/audit/2026-12-12-ai-nutrition-engine-audit.md`.
2. `gh` (GitHub thắng file này): `main` 6 repo (phiên 35: BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`), PR mới, issue #60, run sao lưu. **Chạy lại `gh pr list` ngay trước khi code.** Không in URL remote.
3. Render: `GET /api/v1/media/avatars/bad-id` phải 400 (có #62). Hỏi người dùng đã kiểm `PUBLIC_GATEWAY_URL` chưa; chỉ upload thử 1 lần bằng tài khoản test khi được phép.
4. Nếu người dùng duyệt **N0** (cần Q121, nên có Q136):
   - kiểm AI `main` còn `9932854`; tạo worktree `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n0` (đường dẫn tuyệt đối) từ AI `main`, nhánh `fix/ai-nutrition-honest-fallback`;
   - làm theo báo cáo mục 10 N0: bỏ mặc định 450 kcal → `null`; ảnh hỏng → 400, không lộ `str(e)`; `run_in_threadpool`; ngưỡng theo từng box; bỏ trùng khác lớp; sửa `docs/ai/FOOD_RECOGNITION.md`; script benchmark; ignore `datasets/` và `yolo11m.pt` trong `modal_app.py`;
   - test: `pytest tests/`, ruff như `ai-ci.yml`, benchmark ra lại mAP50 0.764 / mAP50-95 0.437 bằng `.venv` của clone AI (output ra scratchpad, xoá `labels.cache` nếu bị tạo trong repo);
   - commit `[fix]: thien ...`, push qua URL sạch, PR, không merge, không deploy Modal.
5. N1 cần thêm Q119/Q120 (nguồn số liệu, người cân công thức); không tự điền số công thức.
6. Không làm lại: audit phiên 32/35, đo RAM/độ trễ CPU Mac, xác minh license đã ghi, F1.

**Bắt đầu nhanh (phiên 35, mới nhất, theo phiên 34):**
1. Đọc đầu file, mục 5.32 và `docs/session-logs/2026-12-12-F1-AVATAR-GRIDFS-E2E-PR.md`.
2. `gh`: trạng thái [BE PR #62](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/62) (CI, review, merged?), `main` 6 repo, PR mới, issue #60, run sao lưu.
3. Nếu #62 đã merge: chờ người dùng xác nhận Render deploy + `PUBLIC_GATEWAY_URL`; sau đó (nếu được phép) upload thử 1 lần bằng tài khoản test và GET lại URL. Không upload hàng loạt, không sửa avatar cũ. Có thể đề xuất xoá nhánh/worktree `wt-be-avatar-storage` (hỏi trước).
4. Nếu CI đỏ hoặc có review: sửa trên nhánh `feat/avatar-gridfs-storage` (không force push), chạy lại E2E `s34/run-e2e.sh <worktree>`.
5. Task tiếp theo chỉ khi người dùng duyệt: F2 (sao lưu B2, Q128), F3+F4, F5, F6; Q134/Q135 cho avatar.

**Bắt đầu nhanh (phiên 34, mới nhất, theo phiên 33 phần 2): hoàn tất F1.**
1. Đọc đầu file, mục 5.31, 8, 10, 13 và `docs/session-logs/2026-12-12-FREE-FIRST-AUDIT-COMPLETE.md` mục 5.
2. `gh`: `main` BE vẫn `d8d3811`? Có ai tạo nhánh/PR avatar chưa (`gh pr list -R maanxx/KLTN-123-GastroWise-BE`)? Nếu `main` đổi, merge `main` vào nhánh (không rebase/force) và chạy lại test.
3. Mở `/Users/thin/Developer/Gastrowise/wt-be-avatar-storage` (nhánh `feat/avatar-gridfs-storage`). `git status` phải thấy đúng 5 file sửa + 3 file mới như mục 7. Nếu mất: `git apply .temp/avatar-gridfs-wip/s33/tracked.patch && tar xzf .temp/avatar-gridfs-wip/s33/untracked.tgz`.
4. Chạy lại nhanh: `npx jest apps/core-service/src/auth/avatar.controller.spec.ts` (21/21), `npx tsc -p tsconfig.build.json --noEmit`, `npm run build:all`.
5. E2E: chép `.temp/avatar-gridfs-wip/s33/run-e2e.sh` ra scratchpad, thêm vào khối `core.env` các dòng `GOOGLE_CLIENT_ID=e2e-dummy`, `GOOGLE_CLIENT_SECRET=e2e-dummy`, `BACKEND_URL=http://127.0.0.1:3961` (giá trị giả; tên biến đã kiểm trong `google.strategy.ts`), chạy `run-e2e.sh <worktree>`; nếu core vẫn không lên, đọc `core.log` (lọc dòng có secret) để thêm biến bắt buộc khác. Mục tiêu: `RESULT ... fail=0` (gồm restart core, DB tắt/bật, không chunk mồ côi, không ghi file ra đĩa). Script tự xoá container và `core.env`.
6. Nếu đạt: `git add` từng file trong mục 7 (không `git add .`), commit `[feat]: thien store user avatars in mongodb gridfs`, push qua `https://github.com/maanxx/KLTN-123-GastroWise-BE.git` nhánh `feat/avatar-gridfs-storage`, mở PR vào `main` (đã được duyệt), ghi rõ API mới, collection mới, rủi ro dung lượng; xem CI. Không merge, không deploy.
7. Cập nhật mục 5.31, 10, 11, 12 của file này.

**Bắt đầu nhanh (phiên 34, mới nhất, theo phiên 33):**
1. Đọc file này (đầu file, mục 5.30, 6, 18) và `docs/audit/2026-12-12-free-first-technology-audit.md` (mục 4–7).
2. Kiểm tra bằng `gh` như phiên 33 (`main` 6 repo không đổi; PR mới; issue #60; run sao lưu). **Chạy lại `gh pr list` ngay trước khi code.** Không in URL remote.
3. Đo Render: review probe (phải là 404), `total` quán, số "(Demo)" (dùng `limit=50`, tối đa 100), `degraded`.
4. Chỉ code khi người dùng duyệt task cụ thể. Gợi ý thứ tự: F2 (người dùng đặt secret B2) → F1 → F3+F4 → F5 → F6. Mỗi task một worktree `/Users/thin/Developer/Gastrowise/wt-<repo>-<task>` từ `main` mới nhất, một PR, commit `[feat]: thien ...` hoặc `[fix]: thien ...`, không merge, không deploy. Kiểm thử theo mục 7 của báo cáo.
5. Không làm lại audit Free-First và audit AI Nutrition.

**Bắt đầu nhanh (phiên 33, mới nhất, theo phiên 32):**
1. Đọc file này (đầu file, mục 5.29, 6, 13, 17, 18), `docs/session-logs/2026-12-12-AI-NUTRITION-FREE-STACK-AUDIT.md` và `docs/audit/2026-12-12-ai-nutrition-engine-audit.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này): `main` 6 repo (phiên 32: BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`), PR mới, issue #60, run sao lưu gần nhất. **Chạy lại `gh pr list` ngay trước khi code.** Không in URL remote.
3. Đo lại Render: review probe (200 = bản cũ, 404 = có #56), `total` quán, số "(Demo)", `degraded`.
4. Hỏi người dùng muốn làm gì tiếp:
   - **(a) Hoàn tất Free-First audit (chỉ đọc):** chỉ làm phần "Chưa làm" ở log mục 3 (tra điều khoản dịch vụ, xem repo Docs), rồi viết báo cáo 7 mục vào `docs/audit/2026-12-12-free-first-technology-audit.md` (hoặc theo ngày mới) trên nhánh Docs; chờ duyệt.
   - **(b) AI Nutrition N0** (khi có Q121): worktree mới `/Users/thin/Developer/Gastrowise/wt-ai-nutrition-n0` từ AI `main`, nhánh `fix/ai-nutrition-honest-fallback`; bỏ mặc định 450 kcal (trả `null`), ảnh hỏng → 400 không lộ `str(e)`, `run_in_threadpool`, sửa `docs/ai/FOOD_RECOGNITION.md`, script benchmark (mốc test mAP50 0.764 / mAP50-95 0.437). Test: `pytest tests/`, `ruff check --select E9,F63,F7,F82 ...` như `ai-ci.yml`. Commit `[feat]: thien ...`, PR không merge.
   - **(c) Việc deploy còn treo** (phiên 30/31): sao lưu, ẩn demo + N11 (giờ cấp bách hơn vì có 103 quán thật), issue #60.
5. Môi trường: `.venv` trong `KLTN-123-GastroWise-AI` có ultralytics 8.4.216/torch 2.8.0 (cũ hơn bản ghim `requirements.txt`); dùng để đo, không dùng thay CI. Ghi output `val` ra scratchpad và xoá `labels.cache` nếu bị tạo trong repo.

**Bắt đầu nhanh (phiên 32, mới nhất, theo phiên 31):**
1. Đọc file này (đầu file, mục 6, 13, 15, 17, 18), `docs/session-logs/2026-12-12-ADMIN-BULK-APPROVAL.md` và `docs/session-logs/2026-12-12-DEPLOY-DEMO-REALDATA-AUDIT.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này): `main` 6 repo (phiên 31: BE `d8d3811`, FE `6459537`, **Admin `edd6714`**, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`), PR mới, issue #60, run sao lưu gần nhất. **Chạy `gh pr list` lại ngay trước khi code.**
3. Đo lại Render như mục "phiên 31" bên dưới (bước 3).
4. Chọn task theo câu trả lời của người dùng: giống phiên 31 bước 4 bên dưới: (a) BE ẩn demo + N11, (b) FE dọn nội dung giả, (c) issue #60 (Q103), (d) dữ liệu thật (Q110). Tuỳ chọn: E2E UI bulk approval (Q117) trên `.local-demo` (Admin build từ `main` `edd6714`, tài khoản `admin_full` và `admin_none`; quán chờ duyệt phải tạo trong DB local, không đụng Atlas).
5. Không làm lại: 3 audit phiên 30, bulk approval phiên 31. Worktree mới tạo từ `main` mới nhất tại `/Users/thin/Developer/Gastrowise/wt-<repo>-<task>`; Admin `node_modules` symlink sang `KLTN-123-GastroWise-Admin-FE/node_modules` (kiểm lockfile trùng `main`). Admin test: `npm test` (mốc `main` 201/201), `npx tsc --noEmit`, `npm run lint`, `npm run build`.


**Bắt đầu nhanh (phiên 31, theo phiên 30):**
1. Đọc file này (mục đầu, 6, 13, 15, 17, 18) và `docs/session-logs/2026-12-12-DEPLOY-DEMO-REALDATA-AUDIT.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - `main` 6 repo (phiên 30: BE `d8d3811`, FE `6459537`, Admin `003aee2`, Mobile `5019d76`, AI `thienthiencute/…` `9932854`, Docs `thienthiencute/…` `74d7ea5`);
   - PR mới, issue #60, run sao lưu gần nhất (`gh run list -R maanxx/KLTN-123-GastroWise-BE --workflow mongodb-scheduled-backup.yml`).
   - **Chạy `gh pr list` lại ngay trước khi code.**
3. Đo lại Render (chỉ GET, chờ khoảng 30 s cold start):
   - `curl -s -o /dev/null -w '%{http_code}' https://gastrowise-core.onrender.com/api/v1/reviews/restaurant/000000000000000000000000`: 200 là bản cũ, **404 là đã có #56** (tức `d8d3811` trở lên);
   - `GET /api/v1/restaurants?page=1&limit=50`: đếm tên chứa "(Demo)";
   - `GET /api/v1/restaurants/recommended?lat=10.7769&lon=106.7009&limit=3`: xem `degraded`.
4. Chọn task theo câu trả lời của người dùng:
   - **(a) PR BE ẩn demo + N11:** worktree mới `/Users/thin/Developer/Gastrowise/wt-be-hide-demo` từ `main`. Sửa `apps/core-service/src/restaurants/restaurant-visibility.ts` (thêm `isDemo: { $ne: true }`, `externalSource: { $ne: 'gastrowise_demo' }`), các luồng review, món, gợi ý, chat; `mapRestaurantToDTO` trả `null`. Thêm spec. Chạy `npm run test:microservices` (mốc 681), `npx tsc -p tsconfig.build.json --noEmit`, `npx eslint <file>`.
   - **(b) PR FE dọn nội dung giả:** worktree mới `/Users/thin/Developer/Gastrowise/wt-fe-remove-demo` từ `main` `6459537`. Danh sách file ở log mục 3.2. Thêm `migrate` cho favorites store. Chạy `npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build`.
   - **(c) Issue #60** (mục cũ của phiên 29).
   - **(d) Dữ liệu thật:** chỉ khi có `ATLAS_READONLY_URI` trong env (người dùng đặt trong terminal). Kiểm tra host bằng `ATLAS_EXPECTED_HOST_PREFIX`, chỉ đọc; dùng CSV `docs/audit/2026-12-12-cluster01-readiness.csv`.
5. Không làm lại 3 audit của phiên 30, trừ phần đo xác nhận. `node_modules`: symlink sang `KLTN-123-GastroWise-BE/node_modules` (BE) và `KLTN-123-GastroWise-FE/node_modules` (FE), kiểm tra `package-lock.json` trùng `main` trước.

**Bắt đầu nhanh (phiên 30, theo phiên 29):**
1. Đọc file này (mục đầu, 6, 13, 17, 18) và `docs/session-logs/2026-12-12-BE-HARDENING-Q87-Q96.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này): `main` 6 repo (phiên 29: BE `d8d3811`, FE `6459537`, Admin `003aee2`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`), PR mở mới, issue #60, workflow sao lưu. **Chạy `gh pr list` lại ngay trước khi code** (có thể có phiên khác).
3. Không có code nào đang dở. Mọi worktree sạch. Task mới tạo worktree mới từ `main` mới nhất, đường dẫn tuyệt đối `/Users/thin/Developer/Gastrowise/wt-<repo>-<task>`, `node_modules` symlink sang `KLTN-123-GastroWise-BE/node_modules` (lockfile trùng `main`, kiểm `git diff --quiet <main> -- package-lock.json` trước).
4. Task đề xuất (chờ người dùng chọn):
   - **(a) Issue #60** (cần Q103): BE `auth.service.ts` (`forgotPassword`, `resetPassword`, `resetPassword2fa`, `register`), rate limit giữ nguyên; spec theo mẫu `auth.login-enumeration.spec.ts` (service + HTTP); sau đó Web/Mobile đổi thông báo.
   - **(b) Sao lưu MongoDB** (chỉ đọc): `gh run view <id> --log-failed` của `Scheduled MongoDB Encrypted Backup`; không chạy lại, không đụng Atlas, không in secret.
   - **(c) Mobile Q99**: worktree từ Mobile `main`, bỏ số điện thoại giả/điểm 4.8/Unsplash như FE #18; `npm test` (mốc 56/56).
5. Kiểm thử BE: `npm run test:microservices` (mốc `main` 681/681), `npx tsc -p tsconfig.build.json --noEmit`, `npx eslint <file>` (không `npm run lint`, có `--fix`; ESLint CI chỉ advisory).


**Bắt đầu nhanh (phiên 29, mới nhất, theo phiên 28):**
1. Đọc file này và `docs/session-logs/2026-12-12-BE-HARDENING-Q87-Q96.md`.
2. `gh`:
   - #58 đã merge chưa;
   - nếu rồi, kiểm tra CI BE `main` xanh, rồi cập nhật nhánh #56, #57, #59 theo `main` (chỉ khi người dùng cho phép) và xem CI.
3. Không làm lại Q87/Q96. Việc mở: issue #60, Q91, Q72, Q97–Q100.

**Bắt đầu nhanh (phiên 27, mới nhất, theo phiên 26):**
1. Đọc file này và `docs/session-logs/2026-12-11-LOCAL-DEMO-VALIDATION.md`.
2. `gh`: trạng thái BE #56/#57, FE #18 (đã merge chưa, review), CI BE `main` (Q87).
3. Stack demo: đọc `/Users/thin/Developer/Gastrowise/.local-demo/README.md`.
   - Mật khẩu từ `~/.config/gastrowise/demo-password.env` (không in).
   - `./up.sh && ./seed.sh`.
   - Chạy test xong thì `./seed.sh --reset` và `./down.sh`.
4. Không làm lại: seed, kiểm thử vai/RBAC, UI Admin/User, AI (đã có kết quả ở log phiên 26). Chỉ chạy lại để xác minh sau khi merge.
5. Worktree: `wt-be-review-visibility` (#56), `wt-be-demo-accounts` (#57), `wt-fe-honest-detail` (#18, `node_modules` là symlink untracked, không add).

**Bắt đầu nhanh (phiên 26, mới nhất, theo phiên 25):**
1. Đọc file này và `docs/session-logs/2026-12-11-LOCAL-DEMO-ACCOUNTS.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này): `main` của 6 repo, PR mới, CI BE `main` (Q87), nhánh BE `feat/local-demo-accounts` (phiên 25: 404).
3. Mở `/Users/thin/Developer/Gastrowise/wt-be-demo-accounts` (nhánh `feat/local-demo-accounts`).
   - Phải thấy 4 mục chưa commit, trùng `.temp/demo-accounts-wip/s25/tracked.patch` + `untracked.tgz`.
   - `npx jest libs/shared/src/seeding` phải đạt 21/21.
4. Stack demo:
   - `cd /Users/thin/Developer/Gastrowise/.local-demo`;
   - nếu thiếu image AI: build `gw-demo-ai:9932854` từ `wt-demo-ai`;
   - `./up.sh && ./seed.sh`, rồi `./status.sh`;
   - test: `source ports.sh; source env.sh; python3 tests/api_test.py`;
   - xong: `./down.sh` (thêm `--wipe` để xoá dữ liệu).
5. Làm tiếp mục 6, "Phiên 25", bước 2–5. **Không làm lại** khảo sát, code seed, build, `npm ci`.
6. Mật khẩu demo nằm trong `.local-demo/env.sh` (0600). Người dùng tự xem bằng `grep GASTROWISE_DEMO_PASSWORD .local-demo/env.sh`. Claude không in.
7. Tài khoản: `<key>@demo.gastrowise.test` với key ∈ super-admin, admin-none, admin-analytics, admin-reviews, admin-full, owner-a, owner-b, user-demo (+ reviewer-1..3). Admin UI: http://127.0.0.1:3940; Web User: http://127.0.0.1:3950.


**Bắt đầu nhanh (phiên 25, mới nhất, theo phần 2 của phiên 24):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md` (đặc biệt mục 10).
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - [Admin FE PR #7](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/pull/7) (`510ac8e`): review, comment, merge, CI;
   - BE `main` (phiên 24: `d14aa27`, CI đỏ vì `owner-reviews.spec.ts`): có PR sửa spec chưa;
   - `main` của 6 repo (mục 12).

   Không chạy `git remote -v`; push qua `https://github.com/<owner>/<repo>.git`.
3. Worktree `/Users/thin/Developer/Gastrowise/wt-admin-rbac`: nhánh `feat/granular-admin-permissions` = `510ac8e`, sạch, đã push. Mốc: tsc 0, `npm test` 169/169, lint 0E/10W, build OK.
4. **Không làm lại:** E2E, gộp commit, đối chiếu contract, viết PR.
5. Việc tiếp theo tuỳ người dùng:
   - (a) xử lý review của PR #7: commit mới, không force push;
   - (b) Q87: PR BE sửa spec, trong worktree mới từ BE `main`, `npx eslint` thay cho `npm run lint`, chạy `npm run test:microservices`;
   - (c) Q81: task BE dữ liệu bịa;
   - (d) các task cũ (ảnh đại diện BLOCKED, dataset Q42–51…).
6. Bộ E2E Admin để chạy lại khi cần: `wt-admin-rbac/.temp/owner-reviews-e2e/` (hoặc `.temp/rbac-wip/s24/owner-reviews-e2e-kit.tgz`); BE dùng thẳng BE `main` hoặc `wt-be-e2e-rbac-owner` (tree trùng `main` `d14aa27`).

**Bắt đầu nhanh (phiên 25, theo phần 1 của phiên 24, đã cũ):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-11-ADMIN-RBAC-E2E.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - BE #54 (`1b3c9f4`) và #55 (`9679133`): đã review/merge chưa, head có đổi không;
   - `main` của 6 repo (mục 12);
   - nhánh Admin `feat/granular-admin-permissions` (phiên 24: 404).

   Không chạy `git remote -v`; push qua `https://github.com/<owner>/<repo>.git`.
3. Mở worktree `/Users/thin/Developer/Gastrowise/wt-admin-rbac`:
   - nhánh `feat/granular-admin-permissions`, HEAD `d2241ba`, 17 mục chưa commit (danh sách ở mục 7, phiên 24);
   - so `git diff` với `.temp/rbac-wip/s24/tracked.patch` (phải trùng);
   - nếu mất: `git am .temp/rbac-wip/patches/*.patch` trên `2ae18ed`, `git apply .temp/rbac-wip/s24/tracked.patch`, `tar xzf .temp/rbac-wip/s24/untracked.tgz`; bộ E2E: `tar xzf .temp/rbac-wip/s24/owner-reviews-e2e-kit.tgz -C .temp`.
4. Chạy mốc: `npx tsc --noEmit` (0), `npm test` (169/169), `npm run lint` (0E/10W), `npm run build` (OK).
5. **Không làm lại E2E** nếu code Admin và head BE không đổi. Nếu đổi:
   - tạo lại bản gộp BE (detached, merge 2 head, symlink `node_modules`, `npm run build:shared && npm run build:all`);
   - chạy theo log phiên 24, mục 3 (`make-env` → `up` → `seed` → `empty` → UI rỗng → `fill` → `full` → UI đầy đủ → `down`). Nhớ `restart-core.sh` trước mỗi pha;
   - build lại Admin FE bình thường.
6. Việc tiếp theo: hỏi người dùng Q82 (và Q86). Khi được đồng ý, làm theo mục 6 "Phiên 24", bước 1. Không merge.
7. Sau đó, tuỳ người dùng: task BE (Q80, Q81), hoặc Q74–Q78 nếu đổi phương án.

**Bắt đầu nhanh (phiên 24):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-11-OWNER-REVIEWS-REAL-ANALYTICS.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - BE #54 (`1b3c9f4`) và #55 (`9679133`): đã review/merge chưa;
   - `main` của 6 repo (mục 12);
   - nhánh Admin `feat/granular-admin-permissions` vẫn 404.

   Không chạy `git remote -v`; push qua `https://github.com/<owner>/<repo>.git`.
3. Mở worktree `/Users/thin/Developer/Gastrowise/wt-admin-rbac`:
   - nhánh `feat/granular-admin-permissions`, HEAD `d2241ba`;
   - `git status`: 7 file `M` (`src/app/ai-insights/page.tsx`, `src/app/page.tsx`, `src/shared/components/layout/AdminLayout.tsx`, `src/shared/lib/auth.ts`, `src/shared/lib/dashboard-access.ts`, `src/shared/lib/permissions.ts`, `tsconfig.test.json`) và 11 mục `??` (`src/app/owner-reviews/`, `src/modules/owner-reviews/`, `src/shared/components/ui/MetricState.tsx`, `src/shared/lib/insights.ts`, 6 file test trong `src/shared/lib/__tests__/`; danh sách đầy đủ ở log phiên 23, mục 3).
   - Nếu mất: `git am .temp/rbac-wip/patches/*.patch` trên `2ae18ed`, rồi `git apply .temp/rbac-wip/s23/tracked.patch` và `tar xzf .temp/rbac-wip/s23/untracked.tgz`.
4. Chạy mốc: `npx tsc --noEmit` (0), `npm test` (169/169), `npm run lint` (0E/10W).
5. Nếu BE #54/#55 đã đổi head: tạo lại worktree tạm (detached) từ head mới, `git merge` head kia, symlink `node_modules`, `npm run build:shared && npm run build:all`. Nếu không đổi: dùng lại `wt-be-e2e-rbac-owner` (`f8400e2`, đã build).
6. E2E: làm theo mục 6 "Phiên 23" (1 → 6) và log phiên 23, mục 6. Nhớ `restart-core.sh` giữa các pha (giới hạn 10 lần đăng nhập/15 phút).
7. Hỏi người dùng Q74–Q83 nếu cần. Chỉ push/PR khi người dùng xác nhận.

**Bắt đầu nhanh (phiên 23, mới nhất):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-11-ADMIN-RBAC-TESTS-OWNER-REVIEWS.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - BE #54 (`1b3c9f4`) và #55 (`9679133`): đã review/merge chưa;
   - `main` của 6 repo (mục 12);
   - nhánh Admin `feat/granular-admin-permissions` vẫn 404.

   Không chạy `git remote -v`; push qua `https://github.com/<owner>/<repo>.git`.
3. Mở worktree `/Users/thin/Developer/Gastrowise/wt-admin-rbac`:
   - phải là nhánh `feat/granular-admin-permissions`, HEAD `d2241ba`, **9 mục chưa commit**:
     - `M` `src/app/ai-insights/page.tsx`, `src/shared/components/layout/AdminLayout.tsx`, `src/shared/lib/auth.ts`, `src/shared/lib/permissions.ts`;
     - `??` `src/modules/owner-reviews/` và 4 file test.
   - Nếu mất: áp `.temp/rbac-wip/patches/*.patch` (`git am` trên `2ae18ed`), rồi `git apply .temp/rbac-wip/s22/tracked.patch` và giải nén `.temp/rbac-wip/s22/untracked.tgz` ở gốc worktree.
4. Trước khi code:
   - chạy `npm test` (mốc: 124/127, đúng 3 test luật route đỏ) và `npx tsc --noEmit` (0);
   - đọc contract #55 tại `wt-be-owner-reviews/apps/core-service/src/owner-reviews/`;
   - hỏi người dùng Q74–Q78 nếu cần.
5. Làm theo mục 6 "Phiên 22" (1 → 9). Không làm lại test helper.
6. E2E: gộp #54 + #55 ở local trong worktree tạm (từ `wt-be-rbac`, merge `feat/owner-reviews-api`, không push).
   - Bộ E2E có sẵn: `wt-be-rbac/.temp/rbac-e2e` và `wt-be-owner-reviews/.temp/owner-reviews-e2e` (đổi cổng, Mongo Docker riêng, xoá container sau khi chạy).
   - Kiểm tra giao diện bằng Microsoft Edge headless (máy không có Chrome).
7. Lưu ý: `node_modules` của các worktree là symlink, chỉ `git add` từng file. Lint BE dùng `npx eslint`.

**Bắt đầu nhanh (phiên 22):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-10-OWNER-REVIEWS-API.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - BE #54 (`1b3c9f4`) và BE #55 (`9679133`): đã review/merge chưa, CI;
   - `main` của 6 repo (mốc ở mục 12);
   - nhánh Admin `feat/granular-admin-permissions` vẫn chưa có trên GitHub.

   Không chạy `git remote -v`. Push qua `https://github.com/<owner>/<repo>.git`.
3. Kiểm tra worktree `/Users/thin/Developer/Gastrowise/wt-admin-rbac`:
   - nhánh `feat/granular-admin-permissions`, HEAD `d2241ba`, working tree sạch;
   - mất commit thì `git am .temp/rbac-wip/patches/*.patch` trên `2ae18ed`.
4. Admin FE, làm theo thứ tự mục 6 "Phiên 21":
   1. test helper mới;
   2. (nếu Q70 đồng ý) tích hợp owner reviews;
   3. `npm test` / `npx tsc --noEmit` / `npm run lint` / `npm run build`;
   4. E2E 4 vai với BE #54 + #55 (merge local vào worktree tạm từ `wt-be-rbac`, dùng bộ `.temp/rbac-e2e` đổi cổng, cộng `wt-be-owner-reviews/.temp/owner-reviews-e2e`);
   5. squash → commit `[feat]: thien implement granular admin permissions` → push → PR.
5. BE #55: nếu có review thì sửa trên `wt-be-owner-reviews`. Bộ E2E: `.temp/owner-reviews-e2e/README.md`.
6. Lưu ý worktree và công cụ:
   - `node_modules` của các worktree là symlink: chỉ `git add` từng file;
   - lint BE: dùng `npx eslint` (`npm run lint` có `--fix`);
   - máy không có Chrome: dùng Microsoft Edge headless.

**Bắt đầu nhanh (phiên 21, mới nhất):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-10-ADMIN-FE-RBAC.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này): BE #54 (head `1b3c9f4`) đã review/merge chưa; `main` 6 repo (mốc ở mục 12); nhánh Admin `feat/granular-admin-permissions` vẫn chưa có trên GitHub. Không chạy `git remote -v`.
3. Kiểm tra worktree `/Users/thin/Developer/Gastrowise/wt-admin-rbac`: nhánh `feat/granular-admin-permissions`, HEAD `2ae18ed`, `git status` phải có 8 file sửa + 5 file mới (mục 7). Nếu mất thì khôi phục từ `.temp/rbac-wip/` (`git apply tracked.patch`, `tar xzf untracked.tgz`). Nếu Admin `main` đã đổi: commit trước rồi merge `main`.
4. Làm tiếp mục 6 "Phiên 20" theo thứ tự: Data Quality → Dashboard/AI Insights → test (`auth.test.ts`, `permissions`, `permission-editor`, render dialog) → `npm test` / `npx tsc --noEmit` / `npm run lint` / `npm run build` → E2E với BE #54 (mục 8 của log; bộ `wt-be-rbac/.temp/rbac-e2e`, cần `npm run build:shared && npm run build:all` trong `wt-be-rbac`) → commit, push qua `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git`, PR, không merge.
5. `node_modules` của worktree là symlink sang clone Admin chính; chỉ `git add` từng file (không `git add .`). `.temp/` được gitignore.
6. Bản Next 15.5.29 đang cài không có `node_modules/next/dist/docs/` (AGENTS.md yêu cầu đọc); chỉ dùng API Next đã có trong code.

**Bắt đầu nhanh (phiên 20, viết lúc bàn giao phiên 19 phần 2; Admin FE nay đã bắt đầu, xem phiên 21 ở trên):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-09-GRANULAR-RBAC.md`. Đọc mô tả BE PR #54 (bảng permission → endpoint).
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - BE #54 (head `1b3c9f4`): review? comment yêu cầu sửa? merge?
   - `main`: BE `7895336` (hoặc merge commit của #54), Admin `2ae18ed`, FE `d9d6c90`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
   - Không chạy `git remote -v`; fetch/push qua `https://github.com/<owner>/<repo>.git`.
3. **Nếu người dùng yêu cầu sửa #54:** worktree `wt-be-rbac` (nhánh `feat/granular-admin-permissions`).
   - Test: `npx tsc -p tsconfig.build.json --noEmit`, `npm run test:microservices` (mốc 602/602), `npm run build:shared && npm run build:all`, `npm run test:e2e:safety && npm run test:e2e:smoke:safety`.
   - ESLint: `npx eslint <file>` (không `npm run lint`).
   - E2E: `.temp/rbac-e2e/README.md` (`zsh make-env.sh && zsh up.sh && python3 -I run_e2e.py results.json`, rồi `zsh down.sh && rm -f env.sh`). Cần build `dist` trước.
4. **Admin FE** (chỉ khi người dùng cho phép; nên sau khi #54 merge hoặc được duyệt contract): worktree `wt-admin-rbac` (nhánh `feat/granular-admin-permissions`, từ `2ae18ed`; nếu Admin `main` đã đổi thì merge `main` vào trước).
   - **`src/shared/lib/auth.ts`:**
     - thêm `permissions?: string[]` vào `AdminPortalUser`;
     - thêm `hasPermission(user, p)` (super_admin luôn true; admin xét danh sách; owner/user false);
     - đổi `ADMIN_ONLY_ROUTE_PREFIXES` thành bản đồ route → permission: `/users` → `users.read`, `/contacts` → `contacts.read`, `/itineraries` → `itineraries.read`, `/data-quality` → `data_quality.preview`, `/reviews` → `reviews.read`, `/restaurants` → `restaurants.read` (owner được vào), `/menu` → `menu.read` (owner được vào);
     - `getAssignableRoles('admin')` chỉ còn `['user','owner']`; `canManageTargetUser` (admin chỉ tác động user/owner, không tác động chính mình).
   - **`AdminLayout.tsx`:** sidebar lọc theo permission thay cho `adminOnly`; context có `can(permission)`; `/auth/profile` đã trả `permissions`.
   - **Trang:**
     - `restaurants` → `GET /admin/restaurants`; nút tạo/sửa/xoá/duyệt theo `restaurants.create|update|delete|approve`.
     - `menu` → `GET /admin/menu-items` và chọn quán từ `/admin/restaurants`; nút theo `menu.*`.
     - `reviews` → `GET /admin/reviews`; sửa/xoá theo `reviews.moderate`; "migrate sentiment" theo `system.maintenance`.
     - `users` → nút theo `users.manage`; modal "Phân quyền" (super_admin; danh mục từ `GET /admin/permissions`; `PATCH /users/:id/permissions`).
     - `contacts` → `contacts.manage`; `itineraries` → `itineraries.manage`; data-quality → `data_quality.*`.
     - dashboard (`page.tsx`) và `ai-insights` chỉ gọi API khi có quyền.
   - **Test:** mở rộng `src/shared/lib/__tests__/auth.test.ts`; `npm test` (mốc 42/42), `npx tsc --noEmit`, `npm run lint`, `npm run build`. Đọc `node_modules/next/dist/docs/` trước khi dùng API Next mới.
   - Commit `[feat]: thien ...`, push qua URL sạch, PR riêng, không merge.
5. Việc khác: ảnh đại diện (biến môi trường, Q52–57); Q35/Q58 (mapper); Q37 (Simulate AI Scan).


**Bắt đầu nhanh (phiên 20, viết lúc bàn giao lần 1 của phiên 19, phần Restaurant Card; FE #17 nay đã merge):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-09-RESTAURANT-CARD-REDESIGN.md`. Nếu làm task ảnh đại diện: thêm `docs/session-logs/2026-12-09-AVATAR-NORMALIZATION.md`.
2. Kiểm tra bằng `gh` (GitHub thắng file này; người dùng hay merge giữa các phiên):
   - FE #17 (head `d15de27`): review? merge? comment yêu cầu sửa?
   - `main`: BE `7895336`, FE `d61ae37` (hoặc merge commit của #17), Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`;
   - Docs #4–#8, AI #6; nhánh BE `feat/restaurant-avatar-normalization` đã push chưa.
   - Không chạy `git remote -v`; fetch/push qua `https://github.com/<owner>/<repo>.git`.
3. Nếu người dùng yêu cầu sửa #17: worktree `wt-fe-card-redesign` (nhánh `feat/restaurant-card-redesign`), chỉ `git add` từng file.
   - Test: `npm test` (50/50), `npm run type-check`, `npm run lint` (mốc 436 warning, 0 lỗi), `npm run build`.
   - Xem giao diện: tạo trang tạm `src/app/<tên>-tmp/page.tsx`, `npx next dev -p 3917`, chụp bằng `"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" --headless=new --window-size=1100,900 --screenshot=<scratchpad>/x.png <url>`. Xoá trang và tắt server sau đó; xoá `.next/types/app/<tên>-tmp` nếu `tsc` báo lỗi.
4. Nếu #17 đã merge: không commit thêm vào nhánh; việc FE mới tạo nhánh từ `main` mới. Hỏi xoá worktree (Q60).
5. Việc khác, tuỳ người dùng:
   a. BE bỏ giá trị bịa trong mapper (Q35/Q58): worktree mới từ BE `main`, spec trước, `npm run test:microservices`; rà Web/Admin/Mobile như với ảnh.
   b. Task ảnh đại diện (phiên 18): chỉ khi có biến môi trường; xem bước 3–5 của "phiên 19" bên dưới.
   c. Admin "Simulate AI Scan" (Q37); câu hỏi 42–51.


**Bắt đầu nhanh (phiên 19, task ảnh đại diện, vẫn còn hiệu lực):**
1. Đọc: file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-09-AVATAR-NORMALIZATION.md`; `scripts/avatar-normalization/README.md` trong worktree `wt-be-avatar-normalization`.
2. Kiểm tra bằng `gh`:
   - `main`: BE `7895336`, Admin `2ae18ed`, FE `d61ae37`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5` (hoặc merge mới);
   - Docs #4–#8, AI #6; nhánh BE `feat/restaurant-avatar-normalization` đã được push chưa (`gh api repos/maanxx/KLTN-123-GastroWise-BE/branches/feat/restaurant-avatar-normalization`);
   - worktree `wt-be-avatar-normalization` còn không, HEAD `75760b9`, sạch.
   - Không chạy `git remote -v`. Fetch/push qua `https://github.com/<owner>/<repo>.git`.
3. Kiểm tra biến môi trường (chỉ có/không, không in giá trị): `ATLAS_READONLY_URI`, `ATLAS_WRITE_URI`, `ATLAS_EXPECTED_HOST_PREFIX`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `PEXELS_API_KEY`/`UNSPLASH_ACCESS_KEY`. Thiếu thì hỏi người dùng, không tìm trong `.env`.
4. Khi đủ biến, từ gốc worktree BE:
   - `npx ts-node --transpile-only scripts/avatar-normalization/cli.ts survey --check-urls`, báo khác biệt so với bản dump;
   - tìm ảnh cho 16 quán (bảng ở session log), xem từng ảnh, điền `manifest.draft.json` (đổi `action` thành `replace` chỉ khi đã xác minh);
   - `upload` → `dry-run` → gửi bảng dry-run cho người dùng duyệt → `apply --confirm=<hash>` → `verify` → kiểm tra API `GET` restaurant;
   - kiểm thử lại: `npx jest scripts/avatar-normalization` (19/19), E2E `.temp/avatar-normalization-input/e2e/run-e2e.sh $PWD`.
5. Push nhánh BE qua `https://github.com/maanxx/KLTN-123-GastroWise-BE.git`, mở PR với báo cáo (tổng khảo sát, ảnh lỗi/mặc định, ảnh tìm được, upload, số document cập nhật, danh sách chưa có ảnh, nguồn ảnh, kiểm tra sau cập nhật, rollback). Không merge.
6. Nếu người dùng chọn việc khác: Q37 (Admin Simulate AI Scan), P0a mapper (Q35), câu hỏi 42–51.

**Bắt đầu nhanh (phiên 18):**
1. Đọc:
   - file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5);
   - `docs/session-logs/2026-12-08-DATASET-EXPANSION.md` (nhánh này);
   - `docs/data-ingestion/REAL_RESTAURANT_DATASET_EXPANSION_PLAN.md` (nhánh `feat/restaurant-dataset-expansion-plan`, [Docs PR #8](https://github.com/thienthiencute/KLTN-123-GastroWise-Docs/pull/8); mục 4, 10.2, 12.3).
2. Kiểm tra bằng `gh` (GitHub thắng file này; người dùng hay merge giữa các phiên):
   - Docs #4–#8 (review? merge?), AI #6;
   - `main`: BE `7895336`, Admin `2ae18ed`, FE `d61ae37`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`, hoặc merge commit mới.
   - Không dùng `git remote -v`. Fetch qua `https://github.com/<owner>/<repo>.git`.
3. Chờ người dùng chọn. Các hướng:
   a. **BE: bỏ giá trị bịa trong `mapRestaurantToDTO`** (Q35, P0a). Cần chốt contract cho trường thiếu (`''`/`null`) và rà client Web/Admin/Mobile như đã làm với ảnh. Worktree mới từ BE `main`, ví dụ `wt-be-no-fake-fields`, nhánh `fix/restaurant-dto-no-fabricated-fields`. Viết spec trước; chạy `npm run test:microservices` (mốc: 529/529 ở #53).
   b. **AI hoặc Core: lọc visibility cho dữ liệu gợi ý** (P0b). Trước khi sửa, xác minh Core có lọc lại ID trả về từ AI không (grep hydrate trong `getPersonalizedRecommendations`). AI repo `thienthiencute/KLTN-123-GastroWise-AI`, CI có Mongo `gastro_core_test`.
   c. **BE: normalizer OSM** (P0c). Chỉ làm khi người dùng đã chấp nhận ODbL (câu hỏi 42).
   d. Pilot P1: cần cho phép cài `osmium`, tải Geofabrik `vietnam-latest.osm.pbf` vào `.temp/datasets/osm/` của BE, và chạy dry-run trên `gastro_core_test`.
   e. Việc cũ: Admin "Simulate AI Scan" (Q37, có thể làm ngay vì Admin #6 đã merge), BE bỏ review giả (Q30), `jwt.strategy` 503 (Q23), Atlas chỉ đọc (Q29).
4. Điều kiện phải xác minh trước khi code: `main` mới nhất; PR liên quan đã merge chưa; không có worktree trùng nhánh.


**Bắt đầu nhanh (phiên 17):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5), `docs/session-logs/2026-12-08-IMAGE-DATA-INTEGRITY.md` (mục 6–7), và `docs/audit/IMAGE_UPLOAD_IMPORT_ARCHITECTURE_AUDIT.md` (nhánh `audit/image-upload-import-architecture`, Docs PR #7; xem mục 7, 10, 11).
2. Kiểm tra bằng `gh` (GitHub thắng file này):
   - BE #53 (`5240d02`), Admin #6 (`796c3e1`), Docs #5, #6 (`b3e5ad2`), #7 (`2bc13de`): review? merge?
   - `main`: BE `11ff293`, Admin `ae89789`, FE `d61ae37`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5` (hoặc merge commit mới).
3. Chờ người dùng chọn task. Đề xuất theo thứ tự:
   a. **Admin-FE: bỏ hoặc gắn nhãn demo "Simulate AI Scan"** (C1). Điều kiện: Admin #6 đã merge. Worktree mới từ Admin `main` mới nhất, ví dụ `wt-admin-ai-scan`, nhánh `fix/remove-simulated-ai-scan`. Viết test trước (không gọi `POST /restaurants/:id/menu` với dữ liệu cố định); `npm test`, `npx tsc --noEmit`, `npm run build`. Đọc `AGENTS.md` trước khi đụng API Next. Push qua `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git`.
   b. **BE: validate URL ảnh** cho `avatarUrl`, `image`, `reviews.images` và cho `updateMenuItem`. Điều kiện: BE #53 đã merge. Spec trước, `npm run test:microservices`.
   c. BE: bỏ review giả (câu hỏi 30), quyết định 404 hay `[]` cho slug không tồn tại.
   d. Các mục khác: câu hỏi 29, 37–41 và các câu hỏi cũ.
4. Không fetch/push qua `origin` của 5 clone có credential nhúng, không in remote URL. Không merge PR.

**Bắt đầu nhanh (phiên 16):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5), `docs/session-logs/2026-12-08-IMAGE-DATA-INTEGRITY.md`, và `docs/audit/RESTAURANT_IMAGE_DATA_AUDIT.md` (nhánh `fix/image-placeholder-integrity`, Docs PR #6).
2. Kiểm tra bằng `gh` (GitHub thắng file này; người dùng hay merge giữa các phiên):
   - BE #53 (`5240d02`), Admin #6 (`796c3e1`), Docs #6 (`b3e5ad2`): review? merge?
   - `main`: BE `11ff293`, Admin `ae89789` (hoặc merge commit mới);
   - AI #6, Docs #4, #5.
3. Việc tiếp, tuỳ người dùng:
   a. Sửa theo review #53: worktree `wt-be-image-integrity`. Test: `npx jest apps/core-service/src/restaurants/restaurants.image-integrity.spec.ts` (15/15), `npm run test:microservices` (529/529). Push qua `https://github.com/maanxx/KLTN-123-GastroWise-BE.git`.
   b. Sửa theo review Admin #6: worktree `wt-admin-image-integrity`. Test: `npm test` (42/42), `npm run build`. Push qua `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git`. Đọc `AGENTS.md` (Next.js 15 có thay đổi lớn) trước khi đụng API Next.
   c. **Atlas chỉ đọc** (câu hỏi 29), khi người dùng đã đặt biến môi trường URI read-only:
      - kiểm tra quyền trước bằng `connectionStatus` (phải chỉ có role `read`); nếu có quyền ghi thì dừng và báo;
      - chạy các truy vấn ở mục 6 của báo cáo bằng `countDocuments`/`aggregate`;
      - không in URI; ghi kết quả vào báo cáo (Docs #6).
   d. Theo quyết định sản phẩm: review giả (câu hỏi 30), Simulate AI Scan (31), placeholder ở client (32). Mỗi repo một nhánh, một PR.
   e. Việc cũ: kiểm tra Planning trên Render (cần quyền probe), câu hỏi 23, 24, 20, 14; AI #6; Phase D.
4. Không fetch/push qua `origin` của 5 clone có credential nhúng, và không in remote URL.

**Bắt đầu nhanh (phiên 14):**
1. Đọc file này (Docs PR #5) và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` mục 13–14.
2. Kiểm tra bằng `gh`: BE #52 (`6887463`, review? merge?), Mobile #6 (`2d9dbc8`), BE `main` (`b116ca4` hoặc merge commit của #52), AI #6, Docs #4/#5. GitHub thắng file này.
3. Việc tiếp, tuỳ người dùng:
   a. sửa theo review #52 (worktree `wt-be-planning-port`; test `npx jest apps/planning-service`, kỳ vọng 64/64; push qua `https://github.com/maanxx/KLTN-123-GastroWise-BE.git`);
   b. sửa theo review #6 (`wt-mobile-cold-start`);
   c. câu hỏi 23: BE PR `jwt.strategy` 503;
   d. câu hỏi 24: nhãn AI;
   e. câu hỏi 20: compose;
   f. câu hỏi 14: EAS (chỉ khi được phép).
4. Không fetch/push qua `origin` của 5 clone có credential nhúng.

**Bắt đầu nhanh (phiên 13, giữ để tham khảo):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` mục 11–12.
2. Kiểm tra bằng `gh`: Mobile #6 (head `2d9dbc8`? review? merge?), Mobile `main` (`6d5b003`, hoặc merge commit của #6), BE `main` (`b116ca4`), AI #6, Docs #4/#5. GitHub thắng file này.
3. **Task tiếp theo, theo thứ tự:**
   a. Nếu người dùng yêu cầu sửa #6: worktree `wt-mobile-cold-start` (nhánh `fix/mobile-render-cold-start`). Test: `npm run type-check`, `npm test` (kỳ vọng 56/56). Push qua `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git`.
   b. Khi #6 đã được review: **Task B**. Tạo worktree BE mới từ `main` (vd. `wt-be-planning-port`), nhánh `fix/planning-render-port`; `apps/planning-service/src/main.ts` dùng `PLANNING_SERVICE_PORT || PORT || 3003`, tách hàm và thêm spec; chạy `npx jest apps/planning-service`, tsc; commit `[fix]: thien support render planning port`; PR riêng.
   c. Nếu người dùng đồng ý (câu hỏi 23): BE PR `fix/planning-auth-core-unavailable`: trong `jwt.strategy.ts`, lỗi timeout hoặc mất kết nối tới Core (`ServiceUnavailableException` từ `CoreApiClient`) → ném **503**; Core trả trạng thái không `active`, hoặc 401/404 → giữ 401. Spec cho cả hai nhánh.
   d. Nếu người dùng đồng ý (câu hỏi 24): Mobile PR nhãn "AI tối ưu" dựa trên `optimizedBy`.
   e. Biến EAS và publish: **chỉ khi người dùng cho phép** (câu hỏi 14).
4. Không fetch/push qua `origin` của 5 clone có credential nhúng. Khi kiểm tra remote, che giá trị, ví dụ `git remote get-url origin | sed -E 's#//[^@]+@#//***@#'`.

**Checklist test thiết bị thật (iOS + Android, mở bằng preview/development build):**
1. Render ngủ ≥15 phút, mở app: banner "Đang kết nối…" → "Máy chủ đang khởi động…" (sau khoảng 4 s) → tự ẩn (30–60 s); app vẫn dùng được trong lúc chờ.
2. Chế độ máy bay: banner cam kèm "Thử lại"; bật mạng, bấm "Thử lại" thì banner ẩn.
3. Đăng nhập, đưa app xuống nền ≥15 phút, mở tab Lộ trình: **không bị đăng xuất**; có trạng thái chờ, sau đó danh sách hiện.
4. Mở chi tiết khi Planning hoặc Core chưa phản hồi: thẻ "Chưa tải được lộ trình" kèm "Quay lại"/"Thử lại"; không bị đăng xuất.
5. Thao tác trong màn chi tiết (đổi thứ tự, thêm/xoá stop, tính lại, đổi trạng thái, xoá) khi server chưa sẵn sàng: alert "Máy chủ lộ trình đang khởi động…", không có thay đổi, không bị đăng xuất.
6. Generate: nút hiện "Đang kết nối máy chủ lộ trình…"; nếu server chưa sẵn sàng thì không tạo lộ trình; không tạo bản trùng.
7. Ghi lại `🤖 optimizedBy` trên Render (AI hay fallback).
8. Sau khi có biến EAS: bundle Preview gọi đúng host Render, không gọi `127.0.0.1` hay `10.0.2.2`.

**Bắt đầu nhanh (phiên 12, giữ để tham khảo):**
1. Đọc file này (nhánh `docs/m13-3-session-handoff` nếu Docs #5 chưa merge) và `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md` mục 9–10.
2. Kiểm tra bằng `gh`: Mobile #6 (review? merge?), Mobile `main` (lúc bàn giao `6d5b003`), BE `main` (`b116ca4`), AI #6, Docs #4/#5. GitHub thắng file này: người dùng hay merge giữa các phiên.
3. **Task tiếp theo, theo thứ tự:**
   a. Nếu được phép: cập nhật nhánh PR #6 (worktree `wt-mobile-cold-start`, merge `main` `6d5b003`, push qua `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git`), chạy lại `npm run type-check` + `npm test` (kỳ vọng 46/46), chờ CI (Quality + E2E 11/11).
   b. Khi PR #6 đã được review: **Task B**, BE worktree mới từ `main` `b116ca4`, nhánh `fix/planning-render-port`, `apps/planning-service/src/main.ts` dùng `PLANNING_SERVICE_PORT || PORT || 3003`, thêm test, commit `[fix]: thien support render planning port`, PR riêng.
   c. Nếu người dùng đồng ý (câu hỏi 20): BE PR thêm `AUTH_ENCRYPTION_KEY` vào `environment:` của `core-service` trong `docker-compose.yml` (override CI của Mobile vẫn tương thích).
4. Không fetch/push qua `origin` của 5 clone có credential nhúng.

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

**Thứ tự ưu tiên phiên tiếp theo (cập nhật phiên 10):**

*Trước khi code:*
1. Đọc file này (nhánh `docs/m13-3-session-handoff`, Docs PR #5) và mục 6–8 của `docs/session-logs/2026-12-06-MOBILE-CONNECTIVITY.md`.
2. Kiểm tra GitHub: Mobile #6, #7 (review, merge, comment mới của người dùng), `main` Mobile (`16144fe`?), BE `main` (`b116ca4`?: nếu BE đã thêm `AUTH_ENCRYPTION_KEY` vào compose thì ghi lại), AI #6, Docs #4, #5. Fetch qua URL sạch hoặc `gh`, **không qua `origin` của 5 clone**.
3. Hỏi/đọc quyết định của người dùng cho câu hỏi 19 (REST-03) và 20 (BE compose).

*Việc cụ thể theo quyết định:*
- **REST-03, hướng (a), đề xuất:** trong worktree `wt-mobile-e2e-key` (nhánh `fix/mobile-e2e-auth-encryption-key`, PR #7) hoặc nhánh mới từ `main` nếu người dùng muốn PR riêng. Sửa `scripts/e2e.sh` REST-03: chấp nhận `200` kèm `data.weather` là object **hoặc** `503` có `statusCode:503` (stack không có AI); vẫn FAIL với status khác hoặc 200 thiếu `weather`. Ghi log rõ nhánh nào được chấp nhận. Push → chờ E2E; kiểm PLAN-01..03, AUTH-05 có pass không (Planning generate gọi AI: có thể cũng cần xử lý tương tự, **báo cáo trước khi sửa**).
- **REST-03, hướng (b):** thêm AI giả lập vào stack CI (ví dụ service Node nhỏ trả đúng schema `/weather`), đặt `AI_SERVICE_URL` qua override. Phức tạp hơn; cần người dùng duyệt thiết kế.
- **BE compose (nếu đồng ý):** worktree mới từ BE `main`, nhánh vd. `fix/compose-auth-encryption-key`; thêm `- AUTH_ENCRYPTION_KEY=${AUTH_ENCRYPTION_KEY:?AUTH_ENCRYPTION_KEY is required in .env.docker.local}` vào `core-service`; cập nhật `.env.example`/README Docker nếu có; kiểm bằng `docker compose config` (không `up`, tránh đụng `gastrowise-*`). PR riêng.
- **Sau review #6:** Task B như dưới (mục "cập nhật phiên 9", bước 3).

**Thứ tự ưu tiên (phiên 9, giữ để tham khảo; bước 1–2 đã xong ở phiên 10):**
1. Kiểm tra GitHub: Mobile nhánh `fix/mobile-render-cold-start` (head `33bad9b`?), đã có PR chưa (người dùng có thể đã tự tạo), Docs #5, AI #6, `main` các repo.
2. (**Xong phiên 10: PR #6.**) Nếu chưa có PR: tạo **Mobile PR** từ `fix/mobile-render-cold-start` vào `main` (`gh pr create -R maanxx/KLTN-123-GastroWise-Mobile`). Nội dung PR lấy từ mục 5.6 và mục 10. Ghi rõ phần chưa kiểm chứng: thiết bị thật, biến môi trường EAS. Không merge.
3. Chờ người dùng review. Sau đó làm **Task B** trong worktree BE mới (vd. `wt-be-planning-port`, từ BE `main` `b116ca4`, fetch qua URL sạch):
   - sửa `apps/planning-service/src/main.ts`: `PLANNING_SERVICE_PORT || PORT || 3003`;
   - tách hàm resolve port để test;
   - thêm spec: dùng `PORT` khi không có `PLANNING_SERVICE_PORT`; `PLANNING_SERVICE_PORT` được ưu tiên; mặc định 3003;
   - chạy `npx jest apps/planning-service` và tsc build;
   - commit `[fix]: thien support render planning port`, PR riêng.
4. Tìm gốc lỗi 503 AI trên Render: hỏi người dùng log Core trên Render hoặc quyền probe Modal.
5. Các việc cũ: Việc 4 (AI #6), Phase D, PR AI F9/F10, M13.1.

**Thứ tự ưu tiên (phiên 8, giữ để tham khảo):**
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
| `wt-be-avatar-normalization` | nhánh `feat/restaurant-avatar-normalization` `75760b9`, **chưa push**, sạch | `node_modules` symlink sang clone BE chính; `.temp/avatar-normalization-input/` chứa khảo sát, manifest nháp, E2E. Không xoá |
| `wt-fe-card-redesign` | nhánh `feat/restaurant-card-redesign` `d15de27`, sạch, **FE PR #17 đã merge** (`d9d6c90`): không commit thêm; xoá khi người dùng đồng ý (Q60) | `node_modules` là symlink sang clone FE chính, hiện `?? node_modules`: chỉ `git add` từng file. Dùng để sửa theo review #17 |
| `wt-be-rbac` | nhánh `feat/granular-admin-permissions` `1b3c9f4`, đã push, sạch, **BE PR #54 mở** | `node_modules` symlink (đã ignore); `.temp/rbac-e2e/` (gitignored) chứa script E2E + `results.json` 93/93; `dist/` từ lần build |
| `wt-admin-rbac` | nhánh `feat/granular-admin-permissions` = `2ae18ed`, **chưa commit, chưa push** | `node_modules` symlink (đã ignore). Dùng cho Admin FE RBAC |
| `wt-mobile-cold-start` | nhánh `fix/mobile-render-cold-start` `2d9dbc8`, **PR #6 đã merge** (`5019d76`), sạch | có `node_modules`. Không commit thêm; việc Mobile mới tạo nhánh từ `main` `5019d76`. Xoá khi người dùng đồng ý |
| `wt-be-planning-port` | nhánh `fix/planning-render-port` `6887463`, **PR #52 đã merge** (`11ff293`), sạch | `node_modules` symlink. Không commit thêm. Xoá khi người dùng đồng ý |
| `wt-be-image-integrity` | nhánh `fix/image-placeholder-integrity` `5240d02`, đã push, sạch, **BE PR #53** | `node_modules` symlink sang clone BE chính (cùng lockfile). Dùng để sửa theo review #53 |
| `wt-admin-image-integrity` | nhánh `fix/image-placeholder-integrity` `796c3e1`, đã push, sạch, **Admin PR #6** | `node_modules` symlink sang clone Admin chính (cùng lockfile); có `.next` từ build (không commit) |
| `wt-docs-image-integrity` | nhánh `fix/image-placeholder-integrity` `b3e5ad2`, đã push, sạch, **Docs PR #6** | dùng để cập nhật báo cáo audit (vd. kết quả Atlas) |
| `wt-mobile-e2e-key` | nhánh `fix/mobile-e2e-auth-encryption-key` `d616d3f`, đã push, sạch, **PR #7 đã merge** (`6d5b003`) | không có `node_modules`. Không commit thêm vào nhánh đã merge; việc Mobile mới tạo nhánh từ `main` `6d5b003`. Xoá khi người dùng đồng ý |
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
13. (Đã trả lời ở phiên 10: tạo PR #6.)
18. (Đã trả lời ở phiên 10: sửa, PR #7.)
19. (Đã trả lời ở phiên 11: chấp nhận 503 đúng contract, chặn 200; đã merge trong #7.)
20. (Phiên 10) Có tạo BE PR thêm `AUTH_ENCRYPTION_KEY` vào `docker-compose.yml` (`core-service`) không?
14. (Phiên 9) Ai tạo biến môi trường EAS `preview` và publish update mới? Claude chỉ làm khi được phép và có quyền vào project Expo của owner `minhman910`.
15. (Phiên 9) Có cung cấp log Core trên Render, hoặc cho phép probe Modal (chỉ đọc), để tìm gốc lỗi 503 AI không?
16. (Phiên 9) Có nâng gói Render, hoặc dùng cron ping `/health` trong thời gian demo, để tránh cold start không? Có đặt Health Check Path là `/health/ready` không?
17. (Phiên 9) Người test mở link Preview bằng Expo Go hay development/preview build?
23. (Phiên 12) Có tạo BE PR để Planning `jwt.strategy` trả 503 (không phải 401) khi Core không phản hồi không? (Gốc của lỗi đăng xuất khi cold start.)
24. (Phiên 12) Có tạo Mobile PR sửa nhãn "AI tối ưu" theo `optimizedBy` không?
25. (Phiên 12) Có muốn thêm `--clear-cache` vào script `update:preview` không?
26. (Phiên 13) Render chạy Planning bằng Dockerfile hay bằng Node native? Nếu bằng Dockerfile, có cần PR riêng để `HEALTHCHECK`/`EXPOSE` trong `apps/planning-service/Dockerfile` theo `PORT` không? Cần xác nhận Render không đặt `PLANNING_SERVICE_PORT`.
27. (Phiên 13) Có giữ hành vi mới "port sai định dạng thì dừng khi khởi động" trong BE #52 không, hay chỉ cần đổi thứ tự ưu tiên?
28. (Phiên 13) File secret tạm `GastroWise/ai-fix-e2e/core.env` (quyền 600, ngoài mọi repo) vẫn còn: có xoá không? (giống câu hỏi 9)
29. (Phiên 15) Khi nào có DB user Atlas **chỉ có quyền `read`**? Nên cấp qua biến môi trường (vd. `ATLAS_READONLY_URI`) trong terminal chạy Claude Code, không dán vào chat. Kiểm tra trên database nào?
30. (Phiên 15) Có bỏ `generateFallbackReviews` (5 review giả) không? Đề xuất: trả danh sách rỗng, client hiện "Chưa có đánh giá".
31. (Phiên 15) Có bỏ nút "Simulate AI Scan" của Admin (lưu món cố định vào thực đơn thật), hay gắn nhãn demo?
32. (Phiên 15) Có thay fallback ảnh picsum/Unsplash ở Web, Admin, Mobile bằng placeholder trung tính ("Chưa có ảnh") không? Mỗi client một PR.
33. (Phiên 15) Ba quán `293458`, `32082`, `222302` dùng chung một ảnh: giữ, xoá ảnh, hay tìm ảnh thật?
34. (Phiên 15) Có làm task dọn ảnh Unsplash do owner/admin đã lưu vào `menu_items.image` không (chỉ sau khi Atlas chỉ đọc cho số liệu; có dry-run)?
35. (Phiên 15) Có bỏ các giá trị bịa khác trong `mapRestaurantToDTO` (số điện thoại, giá, giờ mở cửa, địa chỉ) không? Cần rà client giống ảnh.
36. (Phiên 15) Có xoá các worktree của PR đã merge (`wt-mobile-cold-start`, `wt-be-planning-port`, `wt-mobile-e2e-key`, `wt-be-ai-fix`, `wt-fe-ai-fix`, `wt-admin-m13-3`, `wt-be-m13-3`) không?
37. (Phiên 16) Task code tiếp theo: Admin "Simulate AI Scan" (đề xuất), BE validate URL ảnh, hay BE bỏ review giả? "Simulate AI Scan": bỏ hẳn, hay giữ làm demo (chỉ điền form, không tự lưu, có nhãn)?
38. (Phiên 16) Gỡ 9 avatar khỏi repo BE: chỉ xoá ở commit mới + `.gitignore`, hay rewrite lịch sử Git? Có cần báo người dùng có avatar trong đó không?
39. (Phiên 16) Ảnh sẽ lưu ở đâu khi có upload thật: object storage bên ngoài (nhà cung cấp nào) hay ổ đĩa bền vững gắn vào Core trên Render? Có ngân sách không?
40. (Phiên 16) Có duyệt thêm các trường metadata nguồn ảnh tuỳ chọn (`imageSource`, `imageSourceUrl`, `imageUpdatedBy`, `imageUpdatedAt`, `imageVerifiedAt`) không? Nguồn ảnh thật để import (manifest) do ai cung cấp, bản quyền thế nào?
41. (Phiên 16) Mobile "AI Nutri" (mô phỏng): gắn nhãn demo hay nối với `search-by-image` thật?
42. (Phiên 17) Có chấp nhận ODbL (ghi "© OpenStreetMap contributors" và share-alike) cho dữ liệu OSM không? Có cần hỏi giảng viên không?
43. (Phiên 17) Ngưỡng public cho quán mới: chỉ T3 (xác minh thủ công), hay cho cả T2 (≥ 2 nguồn) kèm Admin duyệt?
44. (Phiên 17) Danh mục: chỉ `restaurant`, hay cả `fast_food`, `food_court`, `cafe`?
45. (Phiên 17) Địa lý: nội thành TP.HCM cũ trước, hay TP.HCM mới sau sáp nhập?
46. (Phiên 17) Duyệt các trường provenance/xác minh (mục 5.2 của Docs #8), hay chỉ lưu trong manifest batch?
47. (Phiên 17) Thứ tự PR P0: mapper (Q35) → lọc visibility AI/Core → normalizer OSM. Có đồng ý không?
48. (Phiên 17) Cho phép cài `osmium`/`duckdb`, tải Geofabrik và Overture/FSQ (FSQ cần tài khoản Hugging Face đồng ý điều khoản) về máy local không?
49. (Phiên 17) Cho phép ghi `gastro_core_test` local ở P1 không? Ai sẽ xác minh T3?
50. (Phiên 17) Quyền dùng 178 avatar CDN ShopeeFood của Cluster01? Xử lý `crawl_shopeefood.py` thế nào (gỡ, hay ghi cảnh báo)?
51. (Phiên 17) Đã thu hồi token GitHub bị lộ trong `origin` chưa (nhắc lại câu hỏi 6, nay khẩn cấp hơn)?
52. (Phiên 18) Cho phép push nhánh BE `feat/restaurant-avatar-normalization` (`75760b9`) ngay (chỉ công cụ, chưa có dữ liệu), hay chờ sau khi chạy xong `apply`?
53. (Phiên 18) Render (Core) có dùng `cluster01/gastrowise` không? Nếu có, `apply` sẽ ghi production: xác nhận lại trước khi chạy.
54. (Phiên 18) Khi nào đặt được `ATLAS_READONLY_URI`, `ATLAS_WRITE_URI`, `ATLAS_EXPECTED_HOST_PREFIX`, `CLOUDINARY_*`, `PEXELS_API_KEY` (hoặc `UNSPLASH_ACCESS_KEY`)?
55. (Phiên 18) 5 quán tên chung chung (Thiên Trù, MEO Food & Drinks, Ăn Vặt Mai, Lilliput, KOKO): ai xác định món đặc trưng, hay để nguyên?
56. (Phiên 18) Có cần hiển thị nhãn "ảnh minh hoạ" cho quán dùng ảnh thay thế không? (Hiện không có trường ghi nguồn trong DB.)
57. (Phiên 18) 7 quán chỉ có ảnh không gian quán và 4 quán chỉ có logo thương hiệu: giữ nguyên hay đưa vào đợt sau?
58. (Phiên 19) Có tạo BE PR để `mapRestaurantToDTO` thôi trả `status: 'open'` (và giá/giờ/rating mặc định) khi dữ liệu thiếu không? Contract đề xuất: `null`. FE #17 đã xử lý `null`; cần rà Admin và Mobile trước.
59. (Phiên 19) FE #17: giữ nhãn "Đang hoạt động" cho `status: open`, hay đổi chữ khác, hay chỉ hiện badge khi `closed`/`pending`?
60. (Phiên 19) Sau khi #17 merge, có xoá worktree `wt-fe-card-redesign` không? Có sửa `.agents/AGENTS.md` của FE (trỏ tới `docs/01…08` không tồn tại, đường dẫn BE sai) trong một PR riêng không?
61. (Phiên 19, phần 2) Review BE #54: đồng ý danh mục 22 permission và các quy tắc mục 9 không? Đặc biệt: admin thiếu `restaurants.approve` tạo quán ở trạng thái `pending`; owner không vào `/admin/reviews`; người tạo lộ trình luôn thao tác được lộ trình của mình.
62. (Phiên 19, phần 2) Sau khi deploy BE, ai cấp quyền cho các admin hiện có, và cấp bộ quyền nào? Có cần script cấp hàng loạt (dry-run riêng, người dùng tự chạy) không?
63. (Đã trả lời ở phiên 20: bắt đầu ngay dựa trên contract #54; đang làm.)
64. (Đã trả lời ở phiên 21: có, hướng A, BE #55.) (Phiên 19, phần 2) Owner trong Portal có cần xem review của nhà hàng mình không (cần thêm endpoint owner-scoped), hay ẩn trang Reviews như hiện tại?
65. (Phiên 19, phần 2) Có xoá alias `restaurant_owner` khỏi `roles.enum.ts` không (PR riêng)?
66. (Phiên 20) Đồng ý luật route ở mục 9 không? Đặc biệt: `/ai-insights` và Dashboard mở cho mọi role Portal (từng widget tự ẩn theo quyền); owner không vào `/reviews`; trang Users không cho tự quản lý chính mình.
67. (Đã trả lời ở phiên 21: giữ suy ra từ món, không cấp ngầm `restaurants.read`.) (Phiên 20) Admin chỉ có `menu.*` (không có `restaurants.read`): danh sách quán để chọn được suy ra từ các món đã có. Chấp nhận, hay bắt buộc cấp kèm `restaurants.read`?
68. (Phiên 20) Có muốn điều tra workflow backup MongoDB theo lịch của BE đang thất bại liên tục không (task riêng, chỉ đọc log Actions trước)?
69. (Đã trả lời ở phiên 21: có, đã commit local `e94d98a`, `d2241ba`.) (Phiên 20) Có cho phép commit WIP Admin FE vào nhánh local (không push) để tránh mất code trước khi test xong không?
70. (Đã trả lời ở phiên 22: chấp nhận, tích hợp ngay.) (Phiên 21) Contract BE #55 (mục 8) đã chấp nhận chưa? Admin FE có tích hợp Owner Reviews ngay trên contract này (trước khi #55 merge) không?
71. (Đã trả lời ở phiên 22: `analytics.read` cho mọi thống kê tổng hợp, kể cả review; danh sách chi tiết cần `reviews.read`.) (Phiên 21) Dùng `analytics.read` để gate top yêu thích, biểu đồ hoạt động và AI Insights; dùng `reviews.read` để gate thống kê review trên Dashboard (kể cả khi endpoint BE công khai). Đồng ý không?
72. (Đã trả lời ở phiên 22: có, chỉ đọc, phân biệt rõ trên giao diện.) (Phiên 21) Owner có được xem review đã bị ẩn (`hidden`) của quán mình trong `/admin/owner/reviews` không (hiện: có, chỉ đọc)?
73. (Đã trả lời ở phiên 22: bỏ ngay trong task Admin FE, kể cả CSV.) (Phiên 21) Có tạo task riêng để bỏ dữ liệu giả trên Dashboard và AI Insights (`activityChartData`, '+28.4%', '89%', '15%') không?
74. (Phiên 22) `/favorites/top` bịa số lượt lưu khi chưa có ai lưu quán. Admin FE nên: (a) ẩn "Top yêu thích" và "Món viral" cho tới khi BE sửa; (b) dò chữ ký fallback (`count` = 24, 21, 18…) để hiện "Chưa có dữ liệu"; hay (c) chờ BE? Đề xuất: (b) tạm thời + task BE.
75. (Phiên 22) Biểu đồ hoạt động: tính lượt tạo lộ trình theo ngày từ `GET /itineraries/all` (cần `itineraries.read`, ngoài `analytics.read`) và bỏ series "đặt bàn" (không có dữ liệu), hay bỏ hẳn biểu đồ?
76. (Phiên 22) Có tạo PR BE riêng để: (a) `/reviews/stats` không trả 85/5/10% và 4.8 khi rỗng; (b) `/favorites/top` không bịa `count`; (c) #55 từ chối pin/feature review `hidden` (Q72)? (c) sửa thẳng trên #55 hay PR sau?
77. (Phiên 22) "Ghim" review có cần đẩy review lên đầu danh sách không? Hiện #55 chỉ sắp theo `isFeatured`, `createdAt`.
78. (Phiên 22) Review bị ẩn mà trước đó đã được ghim/nổi bật: owner có được bỏ ghim/bỏ nổi bật không (đề xuất hiện tại: không, chỉ đọc hoàn toàn)?
79. (Phiên 23) Xác nhận các phương án Claude tạm chọn cho Q74, Q75, Q77, Q78 (log phiên 23, mục 4)?
80. (Phiên 23) Gộp #54 + #55 làm đỏ `owner-reviews.spec.ts:671` (test giả định admin không cần `reviews.moderate`). Sửa trên #55 trước khi merge, hay để PR merge sau sửa?
81. (Phiên 23) Có tạo PR BE riêng cho các điểm ở log phiên 23, mục 7 (stats/favorites bịa số, chặn pin/feature review ẩn, sắp theo `pinnedAt`, escape `search` của `/admin/reviews`) không?
82. (Đã trả lời ở phiên 24, phần 2: đồng ý; đã làm `510ac8e`, Admin FE PR #7.) (Phiên 23) Sau khi E2E đạt: squash 2 commit WIP + phần chưa commit thành 1 commit `[feat]: thien implement granular admin permissions`, push và mở PR Admin FE (không merge)?
83. (Phiên 23) Có xoá worktree tạm `wt-be-e2e-rbac-owner` sau khi xong E2E không?
84. (Phiên 24) `/settings` không có trên sidebar (cả `main`), chỉ mở được qua URL. Có muốn thêm mục "Cài đặt" vào sidebar không (task riêng)?
85. (Phiên 24) Bộ E2E Admin (`run_api.py`, `ui_e2e.mjs`, `up.sh`…) đang chỉ có ở local trong `.temp` (gitignored). Có đưa vào repo (ví dụ `e2e/` của Admin FE, không kèm secret) để tái sử dụng không?
86. (Đã giải quyết ở phiên 24, phần 2: BE đã merge, PR #7 mở Ready.) (Phiên 24) PR Admin FE nên mở ở dạng **Draft** cho tới khi BE #54 và #55 merge, hay mở Ready ngay (ghi rõ phụ thuộc)? Đề xuất: Draft.
87. (Phiên 24, phần 2) CI của BE `main` đỏ từ `d14aa27` (`owner-reviews.spec.ts`, "admin keeps using the existing review moderation API", mong 200 nhưng 403 là đúng sau #54). Có cho mở PR BE riêng để sửa spec (cấp `reviews.moderate` cho admin trong test) không? (Thay cho Q80.)
88. (Phiên 25) Cho phép commit + push nhánh BE `feat/local-demo-accounts` và mở PR (seed tài khoản demo local, không merge) khi kiểm thử xong? Hay muốn commit ngay để tránh mất code?
89. (Phiên 25) Mật khẩu demo: dùng giá trị ngẫu nhiên Claude đã sinh trong `.local-demo/env.sh`, hay bạn tự đặt `GASTROWISE_DEMO_PASSWORD` (xoá `env.sh` rồi chạy `make-env.sh`)?
90. (Phiên 25) Nếu xác nhận `GET /reviews/all` (công khai) trả review `hidden`: có mở PR BE riêng thêm guard (chỉ admin `reviews.read`) không? Cần rà Web/Mobile/Admin đang gọi endpoint này.
91. (Phiên 25) Review mới khi AI lỗi: để `aiSentimentLabel` trống (chờ quét lại) thay cho `NEUTRAL` giả không (PR BE riêng)?
92. (Phiên 25) Limiter đăng nhập 10 lần/15 phút mỗi IP (tính cả lần thành công): giữ nguyên, hay chỉ đếm lần thất bại cho key IP (đổi auth, cần quyết định)? Với demo trên một máy, hiện phải restart Core.
93. (Phiên 25) `seed-demo.ts` hardcode mật khẩu cho 12 user demo và có chế độ Atlas staging: có chuyển sang `GASTROWISE_DEMO_PASSWORD` không (PR riêng)?
94. (Phiên 25) Có xoá các worktree `wt-demo-*` và volume `gw-demo-mongo-data` khi xong task không?
95. (Phiên 25) "AI Nutrition" trong đề bài ứng với endpoint nào? (BE không có endpoint nutrition riêng; Mobile "AI Nutri" là mô phỏng, Q41.)
    - Phiên 26: Web `/ai-nutri` dùng trường `nutrition` của `POST /restaurants/search-by-image`. Đã kiểm thử ở mục đó. Còn hỏi: Mobile có cần dùng chung endpoint này không?
    - (Q88 đã xong: PR #57. Q89 đã xong: người dùng tự đặt mật khẩu.)
96. (Phiên 26) **Bảo mật, trước deploy:** `POST /auth/login` với email không tồn tại trả `404 "User with email … not found"`, còn sai mật khẩu trả `401`, nên dò được email đã đăng ký. Có cho mở PR BE đổi về `401 Invalid credentials` cho cả hai trường hợp (đổi hành vi auth) không?
97. (Phiên 26) Copilot: hỏi "phở" trả quán không liên quan kèm câu "rất phù hợp"; khi AI tắt trả "chưa có dữ liệu". Sửa ở AI (xếp hạng theo món) và Core (thông báo AI không khả dụng) không?
98. (Phiên 26) Model ảnh nhận ảnh phở (có nhãn) thành "Bun" 0.56 nhưng `isConfident: true`. Có đánh giá lại ngưỡng hoặc độ chính xác trên tập valid (task AI riêng) không?
99. (Phiên 26) Mobile: số điện thoại giả `0912345678`, điểm mặc định 4.8, ảnh Unsplash fallback. Có mở PR Mobile bỏ các giá trị này (giống FE #18) không?
(Phiên 28: Q87 → PR #58, Q96 → PR #59, đã xong phần code; chờ review/merge.)
101. (Phiên 28) Issue #60: forgot/reset password và register vẫn lộ email. Có muốn đổi sang trả lời chung ("nếu email tồn tại, mã đã được gửi"), chấp nhận thay đổi UX trên Web/Mobile không?
102. (Phiên 29) BE PR #61 trùng PR #58 (cùng sửa Q87; #58 có thêm test phủ định). Cho đóng #61 không merge, xoá nhánh `fix/owner-reviews-spec-permissions` và worktree `wt-be-fix-owner-reviews-spec` không? **Đã trả lời (phiên 29): đóng #61, đã xoá nhánh + worktree.**
103. (Phiên 29) Issue #60: đồng ý hướng (1) `forgot-password` luôn 200 "nếu email đã đăng ký, mã đã được gửi"; (2) `reset-password`/`reset-password-2fa` trả chung "email hoặc mã không hợp lệ" (kể cả banned, chưa bật 2FA); (3) `register` giữ thông báo trong PR này (đổi sang xác minh email là task khác)? PR BE trước, Web + Mobile sau?
104. (Phiên 29) Cho đọc log workflow `Scheduled MongoDB Encrypted Backup` để tìm nguyên nhân fail (chỉ đọc, không chạy lại)? Secret `BACKUP_MONGO_URI` (Q6) đã được cấu hình chưa?
105. (Phiên 29) Xoá 4 nhánh remote BE đã merge (`fix/public-review-visibility`, `feat/local-demo-accounts`, `fix/q96-prevent-email-enumeration`, `fix/q87-owner-reviews-ci`) và các worktree tương ứng? (Không xoá `wt-be-avatar-normalization`.)
106. (Phiên 30) Ẩn dữ liệu demo bằng bộ lọc BE (`isDemo`/`gastrowise_demo`) **trước** khi có quán thật được duyệt (web production chỉ còn khoảng 1 quán), hay chờ đến khi có đủ quán thật? Ngưỡng tối thiểu là bao nhiêu?
   - **APPROVED (phiên 52):** BE loại quán Demo khỏi mọi API công khai (BE-2); không xoá dữ liệu Demo.
107. (Phiên 30) Giỏ hàng, đặt đơn, đặt bàn trên Web (không có API thật): ẩn hẳn, hay hiện "Sắp ra mắt" (không báo thành công)?
108. (Phiên 30) Số `0909943237` ở Footer/FloatingSidebar có phải hotline thật không?
109. (Phiên 30) Trang cookies/privacy/support/terms: người dùng cung cấp nội dung, hay tạm ẩn link?
110. (Phiên 30) Cấp `ATLAS_READONLY_URI` (user Atlas chỉ có quyền `read`, đặt qua biến môi trường, không dán vào chat) để xác định DB production và chạy dry-run không? Render Core/Planning đang trỏ DB nào (`gastro_core`, `gastro_core_staging` hay `gastrowise`)?
111. (Phiên 30) Ai duyệt thủ công 178 quán Cluster01? Tiêu chí tối thiểu là gì (link nguồn còn hoạt động, khớp Google Maps, còn mở cửa)?
112. (Phiên 30) Có chấp nhận công khai quán thiếu giá (46) và quán không ảnh hoặc ảnh sai (21, ẩn ảnh) với nhãn "Chưa có …" không?
   - **APPROVED (phiên 52):** có; FE hiện "Chưa có thông tin giá", "Chưa có hình ảnh"; thiếu giá/ảnh không chặn duyệt (Q189).
113. (Phiên 30) Không công khai 760 review Foody, chỉ giữ điểm tổng hợp có ghi nguồn "Điểm từ Foody": đồng ý không?
114. (Phiên 30) Quán "Mì Vịt Tiềm Minh Mẫn" (`6b1cc91e24655c94c5f1212b`) tạo trên production lúc 2026-12-12 04:10 UTC: ai tạo, giữ hay ẩn?
115. (Phiên 30) Vì sao Render chưa deploy `d8d3811` (auto-deploy, lỗi build)? Người dùng kiểm tra dashboard Render, hoặc cho Claude quyền đọc qua Render API?
(Phiên 29: Q87 → #58 merged, Q96 → #59 merged, Q90/F2 → #56 merged.)
100. (Phiên 26) Production super_admin: repo không có cơ chế bootstrap an toàn (seed demo chỉ cho DB loopback). Muốn dùng cách nào: script một lần có xác nhận, chạy tay qua mongosh có kiểm soát, hay lệnh CLI riêng?
21. (Đã trả lời ở phiên 12: được cập nhật nhánh PR #6, đã làm.)
22. (Phiên 11, phiên 12 đã làm một phần: PLAN-01 đã log solver nhưng chưa siết.) Có muốn siết PLAN-01 (đòi `stops` không rỗng) hoặc luôn thu log container trong E2E để biết Planning dùng AI optimizer hay fallback không?
116. (Phiên 31) Xoá nhánh remote Admin `feat/bulk-restaurant-approval` (đã merge) và worktree `wt-admin-bulk-approval` không? (cùng loại với Q105.)
117. (Phiên 31) Có muốn chạy E2E UI cho bulk approval trên stack `.local-demo` (DB local, tài khoản `admin_full`/`admin_none`, có tạo quán chờ duyệt mẫu trong DB local) không?
118. (**Đã trả lời phiên 36:** ưu tiên RF-DETR Apache-2.0, benchmark YOLO trước khi quyết định thay; chưa thay model.) (Phiên 32) License YOLO: `ultralytics` AGPL-3.0 áp lên cả model đã fine-tune; AI repo public nhưng không có LICENSE. Chọn (a) giữ YOLO và công bố mã nguồn theo AGPL-3.0 (hỏi giảng viên/nhóm; Mobile đang ghi MIT), hay (b) lên kế hoạch chuyển sang RF-DETR (Apache-2.0)?
119. (**Đã trả lời phiên 36:** Bảng thành phần thực phẩm Việt Nam 2007 + USDA; phải xác minh license và ghi nguồn.) (Phiên 32) Có được dùng số liệu Bảng thành phần thực phẩm Việt Nam 2007 (Viện Dinh dưỡng) trong sản phẩm không, hay chỉ dùng USDA FDC (CC0) + công thức nhóm tự cân?
120. (**Đã trả lời phiên 36:** nhóm tự cân công thức và chụp benchmark.) (Phiên 32) Ai cân/ghi công thức chuẩn và chụp bộ benchmark món Việt có cân?
121. (**Đã trả lời phiên 36:** bắt đầu N0, chuẩn bị dữ liệu N1. N0 đã làm: AI PR #8.) (Phiên 32) AI Nutrition bắt đầu từ N0 (đề xuất), hay N0 + N1 cùng lúc?
122. (**Đã trả lời phiên 36:** tối đa 5 ảnh/lần, 8 MB/ảnh.) (Phiên 32) Giới hạn ảnh mỗi lần phân tích (đề xuất 5 ảnh, 8 MB/ảnh)?
123. (**Đã trả lời phiên 36:** lưu lịch sử, yêu cầu đăng nhập.) (Phiên 32) Có lưu lịch sử phân tích dinh dưỡng theo người dùng không? Endpoint công khai hay yêu cầu đăng nhập?
124. (**Phiên 36:** ưu tiên ảnh tự chụp và dataset có license rõ; nguồn gốc 1000 ảnh hiện có vẫn chưa rõ.) (Phiên 32) Nguồn gốc dataset 1000 ảnh trong repo AI (Roboflow workspace nào, license gì)?
125. (Phiên 32) Ai đã duyệt 103 quán Cluster01 trên production sau phiên 31? Có chủ ý công khai 22 quán thiếu giá và 8 quán ảnh sai không (liên quan Q112, N11)?
126. (Phiên 32) Free-First: giữ `react-leaflet` (Hippocratic-2.1) và ghi nhận trong báo cáo, hay thay bằng Leaflet thuần (BSD-2)?
127. (Phiên 32) Free-First: có gỡ `puppeteer` khỏi dependency BE không (không dùng trong `apps/`/`libs/`; cần xác nhận các script crawl ngoài `apps/`)?
128. (Phiên 32) Sao lưu: chọn nơi lưu S3-compatible có Object Lock nào (vd. Cloudflare R2 hoặc Backblaze B2 free tier, cần xác minh) để không phát sinh chi phí?
129. (Đã xong ở phiên 33: báo cáo Free-First đã hoàn tất.)
130. (Phiên 33) Avatar bền vững (F1): lưu trong MongoDB GridFS (không thêm dịch vụ, tốn dung lượng Atlas 512 MB, đề xuất) hay Cloudinary Free (cần tài khoản)? Có nén ảnh về kích thước nhỏ (vd. 256 px) không?
131. (Phiên 33) Model sentiment `5CD-AI/Vietnamese-Sentiment-visobert` không khai báo license: giữ và ghi rủi ro trong báo cáo đồ án, hay khảo sát model có license rõ?
132. (Phiên 33) Chọn license cho BE/FE/Admin/AI (đang public, không có file LICENSE; BE ghi `UNLICENSED`)? Liên quan Q118 (AGPL).
134. (Phiên 33, phần 2) Avatar: có muốn nén/resize ảnh (phía client trước khi upload, hoặc thêm `sharp` ở BE: dependency mới, `libvips` LGPL) hay giảm giới hạn từ 5 MB xuống 1–2 MB để tiết kiệm dung lượng Atlas không?
135. (Phiên 33, phần 2) BE repo public đang track 9 file avatar trong `uploads/avatars/` (có vẻ là ảnh người dùng thật): giữ (để URL cũ còn chạy trên Render) hay gỡ khỏi git (cần xử lý URL cũ, có thể cần xoá khỏi lịch sử)?
133. (Phiên 33) Domain `gastrowise.app` (QR chia sẻ lịch trình trên Mobile trỏ vào đây) có thuộc nhóm không? Nếu không, QR nên chứa link gì (deep link app, hay link web Vercel)?
136. (**Đã trả lời phiên 36:** (a) giữ số viết tay trong `/predict-food`, ghi nhận chưa xác minh; package mới không dùng, thiếu dữ liệu → `null`.) (Phiên 35) AI Nutrition N0: ẩn ngay số dinh dưỡng viết tay hiện tại ("Chưa có dữ liệu" cho tới N1, đề xuất), hay giữ tạm với nhãn "tham khảo, chưa có nguồn"?
137. (**Đã trả lời phiên 36:** S/M/L + gram + số đơn vị.) (Phiên 35) Điều chỉnh khẩu phần: cho cả S/M/L, gram và số đơn vị (đề xuất), hay chỉ S/M/L?
138. (**Đã trả lời phiên 36:** cộng các món được chọn, cho bỏ chọn món trùng, không tự gộp.) (Phiên 35) Nhiều ảnh: mặc định cộng mọi món và cho bỏ chọn/đánh dấu trùng (đề xuất), hay hỏi "các ảnh có phải cùng một bữa?" trước khi tính tổng?
139. (**Đã trả lời phiên 36:** FE tính xem trước, BE tính chính thức khi xác nhận.) (Phiên 35) Tính lại khi chỉnh khẩu phần: client tính ngay bằng `per100g` + server `/recalculate` khi chốt (đề xuất), hay chỉ server?
140. (**Đã trả lời phiên 36:** benchmark trên Modal app riêng, không ảnh hưởng production, có giới hạn chi phí.) (Phiên 35) Triển khai: giữ Modal (credit $30/tháng) và cho đo trên một app Modal thử nghiệm riêng (không phải app production) ở N2, hay chỉ đo local?
141. (**Đã trả lời phiên 36:** Mobile làm sau FE.) (Phiên 35) Mobile (thay màn hình AI Nutri giả) làm cùng đợt với FE (N4b) hay để sau?
142. (**Đã trả lời phiên 36:** tách `/ai-nutri` khỏi luồng tìm quán bằng ảnh.) (Phiên 35) Tách trang `/ai-nutri` khỏi luồng tìm quán bằng ảnh (đề xuất, giữ link "Tìm quán có món này"), hay gộp chung một trang?
143. (Phiên 36) PR hardening nghiệp vụ A (ảnh hỏng → 400 không lộ `str(e)`, `run_in_threadpool` + lock, `YOLO_AUTOINSTALL=False` trên Modal): làm ngay sau khi merge AI #8 không? Có xem lại CLAHE (giảm top-1 0.70 → 0.66) trong cùng PR hay PR riêng?
144. (Phiên 36) Dọn worktree/nhánh cũ đã merge (`wt-be-avatar-storage`, `wt-be-q87`, `wt-be-q96`, `wt-fe-honest-detail`, `wt-admin-bulk-approval`...)? Chỉ xoá khi người dùng đồng ý.
143b. (Phiên 37) Q143 vẫn mở: người dùng giao N1 trước, chưa quyết định PR hardening A.
145. (Phiên 37) Có xin phép Viện Dinh dưỡng / NXB Y học dùng Bảng thành phần thực phẩm Việt Nam 2007 (hoặc 2017) trong dataset sản phẩm không? Nếu chưa, N2 chỉ dùng USDA (CC0) và ghi giới hạn.
146. (Phiên 37) Có hiển thị số tham chiếu FNDDS (proxy, công thức Mỹ) cho phở/gỏi cuốn với nhãn "tham khảo" khi chưa có công thức cân, hay giữ `no_data` (đề xuất)?
147. (Phiên 37) Lớp `Bun` đại diện món nào: bún thịt nướng (đang tạm chọn), bún bò Huế, bún chả, hay cho người dùng chọn biến thể sau khi nhận diện?
148. (Phiên 37) Quy trình cân của nhóm: số mẫu (đề xuất ≥ 3 quán × ≥ 2 suất), cân thành phẩm hay nguyên liệu sống, cân chính xác 1 g, ai cân, khi nào?
149. (Phiên 37) Hao hụt khi nấu: cân nguyên liệu ở trạng thái đã nấu (đề xuất) hay dùng hệ số retention/yield của USDA?
150. (Phiên 37) Chả lụa, tía tô/kinh giới chưa có nguồn: dùng nhãn dinh dưỡng sản phẩm chả lụa đóng gói (kèm ảnh nhãn làm bằng chứng), để tía tô `unmapped`, hay chờ Q145?
151. (Phiên 37) License cho dữ liệu nhóm tự cân và ảnh tự chụp (liên quan Q132), ví dụ CC BY 4.0?
152. (Phiên 38) 4 nguyên liệu `CLOSE` thiếu `match_note` (`chili_red_raw`, `lettuce_raw`, `shrimp_cooked`, `soy_sauce`) đang bị chặn: Claude soạn ghi chú từ mô tả bản ghi FDC (cần tải lại dump) và người dùng duyệt (đề xuất), hay nhóm tự viết?
153. (Phiên 38) Phạm vi N2: chỉ **N2a** engine thuần trong repo AI (không route, không Modal, không BE/FE; đề xuất), hay gồm cả **N2b** API `/nutrition/*` trên Modal app riêng?
154. (Phiên 38) Có cho Claude rà lại 7 nguyên liệu proxy (`beef_broth`, `baguette_vn`, `liver_pate`, `mayonnaise`, `cooking_oil`, `tapioca_starch`, `vinegar`) để tìm bản ghi FDC gần hơn (chỉ đổi mapping qua `fdc_extract --fill`/`--check`, không gõ tay số) không?
152b. (Phiên 39) Đề xuất cụ thể cho Q152 (xem `HANDOFF_SESSION_39.md` mục 5): duyệt note cho `chili_red_raw`, `lettuce_raw`, `soy_sauce`? `shrimp_cooked` giữ FDC 171971 (119 kcal, có thể có phụ gia giữ nước) + note, hay đổi 175180 "Crustaceans, shrimp, cooked" (99 kcal)?
154b. (Phiên 39) Đề xuất cụ thể cho Q154: chuyển `cooking_oil` và `tapioca_starch` sang CLOSE + note (đề xuất), `vinegar` tuỳ; giữ PROXY cho `beef_broth`, `baguette_vn`, `liver_pate`, `mayonnaise`?
155. (Phiên 39) N2b: API trả thẳng `DishNutrition` (có `data_quality`, `blockers`) và chỉ đưa món `recipe_derived` vào `NutritionLookupResult`/catalog (đề xuất), không bao giờ dùng `available` cho `reference_proxy`?
156. (Phiên 39) Có bắt buộc Q151 (license dữ liệu nhóm tự cân; nguồn `team_weighed_recipes` đang `unverified`) trước khi một món được `recipe_derived` không? Hiện `dish_readiness()` chỉ kiểm nguồn số dinh dưỡng, không kiểm nguồn gram.
146c. (**Đã trả lời phiên 40:** số FNDDS chỉ trả khi caller yêu cầu, ghi rõ là tham khảo → `include_reference_values` + `reference_notice`.)
153b. (**Đã trả lời phiên 40:** N2b API, chỉ repo AI, Modal app riêng, không deploy; endpoint ảnh chưa giao → Q160.)
155b. (Phiên 40) Đã làm theo đề xuất Q155 (API trả `DishNutrition` trong `DishResponse`; `EMPTY_CATALOG`/`NutritionLookupResult` không dùng, không đổi): xác nhận khi review AI #11?
156b. (**Đã trả lời phiên 40: bắt buộc.** Cổng server-side đã cài; `team_weighed_recipes` `unverified` → mọi món bị chặn. Mở khoá cần Q151 + PR dữ liệu riêng.)
157. (Phiên 40) Có deploy Modal app `gastrowise-ai-nutrition` (tạo secret `gastrowise-ai-nutrition-secrets` chỉ chứa `INTERNAL_AI_KEY`; credit miễn phí, 512 MB, `scaledown_window=60`) không? Dùng key riêng hay chung với app production?
158. (Phiên 40) Sửa lỗi có sẵn: `main.py` trả 500 khi body JSON có `NaN`/`Infinity` (handler 422 mặc định trả lại input) trong PR hardening nghiệp vụ A riêng (gộp Q143) không?
159. (Phiên 40) Thêm provenance theo từng công thức (ai cân, quy trình, license, `verified`) vào schema N1 thay cho cổng mức nguồn `team_weighed_recipes`? Đây là thay đổi contract N1/N2a, cần duyệt riêng.
160. (Phiên 40) Endpoint ảnh: làm `POST /nutrition/analyze` (≤ 5 ảnh × 8 MB, `best.pt` chạy trong app nutrition) ở AI trước N3, hay BE gọi `/predict-food` có sẵn rồi map `food_name`/`model_class` → `dish_key`?
155c. (**Đã trả lời phiên 41:** contract AI N2b là nguồn chuẩn; BE giữ nguyên `official`/`data_quality`/`blockers`/`reference_notice`, không tính lại, không đổi `null` thành `0`, không tạo `available`.)
157b. (**Đã trả lời phiên 41:** key riêng cho app nutrition, không dùng key production; chưa deploy Modal; chỉ cấu hình local; không sửa biến Render/production.)
160b. (**Đã trả lời phiên 41 cho N3a:** tách endpoint ảnh; N3a chỉ có 4 endpoint text. Luồng ảnh vẫn chưa lên lịch.)
161. (Phiên 41) Bật Express `trust proxy` cho Core trên Render (PR riêng) để rate limit theo IP thật của client không? Hiện `req.ip` sau proxy Render có thể là IP proxy, nên limiter (cả auth lẫn nutrition) có thể thành chung cho mọi client. Cần xác minh header của Render.
162. (Phiên 41) Mức rate limit nutrition 60/phút (GET) và 30/phút (POST portion), theo IP và route, có phù hợp không?
163. (Phiên 41) Thứ tự deploy sau khi merge BE #63? Đề xuất: (1) người dùng tạo secret `gastrowise-ai-nutrition-secrets` (key mới) và chạy `modal deploy modal_nutrition_app.py`; (2) đặt `NUTRITION_AI_SERVICE_URL` + `NUTRITION_INTERNAL_AI_KEY` cho Core trên Render; (3) Claude probe chỉ đọc. Claude không tự deploy hay đặt biến.
164. (Phiên 41) N4 FE `/ai-nutri`: khi chưa có số chính thức thì hiển thị `blockers` ("chưa có dữ liệu chính thức"), chỉ hiện số FNDDS khi người dùng chọn "xem tham khảo" kèm `reference_notice` (đề xuất)? Làm N4 ngay hay chờ có một món `recipe_derived`?
165. (Phiên 41, tuỳ chọn) Đổi tên biến key phía app AI nutrition thành `NUTRITION_INTERNAL_AI_KEY` cho trùng hẳn với BE (PR AI nhỏ), hay giữ `INTERNAL_AI_KEY` trong secret riêng như hiện tại (ánh xạ đã ghi trong tài liệu)?
161b. (**Đã làm ở phiên 42, HOÀN THÀNH:** [BE PR #64](https://github.com/maanxx/KLTN-123-GastroWise-BE/pull/64) merge 2026-12-13 00:59:45 UTC, `main` `9b494df`; còn xác minh trên Render sau khi deploy. không dùng `app.set('trust proxy')` vì `1` cho IP Render, còn `true`/`3`/dải Cloudflare giả mạo được. Resolver riêng: trên Render (`RENDER=true`) tin hop nội bộ + tối đa 1 hop Cloudflare; ngoài Render dùng TCP peer. Giới hạn 60/30 và auth không đổi.)
162b/164b/165b: xem trên (đã quyết định sau bàn giao phiên 42, ghi ở phiên 43). 161b: **hoàn thành**, BE #64 merge 00:59:45 UTC, `main` `9b494df`.
169. (Phiên 43, phần còn mở của Q164) Làm N4 FE `/ai-nutri` ngay (UI chỉ hiển thị "chưa có dữ liệu chính thức" vì mọi món đang bị chặn) hay chờ món `recipe_derived` đầu tiên? Có hiện nút "xem tham khảo" số FNDDS (kèm `reference_notice`) không?
166. (Phiên 42) Gom IPv6 theo `/64` khi làm key rate limit (một thuê bao thường có cả dải `/64` và xoay địa chỉ được) không? Đề xuất: PR nhỏ riêng nếu cần.
167. (Phiên 42) Render có tự deploy BE `main` không? #63 merge 00:19 UTC nhưng đến 00:44 UTC nutrition vẫn 404. Sau khi merge #64 và deploy, người dùng gửi giúp 2 dòng log Render `Rate limit client IP: trust proxy mode …` và `Client IP chain …` (không có IP) để xác minh topology.
162b. (**Đã quyết định (người dùng, sau bàn giao phiên 42, 2026-12-13):** giữ nguyên 60 request/phút cho GET và 30 request/phút cho POST serving (`/nutrition/dishes/:key/portion`), theo IP và route. BE #64 đã giữ đúng các số này; không cần đổi code.)
164b. (**Đã quyết định (người dùng, sau bàn giao phiên 42, 2026-12-13):** UI Nutrition (N4) phải hiển thị trạng thái "chưa có dữ liệu chính thức" khi chưa có số chính thức; **không tự tạo số kcal/macros** (không tính lại, không đổi `null` thành `0`). Chưa quyết định: làm N4 ngay hay chờ món `recipe_derived` đầu tiên, và cách trình bày nút "xem tham khảo" FNDDS (vẫn phải kèm `reference_notice`).)
165b. (**Đã quyết định (người dùng, sau bàn giao phiên 42, 2026-12-13):** giữ `INTERNAL_AI_KEY` phía app AI nutrition (trong secret riêng `gastrowise-ai-nutrition-secrets`); Core dùng `NUTRITION_INTERNAL_AI_KEY` (phải khác `INTERNAL_AI_KEY` của app production). Không đổi tên biến, không cần PR AI. Đây đúng là cách N3a đang làm.)
168. (Phiên 42) Sau khi xác minh, giữ log dạng chuỗi (mỗi lần khởi động, mỗi guard một dòng, không có IP) hay bỏ? Có cần kiểm định kỳ dải IP Cloudflare (đang ghi cứng, kiểm 2026-12-13) không?
169b. (**DECIDED phiên 44, người dùng:** Q169a = YES: làm N4 ngay, không chờ `recipe_derived`. Q169b = YES: có nút xem giá trị tham chiếu FNDDS; phân biệt rõ tham chiếu với chính thức, luôn hiện `reference_notice`, không biến số tham chiếu thành số chính thức.)
170. (Phiên 44) API không trả danh sách nguyên liệu đầy đủ của món bị chặn (`contributions = []`). N4 hiện "nguyên liệu được nhắc tới" (khoá `match_notes` + id trong blocker, ghi rõ không đầy đủ) được không? Có làm PR AI+BE riêng trả danh sách dòng công thức (không gram) không?
171. (Phiên 44) Card dinh dưỡng nghiệp vụ A trên `/ai-nutri` (calo/macro từ `search-by-image`, ghi "Số liệu tham khảo") có cần xử lý theo tinh thần Q164 không? N4 giữ nguyên (quy tắc A); đề xuất task riêng.
172. (Phiên 44) Bố cục N4: section mới dưới phần ảnh (đề xuất) hay tab?
173. (Phiên 44) Timeout FE cho nutrition 35 s (cold start Render 28–33 s) thay vì 15 s?
174. (Phiên 44) Dịch blocker sang tiếng Việt theo mẫu, kèm nguyên văn tiếng Anh trong mục mở rộng?
167b. (Phiên 44) Render đã được người dùng deploy lại thủ công (nutrition 503). Vẫn cần 2 dòng log Q161 và câu trả lời Render có auto-deploy không.
170b. (**DECIDED phiên 45, người dùng:** YES. Hiện nguyên liệu với nhãn bắt buộc "Nguyên liệu được nhắc tới (không đầy đủ)"; không tự suy diễn/bổ sung; lập task AI + BE riêng để trả danh sách đầy đủ sau → Q176.)
171b. (**DECIDED phiên 45:** YES. Giữ nguyên card dinh dưỡng của `search-by-image`.)
172b. (**DECIDED phiên 45:** section mới bên dưới phần nhận diện ảnh, không dùng tab.)
173b. (**DECIDED phiên 45:** YES. Timeout 35 s, chỉ client Nutrition, không đổi timeout chung.)
174b. (**DECIDED phiên 45:** YES. Dịch blocker sang tiếng Việt, kèm mục mở rộng xem nguyên văn tiếng Anh.)
175. (Phiên 45) Merge FE #19 trước hay sau Q163?
   - **DECIDED (phiên 46):** chỉ merge sau khi Q163 xong và GET Render nutrition = 200.
   - Merge vào `main` thì Vercel tự deploy Production; trước Q163, section sẽ hiện 503 (trung thực, A không ảnh hưởng).
   - Đề xuất: merge sau khi GET Render nutrition = 200. Nếu cần demo, merge sớm cũng an toàn.
176. (Phiên 45, từ Q170) Task AI + BE danh sách nguyên liệu đầy đủ.
   - **DECIDED (phiên 46):** hoãn; tạo task AI + BE riêng sau khi N4 ổn định trên Production; không mở rộng N4.
   - Câu hỏi:
     - làm khi nào (đề xuất sau Q163, trước N4b)?
     - có trả `name_vi`/`name_en` cho mọi nguyên liệu không? (hiện FE chỉ có id cho tới khi mở chi tiết)
   - Đề xuất: AI thêm `ingredients[]` (id, tên, không gram) vào chi tiết món; BE pass-through; FE bỏ nhãn "không đầy đủ" khi danh sách đủ.
177. (Phiên 46) Sửa 2 lỗi tiềm ẩn của FE #19 trước khi merge?
   - R1: AI không cấm nguyên liệu lặp trong công thức → khi có món chính thức, bảng đóng góp (`OfficialNutritionPanel.tsx`) và danh sách nguyên liệu (`getMentionedIngredients` + `Ingredients.tsx`) trùng key React, 2 mục cùng mở/đóng.
   - R2: helper text hiển thị "5.000 g" (vi-VN) nhưng ô số gram coi "." là dấu thập phân → "1.500" bị gửi thành 1,5 g.
   - Đề xuất: có; 1 commit `[fix]: thien ...` + test, chạy lại test/type-check/lint/build, push không force; N2/N4/N5 để sau.
   - **DECIDED (phiên 47):** YES → FE #19 commit `4b95d7a`, 183/183, CI đạt.
178. (Phiên 47) Docs PR #5 đã merge: bàn giao phiên 47 đặt ở đâu?
   - **DECIDED:** nhánh mới `docs/session-47-handoff` tạo từ Docs `main` `78bd74b`, kèm PR mới.
179. (Phiên 47) Phạm vi nghiệm thu Nutrition?
   - **DECIDED:** nghiệm thu ở mức kỹ thuật (FE → Core → Modal chạy thông, hiển thị trung thực "chưa có số chính thức" và tham chiếu FNDDS); không đòi hỏi số chính thức khi công thức còn `pending_weighing`.
180. (Phiên 47) Kiểm giao diện và portion bằng cách nào, khi Preview bị Vercel SSO chặn và CORS của Core chỉ cho phép `https://kltn-123-gastro-wise-fe.vercel.app`?
   - A: merge #19 (điều kiện Q175 đã đạt), rồi người dùng thao tác trên Production;
   - B: thêm tạm origin Preview vào `CORS_ALLOWED_ORIGINS` trên Render;
   - C: Claude chạy FE local kèm proxy cùng origin, người dùng bấm.
   - Đề xuất: **A**.
181. (Phiên 47) Nguyên liệu `rice_paper` là `official=true` với nguồn `usda_fdc_fndds_2021_2023` (`close`): có đúng ý định của N1 không? (Q169b chỉ nói về tham chiếu cấp món.)
   - Đề xuất: xác nhận; nếu không đúng thì mở task AI dữ liệu riêng (không chặn N4).
   - **Phiên 48:** người dùng hoãn.
182. (Phiên 48) Sửa nút "Thiết lập khẩu vị AI" (FE `Navbar.tsx:328` đang mở `/preferences`, tức wizard Tạo lộ trình) theo phương án nào?
   - A: chuyển tới tab "Khẩu vị AI 🧬" của `/profile` qua `?tab=taste-dna` (chỉ xem, số tự đặt);
   - B: trang thiết lập mới `/profile/taste-dna` dùng `GET`/`PATCH /taste-dna/me` (giống Mobile);
   - C (để sau): `AiTasteDnaCard` đọc dữ liệu thật.
   - Đề xuất: **B**, kèm nút "Chỉnh khẩu vị" trong tab; 1 PR FE; giữ nguyên `/preferences` và `/ai-planner`.
   - **DECIDED (phiên 49):** B → FE PR #20 `237ec6f` (kèm link "Chỉnh khẩu vị"), CI đạt, chưa merge. C chưa làm.
183. (Phiên 48) `GET /api/v1/taste-dna/vector/:userId` không có guard: ai biết `userId` cũng đọc được vector, kiêng kỵ và ngân sách, và gọi endpoint này tạo hồ sơ nếu chưa có. Không repo nào gọi endpoint này. Thêm guard nội bộ hay gỡ bỏ?
   - Đề xuất: task BE riêng, không gộp vào PR FE.

184. (Phiên 51) R01: trường thiếu (SĐT, giá, giờ, địa chỉ, tên, loại món) trả `null` thay vì chuỗi giả, tức đổi hợp đồng API công khai?
   - Đề xuất: có; merge Mobile-1 và Web-1 trước BE-1 (Mobile hiện đổi `null` thành số `0912345678`).
185. (Phiên 51) R09: owner sửa quán đã công khai. A: sửa tên/địa chỉ/ảnh/link nguồn thì quay lại hàng chờ; B: bản nháp chờ duyệt; C: lên ngay, chỉ kiểm URL + audit.
   - Đề xuất: C trong BE-2; B là task sau nếu cần.
186. (Phiên 51) R11: xoá quán. A: xoá mềm (lưu trữ, khôi phục được, giữ review/món); B: giữ xoá cứng nhưng chặn khi còn phụ thuộc + audit.
   - Đề xuất: A.
187. (Phiên 51) R12: ảnh quán. A: upload lưu GridFS (như avatar F1); B: chỉ nhập URL có kiểm.
   - Đề xuất: A nếu cần sửa nhóm ảnh sai từ Admin.
188. (Phiên 51) R13: nút "AI Tự Động Tạo Tags & SEO" ở Admin đang trả câu mẫu bằng `setTimeout`: bỏ, hay nối AI thật?
   - Đề xuất: bỏ ở Admin-1; AI thật là task riêng.
189. (Phiên 51) R07: lỗi nào chặn duyệt? Đề xuất chặn: thiếu tên/địa chỉ/toạ độ hợp lệ, `isDemo`; chỉ cảnh báo (bắt buộc ghi chú): thiếu giá/giờ/ảnh/SĐT/link nguồn. Liên quan Q112.
190. (Phiên 51) Phạm vi phiên 52: Mobile-1 + Web-1 + BE-1 trước?
   - Đề xuất: có.
   - **APPROVED (phiên 52) cho Q184–Q190, Q106, Q112:** Q184 trả `null`; Q185 bản sửa chờ duyệt (bản công khai giữ nguyên tới khi admin duyệt, lưu lịch sử); Q186 xoá mềm, không cascade; Q187 upload ảnh qua BE; Q188 bỏ nút AI Tags & SEO giả; Q189 chặn: tên/địa chỉ/toạ độ hợp lệ/Demo, cảnh báo: giá/giờ/ảnh/SĐT, BE quyết định cuối cho cả duyệt đơn và hàng loạt; Q190 Mobile-1 → Web-1 → BE-1 → BE tiếp theo → Admin-1; Q106 BE ẩn Demo khỏi mọi API công khai, không xoá dữ liệu; Q112 quán hợp lệ thiếu giá/ảnh vẫn công khai với nhãn "Chưa có …".
191. (Phiên 52) R04 phần BE (bỏ trường điểm khỏi DTO), kiểm URL `urlGoc`/`avatarUrl` (R09), endpoint upload ảnh quán (Q187, Core chưa có), R14 chưa thuộc giai đoạn nào. Gom vào BE-4 `feat/restaurant-write-integrity-upload` trước Admin-1?
   - Đề xuất: có; R16/R17/R21/R22 để sau Restaurant Management.
   - **APPROVED (phiên 53): có.** BE-4 `feat/restaurant-write-integrity-upload` sau BE-3, trước Admin-1: R04 (P0, điểm chỉ từ dữ liệu đánh giá hợp lệ), R09 (URL ảnh/nguồn chỉ `http`/`https`), Q187 (upload GridFS: MIME, dung lượng, quyền), R14 (validation, chuẩn hoá, kiểm trùng); đủ unit, integration, RBAC, test biên.
192. (Phiên 52) Mobile CI (`mobile-ci.yml`, bước `expo-doctor`) đỏ trên PR #8 và trên cả `main` sạch: Expo SDK 58 có bản vá mới (`expo-router` ~58.1.0, `react-native` 0.88.2, `react-native-screens` ~4.31.0, `expo` ~58.1.3, `expo-secure-store` ~58.0.4, `expo-status-bar` ~58.0.6). A: PR riêng `npx expo install --fix` (đổi bản native, cần build mới); B: cho `expo-doctor` chỉ cảnh báo (PR riêng sửa workflow); C: chấp nhận đỏ.
   - Đề xuất: B ngay để mở khoá BE-1; A sau khi có kế hoạch build/EAS.
   - **APPROVED (phiên 53): B.** Làm ở Mobile PR #9 `248094d` (CI 3/3, chưa merge). Doctor xếp 2 gói là lệch minor, 4 gói patch; bước mới cho qua minor/patch, chặn major. A để sau.
193. (Phiên 53) Sau khi người dùng merge Mobile PR #9: Claude cập nhật nhánh Mobile PR #8 bằng merge commit từ `main` (`gh pr update-branch`, không force push, không sửa mã Mobile-1) để CI chạy lại?
   - Đề xuất: có.
   - **APPROVED (phiên 54), đã làm:** Mobile PR #8 head `9711ba2` (merge `2d4572c`), CI 3/3 PASS, `CLEAN`.
194. (Phiên 53) BE-1: quán chưa có điểm trả `rating: null` (thay `3.0` mặc định), giữ `ratingScale`/`ratingSource`?
   - Đề xuất: có (theo Q184); BE-1 kiểm lại Mobile-1/Web-1 với `rating: null`.
   - Phiên 54: còn chờ.
195. (Phiên 54) Xoá worktree local `wt-mobile-ci-doctor` (nhánh `fix/mobile-ci-expo-doctor-warning` đã merge)?
   - Đề xuất: có.
