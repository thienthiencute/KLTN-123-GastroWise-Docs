# 06. Cross-Repository Integration Audit (`06-cross-repository-integration.md`)

---

## 1. Ma trận Tích hợp Thực tế Giữa 6 Repositories

| Nguồn | Đích | Giao thức & Xác thực | Đường dẫn / Cơ chế | Trạng thái | Bằng chứng |
|---|---|---|---|---|---|
| Customer FE (`a106c33`) | BE Gateway (`:8080`) | HTTP REST + `Bearer JWT` | `/api/v1/{auth,restaurants,dishes,recommendations,reviews,favorites,contacts,itineraries}` | **Implemented and verified** | `FE/src/lib/api/{axiosClient,axios,client}.ts`, `BE/nginx/nginx.conf` |
| Admin FE (`db35ef5`) | BE Gateway (`:8080`) | HTTP REST + `Bearer JWT` (`admin`/`owner`) | `/api/v1/{auth,restaurants,dishes,users,reviews,favorites,itineraries,contacts}` | **Implemented and verified** | `Admin-FE/src/shared/lib/{axios,auth}.ts`, `BE/nginx/nginx.conf` |
| Mobile (`b1a7b17`) | BE Gateway (`:8080`) | HTTP REST + `Bearer JWT` | `/api/v1/{auth,restaurants,reviews,favorites,taste-dna,itineraries,interactions}` | **Implemented and verified** | `Mobile/src/lib/api/client.ts`, `BE/nginx/nginx.conf` |
| Planning Service (`aa91acb`) | Core Service ACL (`aa91acb`) | HTTP REST + `X-Internal-Service-Key` | `/api/v1/internal/{restaurants,taste-dna,interactions}` | **Implemented and verified** | `BE/apps/planning-service/src/acl/core-api.client.ts`, `BE/apps/core-service/src/internal/*` |
| Core Service (`aa91acb`) | AI Service (`3f56549`) | HTTP REST + `X-Internal-AI-Key` | `/predict-food`, `/weather-recommend`, `/recommend/hybrid`, `/cf/train`, `/recommend`, `/copilot/message`, `/analyze-sentiment` | **Implemented and verified** | `BE/apps/core-service/src/restaurants/restaurants.service.ts`, `reviews.service.ts` |
| Planning Service (`aa91acb`) | AI Service (`3f56549`) | HTTP REST + `X-Internal-AI-Key` | `POST /routes/optimize` (circuit breaker 3.5s -> Greedy) | **Implemented and verified** | `BE/apps/planning-service/src/acl/ai-api.client.ts` |
| Core / Planning / AI | MongoDB 7.0 | Mongo Wire (SCRAM auth) | `gastro_core` (`CORE_DB_USER` rw, `AI_DB_USER` ro), `gastro_planning` (`PLANNING_DB_USER` rw) | **Implemented and verified** | `BE/docker/mongo/01-init-users.js`, `AI/app/db/mongo.py` |

---

## 2. Đối chiếu Luồng Nghiệp vụ Xuyên Suốt

1. **Khám phá & Gợi ý Cá nhân hóa**:
   - Customer FE (SSR + CSR) & Mobile -> `GET /api/v1/restaurants`, `/nearby`, `/weather-recommend`, `/recommended` -> Core Service -> AI Service (`/recommend`, `/weather-recommend`, `/recommend/hybrid`) -> MongoDB `restaurants` & `taste_dna_profiles`. (**Implemented and verified**).
2. **Lập & Tối ưu Lộ trình Food Tour**:
   - Customer FE (`/ai-planner`, `/preferences`) & Mobile (`ai-planner.tsx`, `itinerary/[id].tsx`) -> `POST /api/v1/itineraries/generate` -> Nginx -> Planning Service -> Core ACL (lấy ứng viên + Taste DNA) -> AI `/routes/optimize` -> lưu `itineraries`. (**Implemented and verified**).
3. **Đánh giá & Củng cố Taste DNA**:
   - Customer FE (`ReviewModal`) & Mobile (`restaurant/review/[id].tsx`) -> `POST /api/v1/reviews` -> Core Service -> AI `/analyze-sentiment` -> lưu `reviews` -> tính lại `diemTrungBinh` -> cập nhật `taste_dna_profiles` (EMA). (**Implemented and verified**).
4. **Nhận diện Món ăn qua Ảnh**:
   - Customer FE (`/ai-nutri`, `ImageSearchModal`) -> `POST /api/v1/restaurants/search-by-image` -> Core Service -> AI `/predict-food`. (**Implemented** trên Web FE; **Mock/demo** trên Mobile `ai-nutri.tsx`).

---

## 3. Các Điểm Lệch Tích hợp (Integration Gaps)

| Vấn đề | Phía Client | Phía Backend / AI | Mức độ |
|---|---|---|---|
| **Đặt bàn** | Customer FE (`BookingModal.tsx`) & Mobile (`restaurant/booking/[id].tsx`) có UI | Không có controller `/reservations` | **UI Only / Not implemented** |
| **Thông báo** | Customer FE tắt `useNotification`; Mobile (`notifications.tsx`) dùng dữ liệu tĩnh | Chỉ có schema cascade `Notification`, không có API | **Mock / Not implemented** |
| **Refresh Token** | 3 client chưa có interceptor gọi `/auth/refresh` (logout ngay khi `401`) | `POST /api/v1/auth/refresh` đã triển khai | **Backend Only** |
| **AI Nutri Camera** | Mobile `ai-nutri.tsx` dùng 3 món mẫu cứng | Backend & AI `/predict-food` đã sẵn sàng (Web FE đã nối) | **Partially implemented** |
| **Admin AI Helpers & Settings** | Admin FE `/restaurants` (`handleGenerateAiInfo`), `/menu` (`handleSimulateScan`), `/settings`, biểu đồ Dashboard | Không gọi AI/Backend | **Mock/demo** |
