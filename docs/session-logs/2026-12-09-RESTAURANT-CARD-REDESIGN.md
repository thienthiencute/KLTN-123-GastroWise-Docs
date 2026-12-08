# Nhật ký phiên: Restaurant Card Redesign (2026-12-09)

Phiên 19. Gồm: khôi phục ngữ cảnh (chỉ đọc), task redesign Restaurant Card ở Web người dùng (FE PR #17), một lần sửa theo review của người dùng (hiển thị `status`), và bàn giao.

## 1. Khôi phục (chỉ đọc)

- GitHub giống hệt cuối phiên 18 (handoff `472d509`): không merge, review hay comment mới.
  - `main`: BE `7895336`, FE `d61ae37`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
  - PR mở: Docs #4–#8 (0 review); AI #6 draft, CI đỏ (4/4 check FAILURE).
- 6 clone và 16 worktree sạch; HEAD local = HEAD trên GitHub. Ngoại lệ đã biết: BE `feat/restaurant-avatar-normalization` `75760b9` chỉ ở local (GitHub trả 404).
- Biến môi trường cho task ảnh đại diện vẫn **thiếu toàn bộ** (kiểm có/không, không in giá trị): `ATLAS_READONLY_URI`, `ATLAS_WRITE_URI`, `ATLAS_EXPECTED_HOST_PREFIX`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`. Task ảnh vẫn BLOCKED.
- `npx jest scripts/avatar-normalization` trong `wt-be-avatar-normalization`: 19/19 pass.
- CLAUDE.md: chỉ Admin-FE và Mobile có, cả hai chỉ trỏ tới `AGENTS.md`. FE có `.agents/AGENTS.md`; thư mục `docs/01…08` mà file đó yêu cầu đọc **không tồn tại** trong FE.
- Đề xuất lúc đó: tiếp tục task ảnh khi có biến môi trường, hoặc Admin bỏ "Simulate AI Scan" (Q37). Người dùng giao task mới bên dưới.

## 2. Task: redesign Restaurant Card (Web người dùng)

**Yêu cầu của người dùng (tóm tắt):** card gọn, hiện đại, phân cấp rõ.
- Ảnh có tỷ lệ cố định; badge mở/đóng cửa nhỏ ở góc trên trái; nút yêu thích góc trên phải; rating góc dưới ảnh trên nền bán trong suốt.
- Tên tối đa 2 dòng; tối đa 3 tag + `+N`; không sửa dữ liệu tags; ưu tiên tag có ý nghĩa, không hardcode theo quán.
- Địa chỉ 1 dòng; giá định dạng nhất quán; icon gọn; giảm padding.
- Ưu tiên mobile; card cân đối trong danh sách; kiểm tra desktop và mobile.
- Ràng buộc: chỉ UI/UX; không đổi API, schema, business logic, recommendation hay dữ liệu; không hardcode dữ liệu demo; giữ favorite, navigation, rating, trạng thái; không cài thư viện mới.
- Git: nhánh `feat/restaurant-card-redesign`, commit `[feat]: thien redesign restaurant card UI`, tạo PR, không merge.

### 2.1 Khảo sát

- **Nơi dùng `RestaurantCard`** (`src/components/features/restaurant/RestaurantCard.tsx`): `RestaurantList` (Explore, lưới 1/2/3/4 cột), `AllRestaurantsSSR` (lưới), `FeaturedRestaurantsSSR` (slider 280/320/350 px), `PersonalizedSwiperSlider` (Swiper 1.2/2.2/3.2/3.8 slide), `SearchFilterBar` (kết quả tìm bằng ảnh), `/favorites`, `/ai-nutri`. Không trang nào truyền `activeTags`.
- **Contract Core** (`mapRestaurantToDTO`, BE `main` `7895336`, đọc trong `wt-be-avatar-normalization`, cùng base):
  - `tags`: chuỗi nối bằng `", "` (`formatRestaurantTagsString`); `cuisineTypes`: mảng, mặc định `['Nhà hàng']`.
  - `status`: `r.status || 'open'`; schema chỉ cho `open | closed | pending`. `publicVisibilityFilter` cho cả `status: null` vào danh sách công khai.
  - `priceRange`/`giaCa` mặc định `'30.000đ - 150.000đ'`; giờ mở cửa mặc định `'08:00 - 22:00'`; rating mặc định 3.0 (`DEFAULT_NEUTRAL_RATING`).
  - `GET /favorites` (đã đăng nhập) trả document populate nguyên bản, **không qua mapper**. Store favorites local (khách) lưu `tags` dạng mảng, không có `status`.
- **Dữ liệu tag thật:** bản dump Cluster01 (178 quán) mỗi quán chỉ có **1 tag** (tab crawl như `ĐỒ ĂN`, `SUSHI`, `MÓN LẨU`); `giaCa`/`status` đều `None`. Seed demo (`libs/shared/src/seeding/demo-seeder.ts`) có 3 tag/quán. Card bị dài là do quán có nhiều tag (owner/Admin nhập), nên giới hạn hiển thị là cần thiết.
- **Card cũ:** render toàn bộ tag; tên `line-clamp-1`; badge dùng emoji (trái `AGENTS.md`); icon giá `DollarSign`; tự thêm tag "Nhà hàng" khi không có tag; `rating && (…)` có thể render `0`.

### 2.2 Thực hiện (worktree `wt-fe-card-redesign`)

- Fetch FE `main` qua `https://github.com/maanxx/KLTN-123-GastroWise-FE.git` (`d61ae37`), `git worktree add -b feat/restaurant-card-redesign ../wt-fe-card-redesign FETCH_HEAD`.
- `node_modules` là **symlink** sang clone FE chính (lockfile giống hệt `a106c33`↔`d61ae37`). Symlink hiện là `?? node_modules` (`.gitignore` chỉ có `node_modules/`, không khớp symlink): **không bao giờ `git add .`**.
- **Commit `45e6b3e`** `[feat]: thien redesign restaurant card UI`:
  - `src/lib/utils/restaurantCard.ts` (mới, hàm thuần, chỉ import tương đối để chạy được trong `node --test`): `parseRestaurantTags` (chuỗi hoặc mảng, bỏ rỗng, bỏ trùng không phân biệt hoa thường), `selectDisplayTags` (tối đa 3; ưu tiên `activeTags`, tag chung chung xếp cuối), `resolveRestaurantStatus`, `resolveDisplayRating` (giữ quy tắc cũ: >5 thì chia 2; ≤0 hoặc không hợp lệ thì `null`), `formatPriceRange` (`30.000đ`/`30,000`/`30k` → `30.000 – 150.000 ₫`; không đọc chắc thì trả nguyên văn).
  - `src/lib/constants/restaurant-card.ts` (mới): `MAX_VISIBLE_TAGS = 3`, `GENERIC_TAGS` (`đồ ăn`, `nhà hàng`, `quán ăn`, `restaurant`, `food`), `RESTAURANT_STATUSES`.
  - `src/components/features/restaurant/RestaurantCardTags.tsx` (mới): dòng tag cao cố định `h-6`, tag dài tự co (`min-w-0 truncate`), `+N` có `title` và `sr-only` liệt kê tag ẩn.
  - `RestaurantCard.tsx`: ảnh `aspect-[16/10]`; pill trạng thái + pill "AI đề xuất" góc trên trái; nút yêu thích 36 px có `type="button"`, `aria-label`, `aria-pressed`; rating + số lượt đánh giá góc dưới ảnh; tên `line-clamp-2 min-h-[2.5rem]`; "Quán uy tín" thành icon `BadgeCheck`; địa chỉ 1 dòng; giá (`Wallet`) + khoảng cách (`formatDistance`) dồn đáy; quán `closed` ảnh xám; bỏ emoji. **`handleToggleFavorite` giữ nguyên** (diff bỏ khoảng trắng chỉ khác 1 dấu phẩy cuối do Prettier). 275 dòng (< 300 theo `AGENTS.md`).
  - `src/locales/vi.json`, `en.json`: 15 key `restaurantCard.*`.
  - `package.json` (`npm test` chạy thêm `.temp/test-dist/lib/utils/__tests__/*.test.js`), `tsconfig.test.json` (include 4 file mới).
  - `src/lib/utils/__tests__/restaurantCard.test.ts` (mới).
- Push qua URL sạch; mở [FE PR #17](https://github.com/maanxx/KLTN-123-GastroWise-FE/pull/17).

### 2.3 Kiểm tra trực quan

- Trang tạm `src/app/card-preview-tmp/page.tsx` (dữ liệu mẫu cục bộ, 3 URL ảnh CDN ShopeeFood từ bản dump; **đã xoá, không commit**), `next dev -p 3917`, chụp bằng **Microsoft Edge headless** (máy không có Chrome/Playwright; không cài thêm gì). Dev server đã tắt.
- Ca biên: tên 88 ký tự, 8 tag, không tag, không địa chỉ, giá `Liên hệ`, `closed`, `pending`, rating thang 10, `activeTags="Món Nước"`.
- Kết quả: lưới desktop 4 cột cao đều; card rộng 358 px (mobile 1 cột) và 280–300 px (slider) không tràn; `+5` luôn hiện; tag trùng bộ lọc lên đầu.
- **Thất bại nhỏ:** `--window-size=390,…` của Edge headless không thu được viewport xuống 390 px (ảnh bị cắt, header cũng bị cắt). Đã thay bằng khung cố định 358/300 px. Lỗi `tsc` sau khi xoá trang tạm là do kiểu cũ trong `.next/types` (gitignored); build lại thì hết.
- Chưa kiểm tra trên thiết bị thật, chưa có dữ liệu backend thật (không chạy Core, không đụng `gastrowise-*`).

### 2.4 Sửa theo review: hiển thị `status` (commit `d15de27`)

- **Người dùng review:** `resolveRestaurantStatus()` mặc định `open` khi status null/thiếu/rỗng là sai. `status: null` lọt qua danh sách công khai nhưng không có nghĩa quán đã được xác minh đang hoạt động.
- **Sửa:** chỉ trả `open`/`closed`/`pending` khi input là chuỗi chứa giá trị hợp lệ (chấp nhận hoa thường, khoảng trắng); còn lại `null`, nên không có badge và không xám ảnh. Card không cần sửa.
- **Test:** thay ca "thiếu status → open" bằng `undefined`/`null`/`''`/`'   '` → `null`; thêm `'opened'`, `true`, object → `null`.
- **Ảnh hưởng theo màn hình:**
  - Explore, SSR, Swiper, gợi ý, tìm bằng ảnh: không đổi, vì Core đã đổi `null` thành `'open'` trước khi tới FE.
  - `/favorites` đã đăng nhập: `status: null` không còn hiện "Đang hoạt động".
  - `/favorites` khách: trước đây mọi card hiện "Đang hoạt động", nay không có badge.
- Đã cập nhật mô tả PR #17 và đăng comment kèm bảng ảnh hưởng.

### 2.5 Kết quả kiểm thử (có bằng chứng)

| Lệnh | `main` (cây `de1b52b` = `d61ae37`) | `d15de27` |
|---|---|---|
| `npm run type-check` | pass | pass (chạy lại lúc bàn giao) |
| `npm run lint` | exit 0, 0 lỗi, 445 warning | exit 0, 0 lỗi, 436 warning; file đã sửa 0 warning |
| `npm test` | 29/29 | 50/50 (chạy lại lúc bàn giao) |
| `npm run build` | – | pass |
| `prettier --check` file đã sửa | – | pass |
| `secretlint` file đã sửa | – | sạch |
| CI GitHub "Lint, Typecheck, Test & Build" | – | success: run 48128866445 + 48128960712 (`45e6b3e`), 48130061072 + 48130078417 (`d15de27`) |
| Vercel Preview | – | success |

Chưa kiểm thử: thiết bị thật iOS/Android, dữ liệu Core thật, dark mode (chỉ thêm class `dark:`), bản dịch `en` trên UI, trình đọc màn hình thật.

**Phân loại:** task redesign card **PASS WITH CONDITIONS**. Điều kiện: người dùng review/merge PR #17; badge của quán thiếu `status` chỉ biến mất hoàn toàn khi BE thôi mặc định `'open'` (Q35); chưa test thiết bị thật. Task ảnh đại diện (phiên 18) vẫn **BLOCKED**.

## 3. Vấn đề còn tồn tại (ngoài phạm vi PR #17)

- `mapRestaurantToDTO` vẫn bịa `status: 'open'`, `priceRange: '30.000đ - 150.000đ'`, giờ `08:00 - 22:00`, rating 3.0 khi thiếu. Card hiển thị lại các giá trị này (Q35, P0a).
- Fallback ảnh `https://picsum.photos/seed/<id>/600/400` vẫn còn trong card (Q32).
- `handleToggleFavorite` ghi mặc định `4.8`, `'40.000đ - 100.000đ'`, `'Món Việt'`, `'Việt Nam'` vào store local (logic favorite, không sửa theo ràng buộc).
- `.agents/AGENTS.md` của FE trỏ tới `docs/01…08` (không tồn tại) và đường dẫn BE sai (`/Users/thin/Developer/KLTN-123-GastroWise-BE`).
- Lint FE còn 436 warning có sẵn (import order, `no-unused-vars`, `no-console`).

## 4. Bàn giao

- Cập nhật `docs/development/handoffs/HANDOFF_SESSION.md` (mọi mục) và tạo file này trên nhánh `docs/m13-3-session-handoff` (Docs PR #5).
- Audit lúc bàn giao: 6 clone + 17 worktree sạch (trừ symlink `node_modules` chưa track trong `wt-fe-card-redesign`). Mọi nhánh local = GitHub, trừ BE `75760b9` (chưa push, chờ Q52). Clone FE/Mobile/AI ở `main` cũ chỉ **behind** (ahead 0). `origin` của 5 clone vẫn chứa credential nhúng (đếm bằng regex, không in).
