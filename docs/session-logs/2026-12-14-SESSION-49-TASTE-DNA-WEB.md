# Phiên 49: Báo cáo triển khai trang Thiết lập khẩu vị (Taste DNA) trên User Web

- **Thời gian:** 2026-12-14 ≈ 00:50–01:10 UTC (07:50–08:10 giờ VN).
- **Quyết định của người dùng:** Q182 = **B**, tức xây trang `/profile/taste-dna` (xem [`HANDOFF_SESSION_48.md`](../development/handoffs/HANDOFF_SESSION_48.md) và [báo cáo audit](../audit/2026-12-14-web-taste-dna-navigation-audit.md)).
- **Kết quả:**
  - FE PR **#20** `fix/web-taste-dna-navigation`, commit `237ec6f` (tạo từ FE `main` `60f2bc8`);
  - CI 4/4 đạt (CI chạy 220/220 test); PR `OPEN CLEAN`, **chưa merge**.
- **Bàn giao:** [`HANDOFF_SESSION_49.md`](../development/handoffs/HANDOFF_SESSION_49.md).

## 1. Audit trước khi code

| Nguồn | Kết luận dùng cho code |
|---|---|
| BE `9b494df` `taste-dna.controller.ts` | `GET`/`PATCH /taste-dna/me`, `POST /taste-dna/quiz`, đều `JwtAuthGuard`; prefix `api/v1` |
| `UpdateTasteDnaDto` | 6 số 0–1, `favoriteCuisines[]`, `dietaryRestrictions[]`, `dislikedIngredients[]`, `budgetPreference ∈ {budget, medium, fine_dining}`; mọi trường tùy chọn |
| `TasteQuizDto` và `submitQuiz` | `spicyLevel` (none/mild/medium/hot/extreme), `sweetTooth` (low/moderate/high), `savoryPreference` (light/balanced/rich_umami), `cuisines[]`, `dietary[]?`, `budget?`. Quiz ghi đè cay, ngọt, đậm đà và đặt độ tin cậy 0.55. `budget` chỉ được kiểm là chuỗi, nên Web chỉ gửi 3 giá trị hợp lệ |
| `TasteDnaService` | GET **tạo hồ sơ mặc định** nếu chưa có (6 × 0.5, `['Món Việt']`, medium, 0.3, 0 lượt). PATCH tăng độ tin cậy +0.1. EMA làm số có nhiều chữ số thập phân |
| `main.ts` | `ValidationPipe({ whitelist: true, transform: true })`; không có interceptor bọc response; CORS cho phép `PATCH` |
| Response thật (Core local) | khoá: `_id`, `userId`, 6 số, 3 mảng, `budgetPreference`, `confidenceScore`, `interactionCount`, `createdAt`, `updatedAt`, `__v`; lỗi 400 = `{"message":["spicy must not be greater than 1"],"error":"Bad Request","statusCode":400}` |
| Nơi dùng dữ liệu | `dietaryRestrictions` → AI `recommender.py` lọc cứng khi chứa "chay/vegan/vegetarian", "không cay", "halal"; Planning trừ điểm khi "chay/vegetarian". `dislikedIngredients` **chưa có nơi nào dùng** |
| Mobile `src/app/profile/taste-dna.tsx` | GET/PATCH, 6 slider, `CUISINE_OPTIONS` (8), `DIETARY_OPTIONS` (6); không dùng quiz, không có ô chọn ngân sách |
| Seeder demo | hồ sơ có `interactionCount: 5`, `confidenceScore: 0.85`, `dietaryRestrictions: ['vegetarian']` |
| FE `axiosClient` | gắn Bearer; trả `response.data`; 401 → `/login`; reject bằng body lỗi BE hoặc lỗi axios |

## 2. Thiết kế

- **Route:** `src/app/(main)/profile/taste-dna/page.tsx` (server, có metadata) cùng `TasteDnaPageClient.tsx` (kiểm đăng nhập; chỉ gọi API khi store đã hydrate và có token).
- **API:** `src/lib/api/tasteDna.api.ts`. Factory nhận `http` nên kiểm thử được. Payload kiểm bằng zod `.strict()` và chặn payload rỗng; response kiểm bằng `tasteDnaProfileSchema`. `toTasteDnaError` phân loại lỗi kèm thông báo tiếng Việt.
- **React Query:** `src/lib/api/tasteDnaQueries.ts` và `src/hooks/queries/useTasteDna.ts`.
  - Key `['taste-dna','me']`; tự thử lại 1 lần cho lỗi mạng/5xx, không thử lại 4xx.
  - Mutation không tự thử lại, vì mỗi PATCH đều tăng độ tin cậy.
  - Khi thành công, cache được thay bằng response của BE.
