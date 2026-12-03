# 03. Phân tích Customer Frontend (`03-customer-frontend-analysis.md`)

> Nguồn phân tích: `e:\KLTN-123-GASTROWISE\KLTN-123-GastroWise-FE`.

---

## A. Công nghệ Sử dụng

- **Framework & Ngôn ngữ**: Next.js `14.2.35` (App Router), React `^18.3.1`, TypeScript `^5.5.3` (`strict: true`, lưu ý `next.config.mjs` đặt `ignoreDuringBuilds: true` và `ignoreBuildErrors: true`).
- **UI & Styling**: Tailwind CSS `^3.4.6` (Emerald `#10b981`, Amber `#f59e0b`, Orange `#f97316`, font `Be Vietnam Pro`), Framer Motion `^11.3.0`, Lucide React `^0.400.0`, Swiper `^14.2.0`, Sonner `^2.0.8`.
- **Bản đồ**: Leaflet `^1.9.4` + React-Leaflet `^4.2.1` (`RestaurantMap.tsx`).
- **Quản lý State & Data Fetching**: TanStack React Query `^5.51.0`, Zustand `^4.5.4` (5 stores: `useAuthStore`, `useCartStore`, `useFavoritesStore`, `useLangStore`, `usePreferenceStore`), Form (`react-hook-form` + `zod`).
- **API Client**: Có 3 instance Axios (`axiosClient`, `api`, `apiClient`) đều trỏ về `NEXT_PUBLIC_API_GATEWAY_URL` (`http://localhost:8080/api/v1`) + `fetch` thuần cho SSR (`getSsrGatewayBaseUrl()`).
- **Bảo mật & Xác thực**: Lưu token tại `localStorage` hoặc `sessionStorage` (`token`, `accessToken`, `refreshToken`); đồng bộ đăng nhập/đăng xuất đa tab qua `BroadcastChannel('gastrowise_auth_channel')` trong `SessionGuardProvider.tsx`. **Không có `middleware.ts`**, bảo vệ route thực hiện ở phía client. **Chưa triển khai tự động refresh token** (gặp `401` sẽ xóa token và chuyển hướng `/login`).
- **Đa ngôn ngữ (i18n)**: Tự xây dựng bằng Zustand (`useLangStore` `'vi'`/`'en'`) + `src/locales/{vi,en}.json`.

---

## B. Cấu trúc Thư mục (`src/`)

- `src/app/`: Các trang SSR & CSR (`page.tsx`, `(auth)/*`, `auth/callback`, `(main)/*`).
- `src/components/`: `features/` (`ai`, `itinerary`, `landing`, `preferences`, `restaurant`), `layout/` (`Navbar`, `Footer`, `GastroBotWidget`, `ImageSearchModal`, `CartDrawer`, `FloatingSidebar`), `ui/`.
- `src/lib/`: `api/` (`axios.ts`, `axiosClient.ts`, `client.ts`, `config.ts`, `endpoints.ts`, `favorite.api.ts`, `itinerary.api.ts`, `notification.api.ts`, `profile.api.ts`, `restaurant.api.ts`, `review.api.ts`), `constants/`, `errors/`, `mock/`, `utils/`, `validation/`.
- `src/hooks/queries/`: `useAuth.ts`, `useFavorite.ts`, `useItinerary.ts`, `useNotification.ts`, `useProfile.ts`, `useRestaurants.ts`, `useReviews.ts`.
- `src/providers/`: `QueryProvider.tsx`, `SessionGuardProvider.tsx`.
- `src/stores/`: 5 Zustand stores.

---

## C. Danh sách Màn hình & Chức năng Thực tế

