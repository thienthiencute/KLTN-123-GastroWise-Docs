# 11. Tổng hợp Công nghệ Sử dụng (`11-technology-stack.md`)

---

| Thành phần | Ngôn ngữ & Runtime | Framework chính | Thư viện UI / State / Validation | Cơ sở dữ liệu / Lưu trữ | AI / ML / Tích hợp ngoài |
|---|---|---|---|---|---|
| **Backend (`KLTN-123-GastroWise-BE`)** | TypeScript `^5.7.3`, Node.js | NestJS `^11.0.1` (Monorepo), Nginx `1.27-alpine` | `class-validator`, `class-transformer`, `passport-jwt`, `passport-google-oauth20`, `bcrypt`, `otplib`, `qrcode` | MongoDB 7.0 (`mongoose ^8.19.2`), Disk local (`uploads/`) | `@google/generative-ai`, `nodemailer`, `axios` |
| **AI Service (`KLTN-123-GastroWise-AI`)** | Python 3.12 | FastAPI, Uvicorn | Pydantic v2, `python-multipart` | PyMongo (read-only `gastro_core`), In-memory `pandas` DataFrame & TF-IDF cache | `scikit-learn` (`TfidfVectorizer`, `TruncatedSVD`), `torch`, `ultralytics` (YOLOv11m), `transformers` (ViSoBERT), `opencv-python-headless`, `ortools` (lazy), Open-Meteo API |
| **Customer FE (`KLTN-123-GastroWise-FE`)** | TypeScript `^5.5.3` | Next.js `14.2.35` (App Router), React `^18.3.1` | Tailwind CSS `^3.4.6`, TanStack Query `^5.51.0`, Zustand `^4.5.4`, `react-hook-form` + `zod`, `leaflet` / `react-leaflet`, `framer-motion`, `swiper`, `sonner` | `localStorage` / `sessionStorage`, `BroadcastChannel` | Axios `^1.7.2`, Google OAuth redirect |
| **Admin FE (`KLTN-123-GastroWise-Admin-FE`)** | TypeScript `^5` | Next.js `15.5.29` (App Router), React `19.3.1` | Tailwind CSS `^4.3.3`, Recharts `^3.10.1`, `lucide-react` | `localStorage` | Axios `^1.19.0` |
| **Mobile App (`KLTN-123-GastroWise-Mobile`)** | TypeScript `~6.0.3` | Expo `^58.0.0`, React Native `0.88.1`, Expo Router `~58.0.33`, React `19.3.0` | Zustand `^5.0.15`, `react-native-svg`, `lucide-react-native` | `expo-secure-store` (native), `localStorage` (web) | Axios `^1.20.0`, `Linking` (Google Maps, `tel:`), `Share`, `api.qrserver.com` |
| **Hạ tầng & Kiểm thử** | Docker Compose, GitHub Actions | Docker Engine, Jest `^30.0.0`, `node:test`, `unittest` | `eslint`, `prettier`, `secretlint`, `ruff` | Volume `mongo_test_data` | — |
