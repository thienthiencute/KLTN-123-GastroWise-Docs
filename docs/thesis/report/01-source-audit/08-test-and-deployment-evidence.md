# 08. Test and Deployment Evidence (`08-test-and-deployment-evidence.md`)

> Tài liệu chỉ ghi nhận bằng chứng kiểm thử, CI/CD và cấu hình triển khai thực tế có trong mã nguồn. Không tự tạo kết quả test hay chỉ số chưa chạy.

---

## 1. Bằng chứng CI/CD Pipelines (`.github/workflows/`)

Cả 5 repository mã nguồn đều có GitHub Actions CI workflows bảo vệ nhánh `main`:

| Repository | Workflow File(s) | Các Bước Kiểm tra Bắt buộc | Ghi chú |
|---|---|---|---|
| **BE** (`aa91acb`) | `.github/workflows/backend-ci.yml`, `mongodb-scheduled-backup.yml`, `mongodb-weekly-restore-drill.yml` | `git diff --check`, Node 24 `npm ci`, `tsc -p tsconfig.build.json --noEmit`, `npm run build:shared`, `npm run build:all`, `npm run test:microservices` (Jest), `npm run test:e2e:safety`, `npm run test:e2e:smoke:safety`, Python `py_compile` | `eslint` chạy ở chế độ `continue-on-error: true` (advisory). Có thêm workflow backup & restore drill định kỳ cho MongoDB. |
| **Customer FE** (`a106c33`) | `.github/workflows/web-user-ci.yml` | Node 20 `npm ci`, `npm run lint`, `npm run type-check`, `npm test` (`node --test` cho gateway contracts), `npm run build` | `next.config.mjs` có `ignoreDuringBuilds`/`ignoreBuildErrors`, nhưng CI chạy `npm run lint` và `npm run type-check` riêng trước `npm run build`. |
| **Admin FE** (`db35ef5`) | `.github/workflows/admin-ci.yml` | Node 20 `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test` (`auth.test.ts`, `axios.test.ts`), `npm run build` | — |
| **Mobile** (`b1a7b17`) | `.github/workflows/mobile-ci.yml`, `e2e-integration.yml` | Node 22 `npm ci`, `npm run type-check`, `npm test` (`mobile-contracts.test.mjs`), `npx expo export --platform ios` & `android`, `npx expo-doctor` | Có thêm `e2e-integration.yml` cho kiểm thử tích hợp Gateway. |
| **AI** (`3f56549`) | `.github/workflows/ai-ci.yml` | Python 3.12, `py_compile`, `ruff check --select E9,F63,F7,F82`, `unittest` (`tests/`, `evaluation/tests/`, `test_internal_auth.py`, `test_m7_recommender_quality.py`, `test_routing_contract.py`), + job `ai-startup-smoke` dựng `mongo:7.0` + chạy `uvicorn` smoke test | `ruff` full style report chạy dạng advisory. |

---

## 2. Cấu hình Triển khai (Deployment & Infrastructure)

1. **Docker Compose Local / Staging (`BE/docker-compose.yml`)**:
   - Đóng gói 5 container trên mạng `gastrowise_network`: `mongo-test` (`mongo:7.0`), `core-service` (`apps/core-service/Dockerfile`), `planning-service` (`apps/planning-service/Dockerfile`), `ai-service` (`../KLTN-123-GastroWise-AI/Dockerfile`), `nginx-gateway` (`nginx:1.27-alpine`).
   - Toàn bộ service đều có `healthcheck` và `depends_on: condition: service_healthy`.
2. **Modal Serverless cho AI (`AI/modal_app.py`, commit `3f56549`)**:
   - Định nghĩa `modal.App("gastrowise-ai")` dùng `debian_slim` Python 3.12, `memory=2048`, `scaledown_window=60`, `@modal.asgi_app()`.
3. **Vercel cho Web Customer & Web Admin**:
   - Ghi nhận trong `FE/README.md` và `Admin-FE/README.md` (biến môi trường trỏ tới HTTPS Gateway `/api/v1`).

---

## 3. Giới hạn Bằng chứng Thực thi Cục bộ
- Trong Phase 2 này, hệ thống **không** tự chạy lại toàn bộ CI suite trên máy local hay thu thập log GitHub Actions từ remote API; bằng chứng dựa trên định nghĩa workflow, bộ test có sẵn và báo cáo `evaluation/reports/` đã commit trong repo.