- **Logic thuần:** `src/lib/utils/tasteDnaForm.ts`.
  - PATCH chỉ gồm trường đã đổi: số so ở mức 2 chữ số thập phân, danh sách so sau chuẩn hoá.
  - Chuẩn hoá danh sách: bỏ trùng không phân biệt hoa thường, tối đa 30 mục, mỗi mục 60 ký tự.
  - `isUntouchedTasteProfile` = `createdAt === updatedAt && interactionCount === 0`.
  - Payload quiz được điền sẵn ẩm thực, chế độ ăn và ngân sách đang có.
- **UI** (`src/components/features/taste-dna/`):
  - `TasteDnaSettings` (container và các trạng thái), `TasteDnaEditor` (form), `TasteListEditor` (chip cộng ô nhập), `TasteQuiz`.
  - Dùng `Card`, `Button`, `Skeleton` có sẵn.
- **Navbar:** dòng 328 `ROUTES.PREFERENCES` → `ROUTES.TASTE_DNA`; không đổi gì khác.
- **`/profile`:** thêm link "Chỉnh khẩu vị" trong tab "Khẩu vị AI 🧬"; `AiTasteDnaCard` giữ nguyên.

Ánh xạ yêu cầu → trường BE:

| Yêu cầu | Trường | Ghi chú |
|---|---|---|
| Món ăn yêu thích, sở thích ẩm thực | `favoriteCuisines` | Chip giống Mobile, cộng ô tự nhập (Planning so chuỗi này với tag và tên quán) |
| Món không thích, thực phẩm dị ứng hoặc cần tránh | `dislikedIngredients` | BE chưa dùng để lọc; UI ghi rõ điều này và nhắc hỏi quán khi bị dị ứng |
| Chế độ ăn, kiêng kỵ | `dietaryRestrictions` | Chuỗi giống Mobile; UI ghi rõ gợi ý quán hiện chỉ lọc chay và không cay |
| Mức độ khẩu vị | 6 số `spicy`…`bitter` | Thanh trượt bước 0.05, hiển thị % |
| Ngân sách | `budgetPreference` | Bình dân / Tầm trung / Cao cấp |
| Quiz | `POST /quiz` | Cần trả lời đủ 3 câu; cảnh báo khi đang có thay đổi chưa lưu |

BE không có trường "dị ứng" riêng, nên Web **không tạo trường mới**.

## 3. File thay đổi (23 file, +2268 / −3)

- **Mới:** `src/app/(main)/profile/taste-dna/{page.tsx,TasteDnaPageClient.tsx}`, `src/components/features/taste-dna/{TasteDnaSettings,TasteDnaEditor,TasteListEditor,TasteQuiz}.tsx` + `index.ts`, `src/hooks/queries/useTasteDna.ts`, `src/lib/api/{tasteDna.api.ts,tasteDnaQueries.ts}`, `src/lib/constants/taste-dna.ts`, `src/lib/utils/tasteDnaForm.ts`, `src/lib/validation/schemas/tasteDna.schema.ts`.
- **Test mới:** `src/lib/api/__tests__/taste-dna-api.test.ts`, `src/lib/api/__tests__/fixtures/{tasteDnaPayloads,tasteDnaFakeBackend}.ts`, `src/lib/utils/__tests__/taste-dna-form.test.ts`, `src/components/features/taste-dna/__tests__/taste-dna-page.test.tsx`.
- **Sửa:**
  - `src/components/layout/Navbar.tsx` (1 dòng);
  - `src/lib/constants/routes.ts` (`TASTE_DNA`);
  - `src/app/(main)/profile/page.tsx` (link "Chỉnh khẩu vị");
  - `package.json` và `tsconfig.test.json` (thêm thư mục test `taste-dna`).
- **Không đụng:** `preferences/*`, `PreferenceWizard`, `OptionsStep`, `ai-planner`, `itinerary`, `useItinerary`, `AiTasteDnaCard`.

## 4. Kết quả kiểm thử

