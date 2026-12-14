# Audit: nút "Thiết lập khẩu vị AI" trên User Web mở màn hình Tạo lộ trình

- **Phiên:** 48, 2026-12-14 ≈ 00:20–00:45 UTC (07:20–07:45 giờ VN).
- **Loại:** chỉ audit. Không sửa code, không tạo nhánh code, không gọi API ghi dữ liệu.
- **Nguồn kiểm:** GitHub `main` (đọc bằng `git show origin/main:<file>` sau `git fetch`, không đọc nhánh local cũ):
  - FE `maanxx/KLTN-123-GastroWise-FE` `60f2bc8` (merge #19);
  - BE `maanxx/KLTN-123-GastroWise-BE` `9b494df`;
  - Mobile `5019d76` (chỉ dùng làm tham chiếu).
- **Kiểm trên Production (chỉ GET, không đăng nhập):**
  - `GET https://kltn-123-gastro-wise-fe.vercel.app/preferences` → `<title>Tạo lộ trình | GastroWise</title>`, nội dung "Tạo Lộ Trình Của Riêng Bạn";
  - `GET .../taste-dna` → 404.

## 1. Kết luận ngắn

**Nút không gọi sai hàm. Nó trỏ đúng vào route `/preferences`, nhưng route này chính là trang Tạo lộ trình.** Trên User Web chưa có trang nào để thiết lập Taste DNA. FE web cũng chưa gọi API `/taste-dna`, dù BE và Mobile đã có đủ.

| Mục | Kết quả |
|---|---|
| Vị trí nút | `src/components/layout/Navbar.tsx:327-334`, trong menu avatar (chỉ hiện khi đã đăng nhập); `href={ROUTES.PREFERENCES}` ở dòng 328, nhãn "Thiết lập khẩu vị AI" ở dòng 333 |
| Route hiện tại | `ROUTES.PREFERENCES = '/preferences'` (`src/lib/constants/routes.ts:12`) |
| Trang mở ra | `src/app/(main)/preferences/page.tsx`: metadata `title: 'Tạo lộ trình'`, H1 "Tạo Lộ Trình Của Riêng Bạn", render `PreferenceWizard` (4 bước). Bước 4 (`OptionsStep.tsx:68-76`) gọi `useGenerateItinerary`, tạo lộ trình rồi chuyển sang `/itinerary/{id}` |
| Màn hình Taste DNA trên Web | Không có trang thiết lập. Chỉ có tab hiển thị "Khẩu vị AI 🧬" trong `/profile` (`AiTasteDnaCard`), chỉ đọc, phần lớn số liệu là hằng số (mục 3) |
| API Taste DNA đang dùng trên Web | **Không có.** `git grep "/taste-dna"` trong FE `src` = 0 kết quả |
| API đúng (BE) | `GET /api/v1/taste-dna/me`, `PATCH /api/v1/taste-dna/me`, `POST /api/v1/taste-dna/quiz` (JWT) |
| Route đúng | Chưa tồn tại trên Web. Đề xuất `/profile/taste-dna`, cùng đường dẫn với Mobile (`src/app/profile/taste-dna.tsx`). Cần người dùng chọn (Q182) |

## 2. Chi tiết điều hướng

### 2.1 Các link đang trỏ tới `/preferences`

| File:dòng | Nhãn | Ý định | Kết luận |
|---|---|---|---|
| `src/components/layout/Navbar.tsx:328` | "Thiết lập khẩu vị AI" (menu avatar) | Thiết lập Taste DNA | **SAI**: mở trang Tạo lộ trình |
| `src/components/layout/Navbar.tsx:363` | `navbar.create_itinerary` (nút CTA) | Tạo lộ trình | Đúng |
| `src/components/features/landing/HeroSection.tsx:40` | `navbar.create_itinerary` | Tạo lộ trình | Đúng |
| `src/app/(main)/itinerary/page.tsx:26` | "Tạo lộ trình mới" | Tạo lộ trình | Đúng |

Như vậy `/preferences` thực chất là route "tạo lộ trình". Tên hằng `PREFERENCES` gây hiểu nhầm và dẫn tới lỗi này. 3 link "Tạo lộ trình" đang đúng, nên **không đổi route `/preferences`**, để không ảnh hưởng luồng Tạo lộ trình.

### 2.2 Router, redirect, alias

- `next.config.mjs`: không có `redirects()` hay `rewrites()`; chỉ có `images` và `headers`.
- Không có `middleware.ts`.
- `ROUTES` không có alias nào cho Taste DNA. `PROTECTED_ROUTES` chỉ là danh sách, không thấy nơi nào dùng để redirect.
- Không có thư mục `src/app/(main)/taste-dna` hay `src/app/(main)/profile/taste-dna`. Production trả 404 cho `/taste-dna`.

→ Không có redirect ẩn. Điều hướng sai nằm hoàn toàn ở `href` của nút.

### 2.3 Lịch sử

- Nhãn "Thiết lập khẩu vị AI" có từ commit `4b32791` (2026-09-09, "fix man navbar").
- Trang `/preferences` là wizard tạo lộ trình từ `3829b50` (2026-08-08, "demo basic UI").
- `AiTasteDnaCard` có từ `2b0e5bd` (2026-09-09).

Nhãn được thêm sau, trỏ vào route sẵn có với tên "preferences", nhưng trang đích thiết lập Taste DNA chưa từng được làm cho Web.

### 2.4 AI Planner

`/ai-planner` (`src/app/(main)/ai-planner/page.tsx`) là trang riêng, nhập prompt rồi cũng gọi `useGenerateItinerary`. Nút "Thiết lập khẩu vị AI" **không** đi tới `/ai-planner`; nó mở wizard `/preferences` (tiêu đề "Tạo lộ trình"). Cả hai đều thuộc luồng tạo lộ trình, nên người dùng mô tả là "Tạo lộ trình / AI Planner".

## 3. Màn hình Taste DNA hiện có

| Nền tảng | Màn hình | Dữ liệu |
|---|---|---|
| **Web** | Tab "Khẩu vị AI 🧬" trong `/profile` (`src/app/(main)/profile/page.tsx:222-245`); tab giữ bằng `useState('overview')` (dòng 23), **không** có trong URL | `AiTasteDnaCard` nhận `user.preferences` (mảng chuỗi trên User, từ `GET /auth/profile`) và `savedRestaurants.length`. **Không** đọc `taste_dna_profiles` |
| **Mobile** | `src/app/profile/taste-dna.tsx` (473 dòng). Mở từ `(tabs)/index.tsx:288` và `(tabs)/profile.tsx:170` | `GET /taste-dna/me`, `PATCH /taste-dna/me` với 6 slider (0–1, `toFixed(2)`), `favoriteCuisines`, `dietaryRestrictions`, `budgetPreference` |

`AiTasteDnaCard` (`src/components/features/preferences/AiTasteDnaCard.tsx`) chỉ là thẻ hiển thị:
- Phần trăm 4 nhóm cố định 35/25/20/15, cộng thêm nếu `preferences` chứa `vietnamese`, `spicy`, `coffee`/`milk_tea`, `seafood` (dòng 14-39).
- "98% Độ Khớp AI – Rất chính xác" là hằng số (dòng 64-68).
- Danh hiệu "Tín Đồ Ẩm Thực Đậm Đà & Đam Mê Món Việt" và 3 hashtag là hằng số (dòng 81, 115-117).
- Dòng "Tự động cập nhật mỗi khi bạn tương tác" không đúng: thẻ không đọc dữ liệu tương tác.

→ Web có thẻ hiển thị nhưng **không có màn hình thiết lập**. Theo nguyên tắc "không xoá hay tạo lại nếu đã có": giữ nguyên `AiTasteDnaCard`. Màn hình thiết lập trên Web là màn hình mới; nếu làm thì dựa theo Mobile.

## 4. API

### 4.1 BE Core (`apps/core-service/src/taste-dna/`)

| Method | Đường dẫn (sau prefix `api/v1`) | Guard | Hành vi |
|---|---|---|---|
| GET | `/taste-dna/me` | `JwtAuthGuard` | `getProfile`: **nếu chưa có hồ sơ thì tạo mới và lưu** (6 chiều 0.5, `favoriteCuisines: ['Món Việt']`, `budgetPreference: 'medium'`, `confidenceScore: 0.3`). Tức là GET có ghi DB |
| PATCH | `/taste-dna/me` | `JwtAuthGuard` | `UpdateTasteDnaDto`: 6 số 0–1, `favoriteCuisines[]`, `dietaryRestrictions[]`, `dislikedIngredients[]`, `budgetPreference ∈ {budget, medium, fine_dining}`, đều tùy chọn. Mỗi lần lưu `confidenceScore += 0.1` (tối đa 1) |
| POST | `/taste-dna/quiz` | `JwtAuthGuard` | `TasteQuizDto`: `spicyLevel`, `sweetTooth`, `savoryPreference`, `cuisines[]`, `dietary[]?`, `budget?`. Quy đổi sang vector; `confidenceScore = 0.55` |
| GET | `/taste-dna/vector/:userId` | **không có** | Trả vector và sở thích của bất kỳ `userId` nào (xem 6.1) |

- Collection: `taste_dna_profiles` (mỗi user 1 hồ sơ, `userId` unique).
- Nginx gateway đã route `taste-dna` (`nginx/nginx.conf:171-172`).
- CORS Core cho phép `PATCH` (`main.ts:43`); origin Production FE được phép (phiên 47).

### 4.2 FE Web

- Không có client nào cho `/taste-dna`.
- `src/lib/api/endpoints.ts:16-20` khai báo `preferences.save/get = '/preferences'` và `cuisineTypes = '/preferences/cuisine-types'`. Nhưng `API_ENDPOINTS` **không được import ở đâu**, và BE không có controller `preferences`. Đây là cấu hình chết, không liên quan tới lỗi, không cần sửa.
- Dữ liệu wizard `/preferences` nằm trong localStorage `gastrowise_preferences` (`usePreferenceStore.ts:70`) và chỉ được ghép vào `prompt` khi tạo lộ trình. Nó **không** được lưu vào Taste DNA.

## 5. Nguyên nhân gốc

1. **Trang đích chưa tồn tại:** User Web chưa bao giờ có màn hình thiết lập Taste DNA. API BE (`/taste-dna/me`) và màn hình Mobile thì đã có.
2. **Nhầm tên:** khi thêm nút (`4b32791`), người viết dùng `ROUTES.PREFERENCES`. Tên hằng gợi ý "sở thích hoặc khẩu vị", nhưng route này từ đầu là wizard tạo lộ trình (`page.tsx` đặt title "Tạo lộ trình").
3. **Không có kiểm soát:** không có test điều hướng cho Navbar. `next.config.mjs` bật `typescript.ignoreBuildErrors` và `eslint.ignoreDuringBuilds`, nên build không bắt được lỗi kiểu này.

Không có lỗi ở router, middleware, redirect hay BE.

## 6. Phát hiện phụ (ngoài phạm vi, chỉ ghi lại)

1. **`GET /taste-dna/vector/:userId` không có guard.** Ai biết `userId` cũng đọc được vector khẩu vị, `dietaryRestrictions` và `budgetPreference`. Gọi với `userId` chưa có hồ sơ sẽ **tạo** hồ sơ mặc định. BE docs `docs/migration/API_COMPATIBILITY_MATRIX.md:105` đã ghi là "Public". Không repo nào gọi endpoint này (AI, BE, Admin, Mobile = 0 kết quả). Đề xuất xử lý thành task BE riêng (Q183). **Claude không thử endpoint này trên production.**
2. **`GET /taste-dna/me` ghi DB** khi user chưa có hồ sơ. Lần đầu mở trang thiết lập sẽ tạo document trong `taste_dna_profiles`. Kiểm tra trên production phải dùng tài khoản demo và được người dùng cho phép.
3. **`TasteQuizDto.budget`** không có `@IsIn`, nhưng schema có `enum`. Giá trị lạ có thể gây lỗi validate Mongoose (khả năng là 500). Phương án đề xuất dùng `PATCH`, không dùng quiz, nên không bị ảnh hưởng.
4. **`AiTasteDnaCard` hiển thị số tự đặt** (98%, phần trăm cố định). Điều này trái tinh thần "không tạo số" (Q164) đã áp dụng cho Nutrition. Đề xuất để sau, nằm trong Q182 tuỳ chọn C.

## 7. Phương án sửa

Chỉ sửa FE. Không đổi `/preferences`, `/ai-planner`, wizard, `useGenerateItinerary`, BE, AI, Admin hay Mobile.

### A. Tối thiểu nhất: chỉ chặn điều hướng sai (≈ 2 file)

- `Navbar.tsx:328`: `href` → `/profile?tab=taste-dna`.
- `profile/page.tsx`: đọc `tab` từ URL khi mount, đặt `activeTab`. Nên dùng `window.location.search` trong `useEffect`. Next 14.2 bắt `useSearchParams` phải nằm trong `<Suspense>` khi prerender, nên tránh dùng.
- Ưu: rất nhỏ, không gọi API mới.
- Nhược: người dùng tới thẻ **chỉ xem**, với số cố định; vẫn **không thiết lập được**. Nhãn "Thiết lập" vẫn sai nghĩa.

### B. Đề xuất: trang thiết lập Taste DNA trên Web, dùng API sẵn có (≈ 4–5 file mới hoặc sửa)

1. `src/lib/constants/routes.ts`: thêm `TASTE_DNA: '/profile/taste-dna'` (giữ nguyên `PREFERENCES`).
2. `src/lib/api/tasteDna.api.ts` (mới): `getMyTasteDna()` → `GET /taste-dna/me`; `updateMyTasteDna(payload)` → `PATCH /taste-dna/me`. Cộng một hàm thuần `toTasteDnaPayload()`: kẹp 0–1, làm tròn 2 chữ số, `budgetPreference` chỉ nhận `budget|medium|fine_dining`, bỏ trường `undefined`.
   - Dùng `axiosClient` có sẵn. Ở trang cần đăng nhập, hành vi 401 → `/login` là phù hợp.
3. `src/hooks/queries/useTasteDna.ts` (mới): `useQuery` và `useMutation`, invalidate khi lưu.
4. `src/app/(main)/profile/taste-dna/page.tsx` (mới, client):
   - 6 slider, chọn ẩm thực, kiêng kỵ, ngân sách; nút Lưu; trạng thái loading, lỗi và chưa đăng nhập.
   - Nội dung và nhãn theo Mobile. Không hiển thị số "độ khớp" tự đặt.
5. `Navbar.tsx:328`: `href={ROUTES.TASTE_DNA}`.
6. Tuỳ chọn, cùng PR: trong tab "Khẩu vị AI 🧬" thêm nút "Chỉnh khẩu vị" trỏ tới `ROUTES.TASTE_DNA`. Không xoá thẻ.

Ước lượng: 1 PR FE, 1 nhánh `fix/web-taste-dna-navigation` (tên chờ duyệt), commit `[fix]: thien ...`.

### C. Mở rộng (không đề xuất làm cùng PR)

Cho `AiTasteDnaCard` đọc dữ liệu thật từ `/taste-dna/me` và bỏ các số tự đặt. Làm sau B, PR riêng.

## 8. Test cần chạy sau khi sửa

### 8.1 Tự động (FE)

- `npm test`. Mốc `main` `60f2bc8` kỳ vọng 183/183; ghi lại số thực tế trước khi sửa.
  - Thêm test cho `toTasteDnaPayload` trong `src/lib/api/__tests__/`. Script `test` chỉ quét `lib/api`, `lib/utils`, `hooks`, `components/features/nutrition`.
  - Thêm test hằng số: `ROUTES.TASTE_DNA !== ROUTES.PREFERENCES`.
  - Tuỳ chọn: kiểm `Navbar.tsx` không còn dùng `ROUTES.PREFERENCES` cho nhãn "Thiết lập khẩu vị".
- `npx tsc --noEmit -p tsconfig.json`: **bắt buộc**, vì build bỏ qua lỗi TS.
- `npm run lint` (so số cảnh báo với `main`).
- `npm run build`.
- CI 4/4 xanh trên PR.

### 8.2 Thủ công hoặc E2E (local FE + Core local, hoặc Production sau merge với tài khoản demo)

1. Đăng nhập → avatar → "Thiết lập khẩu vị AI" → URL `/profile/taste-dna` (B) hoặc `/profile?tab=taste-dna` (A). Không còn `/preferences`.
2. B: Network có `GET /api/v1/taste-dna/me` 200. Đổi 1 slider rồi Lưu → `PATCH` 200 → tải lại trang vẫn giữ giá trị.
3. B: chưa đăng nhập, mở `/profile/taste-dna` → về `/login`, không gọi API.
4. **Hồi quy Tạo lộ trình:**
   - CTA Navbar (`Navbar.tsx:363`), Hero (`HeroSection.tsx:40`) và `/itinerary` "Tạo lộ trình mới" vẫn mở `/preferences`;
   - wizard 4 bước vẫn tạo lộ trình và chuyển sang `/itinerary/{id}`.
5. **Hồi quy AI Planner:** `/ai-planner` vẫn gửi prompt và tạo lộ trình.
6. `/profile` tab "Khẩu vị AI 🧬" vẫn hiển thị như cũ.
7. Mobile không đổi (không có thay đổi ở repo Mobile).

**Lưu ý dữ liệu:**
- `GET /me` tạo hồ sơ nếu chưa có, còn `PATCH` thay đổi hồ sơ. Chỉ kiểm bằng tài khoản demo, và trên production chỉ khi người dùng cho phép.
- Preview Vercel bị SSO và CORS chặn (bài học phiên 47). Kiểm local, hoặc kiểm trên Production sau khi người dùng merge.

## 9. Không làm trong phiên audit

Không sửa code; không tạo nhánh, commit hay push ở FE, BE, AI, Admin hay Mobile; không gọi `GET /taste-dna/me`, `PATCH`, `POST quiz` hay `vector` trên production; không đổi dữ liệu.
