# 12. Danh mục Bằng chứng Mã nguồn (`12-source-evidence-index.md`)

> Tài liệu đối chiếu nhanh các tệp mã nguồn quan trọng làm bằng chứng cho toàn bộ nhận định trong Phase 1.

---

## 1. `KLTN-123-GastroWise-BE`
- **Kiến trúc & Docker**: `docker-compose.yml`, `nest-cli.json`, `nginx/nginx.conf`, `nginx/15-generate-cors-map.sh`
- **Entrypoint & Core Modules**:
  - `apps/core-service/src/main.ts`, `apps/core-service/src/app.module.ts`
  - `apps/planning-service/src/main.ts`, `apps/planning-service/src/app.module.ts`
  - `libs/shared/src/database/mongo-uri.util.ts`, `libs/shared/src/guards/internal-auth.guard.ts`, `libs/shared/src/utils/correlation-id.middleware.ts`
- **Auth & RBAC**:
  - `apps/core-service/src/auth/{auth.controller.ts,auth.service.ts,jwt.strategy.ts,google.strategy.ts,roles.guard.ts}`
- **Controllers & Business Services**:
  - `apps/core-service/src/users/{users.controller.ts,users.service.ts}`
  - `apps/core-service/src/restaurants/{restaurants.controller.ts,dishes.controller.ts,recommendations.controller.ts,restaurants.service.ts}`
  - `apps/core-service/src/reviews/{reviews.controller.ts,reviews.service.ts}`
  - `apps/core-service/src/favorites/{favorites.controller.ts,favorites.service.ts}`
  - `apps/core-service/src/contacts/{contacts.controller.ts,contacts.service.ts}`
  - `apps/core-service/src/interactions/{interactions.controller.ts,interactions.service.ts}`
  - `apps/core-service/src/taste-dna/{taste-dna.controller.ts,taste-dna.service.ts}`
  - `apps/core-service/src/internal/{internal-restaurants.controller.ts,internal-taste-dna.controller.ts,internal-interactions.controller.ts}`
  - `apps/planning-service/src/itineraries/{itineraries.controller.ts,itineraries.service.ts}`
  - `apps/planning-service/src/acl/{core-api.client.ts,ai-api.client.ts}`
- **Database, Migrations & Ingestion**:
  - `apps/core-service/src/**/schemas/*.schema.ts`
  - `apps/planning-service/src/itineraries/schemas/itinerary.schema.ts`
  - `docker/mongo/01-init-users.js`, `scripts/migrations/core/v002..v004*.ts`, `scripts/ingestion/{ingest.ts,ingest-food-dataset.ts}`

## 2. `KLTN-123-GastroWise-AI`
- **Entrypoint & Config**: `main.py`, `api.py`, `Dockerfile`, `requirements.txt`, `app/config.py`, `data.yaml`
- **Database & Auth**: `app/db/mongo.py`, `app/core/auth.py`
- **Core AI Engines**: `app/core/{recommender.py,collaborative_filter.py,weather_service.py,vision_service.py,nutrition_data.py,sentiment_service.py,nlu_service.py,route_optimizer.py,rating_normalizer.py,text_utils.py}`
- **API Routers & Schemas**: `app/api/v1/{router.py,recommendation.py,weather.py,vision.py,sentiment.py,routing.py,copilot.py}`, `app/schemas/*.py`
- **Evaluation Reports**: `evaluation/reports/{latest_evaluation.json,latest_comparison.md,latest_comparison.json}`, `tests/contracts/*`

## 3. `KLTN-123-GastroWise-FE`
- **Config & Core**: `package.json`, `next.config.mjs`, `tailwind.config.ts`
- **Pages**: `src/app/page.tsx`, `src/app/(auth)/*`, `src/app/auth/callback/page.tsx`, `src/app/(main)/*/page.tsx`
- **API & Auth**: `src/lib/api/{axios.ts,axiosClient.ts,client.ts,config.ts,endpoints.ts,*.api.ts}`, `src/lib/utils/storage.ts`, `src/providers/SessionGuardProvider.tsx`
- **Components & Stores**: `src/components/features/**`, `src/components/layout/{GastroBotWidget.tsx,ImageSearchModal.tsx}`, `src/stores/*.ts`, `src/hooks/queries/*.ts`

## 4. `KLTN-123-GastroWise-Admin-FE`
- **Config & Core**: `package.json`, `next.config.ts`, `src/shared/lib/{auth.ts,axios.ts}`
- **Layout & Copilot**: `src/shared/components/layout/AdminLayout.tsx`, `src/shared/components/ui/AiCopilot.tsx`
- **Pages**: `src/app/{page,login/page,restaurants/page,menu/page,reviews/page,users/page,itineraries/page,contacts/page,ai-insights/page,bookings/page,settings/page}.tsx`

## 5. `KLTN-123-GastroWise-Mobile`
- **Config & Core**: `package.json`, `app.json`, `src/constants/index.ts`, `src/store/authStore.ts`
- **API, Storage & Analytics**: `src/lib/api/{client.ts,diagnostics.ts}`, `src/lib/storage/authStorage.ts`, `src/lib/analytics/tracker.ts`, `src/lib/itinerary/payload.ts`
- **Screens**: `src/app/{_layout,index,ai-assistant,ai-nutri,ai-planner,favorites,notifications}.tsx`, `src/app/(auth)/*.tsx`, `src/app/(tabs)/*.tsx`, `src/app/itinerary/[id].tsx`, `src/app/profile/*.tsx`, `src/app/restaurant/**/*.tsx`