| Tuyến đường | File | Rendering | Mục đích & Thành phần chính | API sử dụng |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | SSR + CSR | Trang chủ khám phá: `HeroSection`, `AiWeatherRecommendationCard` (CSR), `CollectionsSlider`, `PersonalizedRecommendationsSSR` (SSR), `FeaturedRestaurantsSSR` (SSR), `SearchFilterBar` + `AllRestaurantsSSR` (SSR) | `GET /restaurants`, `GET /restaurants/weather-recommend` |
| `/login` | `src/app/(auth)/login/page.tsx` | CSR | Đăng nhập email/mật khẩu, "Ghi nhớ email", nút Google OAuth | `POST /auth/login`, `GET /auth/google` |
| `/register` | `src/app/(auth)/register/page.tsx` | CSR | Đăng ký tài khoản (tự sinh `username`), nút Google OAuth | `POST /auth/register`, `GET /auth/google` |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` | CSR | Khôi phục mật khẩu qua **Email OTP** hoặc **Google 2FA TOTP** | `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/2fa/reset-password` |
| `/auth/callback` | `src/app/auth/callback/page.tsx` | CSR | Nhận `accessToken` & `refreshToken` từ Google OAuth redirect, lấy profile | `GET /auth/profile` |
| `/explore` | `src/app/(main)/explore/page.tsx` | SSR | Tìm kiếm & lọc quán ăn nâng cao theo URL `searchParams` (`page`, `search`/`q`, `tags`, `rating`, `openNow`, `sortBy`) | `GET /restaurants` |
| `/restaurant/[id]` | `src/app/(main)/restaurant/[id]/page.tsx` | CSR | Chi tiết quán: `RestaurantHero`, `RestaurantMenu`, `RestaurantReviews` (kèm `ReviewModal`), `RestaurantInfo` (kèm `RestaurantMap` Leaflet, `BookingModal`) | `GET /restaurants/:id`, `GET /restaurants/:id/dishes`, `GET /reviews/restaurant/:id`, `POST /reviews`, `POST /favorites/toggle` |
| `/ai-planner` | `src/app/(main)/ai-planner/page.tsx` | CSR | Nhập prompt, ngân sách, loại bữa (`morning`, `lunch_dinner`, `full_day`) để AI tạo lộ trình (yêu cầu đăng nhập) | `POST /itineraries/generate` |
| `/ai-nutri` | `src/app/(main)/ai-nutri/page.tsx` | CSR | Tải ảnh món ăn lên để AI nhận diện, hiển thị thông tin dinh dưỡng (heuristic local `getMockNutrition`) và quán gợi ý | `POST /restaurants/search-by-image` |
| `/preferences` | `src/app/(main)/preferences/page.tsx` | SSR shell + CSR | Wizard 4 bước (`CuisineStep`, `TimeStep`, `BudgetStep`, `OptionsStep`) -> sinh lộ trình | `POST /itineraries/generate` |
| `/itinerary` | `src/app/(main)/itinerary/page.tsx` | SSR shell + CSR | Danh sách lộ trình AI đã lưu của người dùng | `GET /itineraries` |
| `/itinerary/[id]` | `src/app/(main)/itinerary/[id]/page.tsx` | CSR | Chi tiết timeline lộ trình, xác nhận/lưu lộ trình, chia sẻ URL, mở Google Maps | `GET /itineraries/:id`, `PATCH /itineraries/:id` |
| `/profile` | `src/app/(main)/profile/page.tsx` | CSR | Hồ sơ cá nhân, cập nhật thông tin, upload avatar, đăng xuất, tab `taste-dna` (`AiTasteDnaCard`), achievements, vouchers | `GET /auth/profile`, `PATCH /auth/profile`, `POST /auth/avatar`, `POST /auth/logout` |
| `/favorites` | `src/app/(main)/favorites/page.tsx` | CSR | Danh sách quán yêu thích (fallback `useFavoritesStore` khi chưa đăng nhập), lọc theo danh mục & từ khóa | `GET /favorites`, `POST /favorites/toggle` |
| `/contact` | `src/app/(main)/contact/page.tsx` | CSR | Form gửi liên hệ/hợp tác (`FEEDBACK`, `MERCHANT`, `COMPLAINT`, `OTHER`) + iframe Google Maps | `POST /contacts` |
| `/about`, `/cookies`, `/privacy`, `/support`, `/terms` | `src/app/(main)/*/page.tsx` | CSR | Các trang thông tin tĩnh, hỗ trợ đa ngôn ngữ `useTranslation()` | Không |

**Widget dùng chung (`layout/`)**:
- `GastroBotWidget.tsx`: Chatbot nổi góc màn hình gọi `POST /restaurants/chat`.
- `ImageSearchModal.tsx`: Modal tìm kiếm bằng ảnh gọi `POST /restaurants/search-by-image`.

---

## D. Đối chiếu API với Backend

- **Khớp hoàn toàn**: Các API Auth (`/auth/login`, `/auth/register`, `/auth/google`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/2fa/reset-password`, `/auth/profile`, `/auth/avatar`), Restaurants (`/restaurants`, `/restaurants/:id`, `/restaurants/:id/dishes`, `/recommendations/food`, `/restaurants/weather-recommend`, `/restaurants/search-by-image`, `/restaurants/chat`), Reviews (`/reviews/restaurant/:id`, `/reviews`), Favorites (`/favorites`, `/favorites/toggle`), Itineraries (`/itineraries/generate`, `/itineraries`, `/itineraries/:id`), Contacts (`/contacts`).
- **Tồn tại khai báo nhưng chưa có trang/chức năng**:
  - `ROUTES.HISTORY` (`/history`), `ROUTES.STATISTICS` (`/statistics`) trong `src/lib/constants/routes.ts` và `API_ENDPOINTS.auth.refresh` trong `endpoints.ts`: khai báo nhưng chưa có UI/interceptor tương ứng.
  - `notification.api.ts` & `useNotification.ts`: chủ động vô hiệu hóa (`enabled: false`) vì `/notifications` chưa có ở Backend.
  - `BookingModal.tsx`: chỉ là modal UI, không có endpoint `/reservations` phía Backend.
