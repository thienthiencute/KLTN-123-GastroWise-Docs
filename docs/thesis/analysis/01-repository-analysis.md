# 01. Phân tích Chi tiết 5 Repositories (`01-repository-analysis.md`)

---

## 1. Repository 1: `KLTN-123-GastroWise-AI`
- **Owner / URL**: `thienthiencute` — `https://github.com/thienthiencute/KLTN-123-GastroWise-AI.git`
- **Công nghệ**: Python 3.12 (`Dockerfile`), FastAPI, Uvicorn, Pydantic, PyMongo, Pandas, scikit-learn (`TfidfVectorizer`, `TruncatedSVD`), PyTorch, Ultralytics (YOLOv11m), HuggingFace Transformers (`5CD-AI/Vietnamese-Sentiment-visobert`), OpenCV (`opencv-python-headless`), Pillow, Requests, OR-Tools (lazy import với fallback).
- **Entrypoint**:
  - `main.py` (L29–34): Khởi tạo `FastAPI(..., lifespan=lifespan)`, gắn global exception handlers cho `DatabaseLoadError` và `DatasetValidationError` (HTTP `503`), mount `api_v1_router` và endpoint `GET /`.
  - `api.py` (L1–11): Wrapper tương thích ngược import `app` từ `main`.
- **Cấu trúc thư mục & Module chính**:
  - `app/config.py`: Đọc biến môi trường (`.env` fallback parser), từ điển `EN_VI_MAPPING`, `TAG_KNOWLEDGE_BASE`, `LOCATION_NAMES`, `CANDIDATE_TAGS`, `WEATHER_FOOD_MATRIX`.
  - `app/db/mongo.py`: Kết nối MongoDB (`pymongo`), chuẩn hóa/kiểm tra dữ liệu (`normalize_and_validate_documents`), cache `df` và `tfidf_vectorizer`.
  - `app/core/`: `auth.py`, `recommender.py`, `collaborative_filter.py`, `weather_service.py`, `vision_service.py`, `nutrition_data.py`, `sentiment_service.py`, `nlu_service.py`, `route_optimizer.py`, `rating_normalizer.py`, `text_utils.py`.
  - `app/schemas/`: `recommendation.py`, `weather.py`, `vision.py`, `sentiment.py`, `routing.py`, `copilot.py`.
  - `app/api/v1/`: `router.py`, `recommendation.py`, `weather.py`, `vision.py`, `sentiment.py`, `routing.py`, `copilot.py`.
  - `best.pt`, `yolo11m.pt`, `data.yaml`: Trọng số YOLO và cấu hình 5 lớp món ăn.
  - `evaluation/`, `tests/`, `test_*.py`: Bộ kiểm thử hợp đồng API, unit test và benchmark tổng hợp.
- **Cách khởi chạy**: `python main.py` hoặc `uvicorn main:app --host 127.0.0.1 --port 5000` (hoặc Docker qua `Dockerfile`).
- **Môi trường triển khai & Tích hợp ngoài**: Docker container (`gastrowise-ai-service:5000`), đọc read-only MongoDB (`gastro_core` / `gastro_core_test`), gọi Open-Meteo Weather API (`https://api.open-meteo.com/v1/forecast`).

---

## 2. Repository 2: `KLTN-123-GastroWise-BE`
- **Owner / URL**: `maanxx` — `https://github.com/maanxx/KLTN-123-GastroWise-BE.git`
- **Công nghệ**: TypeScript `^5.7.3`, NestJS `^11.0.1` (Monorepo), Mongoose `^8.19.2` (MongoDB 7.0), Passport (`passport-jwt`, `passport-google-oauth20`), `bcrypt`, `otplib`, `qrcode`, `nodemailer`, `@google/generative-ai`, `axios`, `class-validator`, `class-transformer`, Nginx `1.27-alpine`.
- **Entrypoints**:
  - `apps/core-service/src/main.ts` (`bootstrap`, cổng `3001`)
  - `apps/planning-service/src/main.ts` (`bootstrap`, cổng `3003`)
  - `nginx/nginx.conf` (API Gateway cổng `8080`)
  - *(Legacy không dùng)* `src/main.ts`
- **Cấu trúc thư mục & Module chính**:
  - `apps/core-service/src/`: `auth/`, `users/`, `restaurants/`, `reviews/`, `favorites/`, `contacts/`, `interactions/`, `taste-dna/`, `internal/`, `health/`.
  - `apps/planning-service/src/`: `itineraries/`, `acl/` (`CoreApiClient`, `AiApiClient`), `auth/`, `health/`.
  - `libs/shared/src/`: `contracts/`, `database/`, `enums/`, `guards/`, `health/`, `ingestion/`, `migrations/`, `utils/`.
  - `nginx/`: `nginx.conf`, `15-generate-cors-map.sh`.
  - `docker/mongo/`: `01-init-users.js`, `ensure-auth-users.sh`.
  - `scripts/`: `migrations/`, `ingestion/`, `e2e/`, `backup/`.
- **Cách khởi chạy**: `docker compose --env-file .env.docker.local up -d --build` (khởi chạy đủ `mongo-test`, `core-service`, `planning-service`, `ai-service`, `nginx-gateway`), hoặc chạy dev từng service `npm run start:core:dev` và `npm run start:planning:dev`.
- **Môi trường triển khai & Tích hợp ngoài**: Docker Compose (`docker-compose.yml`), gọi `ai-service`, Google OAuth 2.0, SMTP (`nodemailer`), Google Gemini (`gemini-1.5-flash`), Google Apps Script Webhook.