| Kiểm | Kết quả |
|---|---|
| `npm test` | **220/220** (`main` `60f2bc8` = 183 → +37); CI cũng chạy 220/220 |
| `npx tsc --noEmit` (`tsconfig.json` và `tsconfig.test.json`) | 0 lỗi |
| `npm run lint` | 0 lỗi; 474 cảnh báo (`main` 447). 27 cảnh báo mới đều là `no-unused-vars` của tên tham số trong kiểu hoặc biến `_` khi destructure; `import/order` đã sửa |
| `npm run build` | OK; `○ /profile/taste-dna` 11 kB; `/preferences` và `/ai-planner` vẫn build |
| CI PR #20 | 4/4 đạt: Lint/Typecheck/Test/Build ×2, Vercel, Vercel Preview Comments |
| **E2E trình duyệt** | **45/45, chạy 2 lần** |

Môi trường E2E:
- Edge headless (`playwright-core` 1.66 trong scratchpad);
- FE production build ở `localhost:3922`;
- Core build từ BE `main` `9b494df` ở `127.0.0.1:3921`, với secret ngẫu nhiên dùng một lần;
- MongoDB tạm `mongo:7.0` (container `gwtaste-e2e-mongo`, `--rm`, chỉ loopback; **không phải Atlas**, đã dừng và xoá sau khi chạy);
- tài khoản test `*@e2e.local.test`, chỉ tồn tại trong DB tạm.

E2E đã kiểm:
1. Chưa đăng nhập: `/profile/taste-dna` → `/login`; **0 request API**.
2. Navbar "Thiết lập khẩu vị AI" → `/profile/taste-dna`; title "Thiết lập khẩu vị | GastroWise".
3. User mới: `GET /api/v1/taste-dna/me` 200; báo "Bạn chưa thiết lập khẩu vị"; độ tin cậy 30%; nút Lưu bị khoá khi chưa đổi.
4. Lưu: PATCH 200, body `{"spicy":0.9,"dislikedIngredients":["Đậu phộng"],"budgetPreference":"fine_dining"}` (chỉ trường đã đổi); hiện thông báo thành công; hết trạng thái "chưa thiết lập".
5. **Tải lại trang:** Cay 90%, còn "Đậu phộng", "Cao cấp" được chọn, độ tin cậy 40% (BE +0.1).
6. **Lưu lỗi** (PATCH bị chặn và trả 500): có thông báo lỗi, **không** có thông báo thành công, form giữ thay đổi; tải lại thấy BE không đổi.
7. **GET lỗi** (503): màn hình lỗi, không có form → bấm Thử lại thì tải được.
8. **Quiz:** chưa đủ 3 câu thì không gửi được; POST 201, body đúng DTO; Cay 35%, Ngọt 85%, Đậm đà 30%, Đắng giữ 50%, độ tin cậy 55%.
9. **User đã có Taste DNA:** không báo "chưa thiết lập"; Cay 20%, Đậm đà 80%; "Phở" (ngoài danh sách gợi ý) vẫn hiện; "Không cay" và "Bình dân" được chọn; mở trang chỉ có GET.
10. **Hồi quy:**
    - tab "Khẩu vị AI" trong `/profile` vẫn hiển thị thẻ cũ, link "Chỉnh khẩu vị" đúng;
    - nút "Tạo lộ trình" ở Navbar → `/preferences`; `/preferences` vẫn là wizard (bước 1/4);
    - `/ai-planner` tải được; `/itinerary` "Tạo lộ trình mới" → `/preferences`.
11. Màn hình 390 px (tách khỏi bộ 45 bước): không tràn ngang.

Ghi chú khi chạy:
- Thanh Lưu ban đầu dính đáy màn hình (sticky), sát nút giỏ hàng và GastroBot vốn cố định sẵn trên site. Đã đổi sang nằm cuối form, rồi build và chạy lại E2E (45/45).
- Sau nhiều lần đăng nhập, Core trả **429** "Too many authentication requests" (giới hạn đăng nhập của BE, đúng thiết kế). Lần thử chụp màn hình mobile đầu tiên bị lỗi vì giới hạn này; khởi động lại Core local thì chụp được.

**Không kiểm:**
- tạo lộ trình đầu-cuối (cần Planning và AI); code luồng này không bị sửa;
- Production (chưa merge).

## 5. Không làm

Không sửa BE, AI, Admin hay Mobile; không đổi DB hay Atlas; không gọi API taste-dna trên production; không merge, không deploy; không xoá tab hay thẻ cũ; không tạo số liệu khẩu vị giả.