---

## 3. Repository 3: `KLTN-123-GastroWise-FE`
- **Owner / URL**: `maanxx` — `https://github.com/maanxx/KLTN-123-GastroWise-FE.git`
- **Công nghệ**: Next.js `14.2.35` (App Router), React `^18.3.1`, TypeScript `^5.5.3`, Tailwind CSS `^3.4.6`, TanStack React Query `^5.51.0`, Zustand `^4.5.4`, Axios `^1.7.2`, React Hook Form `^7.52.0` + Zod `^3.23.8`, Leaflet / React-Leaflet, Framer Motion, Swiper, Lucide React, Sonner.
- **Entrypoint**: `src/app/layout.tsx` và `src/app/page.tsx`.
- **Cấu trúc thư mục & Module chính**:
  - `src/app/`: Trang chủ `/`, `(auth)/` (`login`, `register`, `forgot-password`), `auth/callback`, `(main)/` (`explore`, `restaurant/[id]`, `ai-planner`, `ai-nutri`, `preferences`, `itinerary`, `itinerary/[id]`, `profile`, `favorites`, `contact`, `about`, `cookies`, `privacy`, `support`, `terms`).
  - `src/components/`: `features/` (`ai`, `itinerary`, `landing`, `preferences`, `restaurant`), `layout/` (`Navbar`, `Footer`, `GastroBotWidget`, `ImageSearchModal`, `CartDrawer`, `FloatingSidebar`), `ui/`.
  - `src/lib/`: `api/` (`axios.ts`, `axiosClient.ts`, `client.ts`, `config.ts`, `endpoints.ts`, domain APIs), `constants/`, `errors/`, `mock/`, `utils/`, `validation/`.
  - `src/hooks/queries/`, `src/providers/`, `src/stores/`, `src/locales/`.
- **Cách khởi chạy**: `npm run dev` (cổng `3000`, cần `NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:8080/api/v1` trong `.env.local`).
- **Môi trường triển khai**: Next.js dev/production hoặc Vercel (`README.md`).

---

## 4. Repository 4: `KLTN-123-GastroWise-Admin-FE`
- **Owner / URL**: `maanxx` — `https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE.git`
- **Công nghệ**: Next.js `15.5.29` (App Router), React `19.3.1`, TypeScript `^5`, Tailwind CSS `^4.3.3`, Axios `^1.19.0`, Recharts `^3.10.1`, Lucide React `^1.31.0` (`@tanstack/react-query` có trong `package.json` nhưng không import trong `src/`).
- **Entrypoint**: `src/app/layout.tsx` (bọc toàn bộ trong `AdminLayout`) và `src/app/page.tsx`.
- **Cấu trúc thư mục & Module chính**:
  - `src/app/`: `/` (Dashboard), `/login`, `/restaurants`, `/menu`, `/reviews`, `/ai-insights`, `/users` (Admin-only), `/itineraries` (Admin-only), `/contacts` (Admin-only), `/bookings` (redirect sang `/itineraries`), `/settings` (UI tĩnh).
  - `src/shared/components/`: `layout/AdminLayout.tsx`, `ui/AiCopilot.tsx`, `ui/Badge.tsx`, `ui/Button.tsx`.
  - `src/shared/lib/`: `auth.ts` (RBAC + localStorage), `axios.ts` (`apiClient` + interceptor 401 fail-closed), `__tests__/`.
- **Cách khởi chạy**: `npm install && npm run dev` (chạy trên cổng `3002`, biến `NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1`).

---

## 5. Repository 5: `KLTN-123-GastroWise-Mobile`
- **Owner / URL**: `maanxx` — `https://github.com/maanxx/KLTN-123-GastroWise-Mobile.git`
- **Công nghệ**: Expo `^58.0.0`, React Native `0.88.1`, React `19.3.0`, Expo Router `~58.0.33`, TypeScript `~6.0.3`, Axios `^1.20.0`, Zustand `^5.0.15`, `expo-secure-store`, `react-native-svg`, `lucide-react-native`.
- **Entrypoint**: `expo-router/entry` (`package.json`, `index.ts`) -> `src/app/_layout.tsx` -> `src/app/index.tsx` (redirect `/(tabs)`).
- **Cấu trúc thư mục & Module chính**:
  - `src/app/`: `(auth)/` (`login`, `register`, `forgot-password`), `(tabs)/` (`index`, `explore`, `itineraries`, `profile`, `bookings` redirect), stack screens (`ai-assistant`, `ai-nutri`, `ai-planner`, `favorites`, `notifications`, `itinerary/[id]`, `profile/edit`, `profile/taste-dna`, `profile/two-factor`, `restaurant/[id]`, `restaurant/booking/[id]`, `restaurant/review/[id]`).
  - `src/constants/index.ts`, `src/store/authStore.ts`, `src/lib/api/` (`client.ts`, `diagnostics.ts`), `src/lib/analytics/tracker.ts`, `src/lib/itinerary/payload.ts`, `src/lib/storage/authStorage.ts`.
- **Cách khởi chạy**: `npm install && npx expo start --clear` (biến `EXPO_PUBLIC_API_URL` trỏ về `:8080/api/v1`).
- **Tích hợp ngoài**: Gọi Nginx Gateway, mở Google Maps / `tel:` qua `Linking.openURL`, dùng `https://api.qrserver.com/v1/create-qr-code/` để render QR chia sẻ lộ trình.
