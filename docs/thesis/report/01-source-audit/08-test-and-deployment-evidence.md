# 08. Test and Deployment Evidence (`08-test-and-deployment-evidence.md`)

> Tài liệu phân biệt rạch ròi giữa **tồn tại file cấu hình/test**, **kết quả chạy GitHub Actions thực tế**, **trạng thái bảo vệ nhánh (Branch Protection)**, và **trạng thái triển khai thực tế (Deployment)**.

---

## 1. Bảng Tổng hợp Bằng chứng CI/CD & Branch Protection

| Repository (`origin/main` SHA) | Workflow File Exists (`Source Verified`) | GitHub Actions Run Succeeded (`Test Passed` / `Integration Verified`) | Branch Protection / Ruleset & Required Checks | Deployment Completed |
|---|---|---|---|---|
| **`maanxx/KLTN-123-GastroWise-BE`** (`df19ca7`) | `.github/workflows/backend-ci.yml`, `mongodb-scheduled-backup.yml`, `mongodb-weekly-restore-drill.yml` | **Test Passed**: `Backend CI` trên `main` (`df19ca7`, PR #40) — `completed` / `success` ([Run #47049361619](https://github.com/maanxx/KLTN-123-GastroWise-BE/actions/runs/47049361619)) | **Not Verified** (API `/branches/main/protection` trả `401 Unauthorized` khi không có admin token) | **Not Verified** (Docker Compose local chỉ xác minh cấu hình tĩnh; Atlas transfer mới ở mức `local_only_validation`) |
| **`maanxx/KLTN-123-GastroWise-FE`** (`a106c33`) | `.github/workflows/web-user-ci.yml` | **Test Passed**: `Web User CI` trên `main` (`a106c33`) — `completed` / `success` ([Run #46385878027](https://github.com/maanxx/KLTN-123-GastroWise-FE/actions/runs/46385878027)) | **Not Verified** | **Not Verified** (Vercel deployment không có log/URL xác thực) |
| **`maanxx/KLTN-123-GastroWise-Admin-FE`** (`db35ef5`) | `.github/workflows/admin-ci.yml` | **Test Passed**: `Web Admin CI` trên `main` (`db35ef5`) — `completed` / `success` ([Run #46384462151](https://github.com/maanxx/KLTN-123-GastroWise-Admin-FE/actions/runs/46384462151)) | **Not Verified** | **Not Verified** (Vercel deployment không có log/URL xác thực) |
| **`maanxx/KLTN-123-GastroWise-Mobile`** (`b1a7b17`) | `.github/workflows/mobile-ci.yml`, `e2e-integration.yml` | **Test Passed** & **Integration Verified**: `Mobile Quality CI` ([Run #46477083276](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/actions/runs/46477083276)) & `End-to-End Integration Tests` ([Run #46477083602](https://github.com/maanxx/KLTN-123-GastroWise-Mobile/actions/runs/46477083602)) đều `completed` / `success` trên `main` (`b1a7b17`) | **Not Verified** | **Not Verified** (chưa có bằng chứng EAS/App Store/Play Store release) |
| **`thienthiencute/KLTN-123-GastroWise-AI`** (`3f56549`) | `.github/workflows/ai-ci.yml` | **Test Passed** & **Integration Verified** (Mongo smoke): `AI Service CI` trên `main` (`3f56549`) — `completed` / `success` ([Run #46852266470](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/actions/runs/46852266470)) | **Not Verified** | **Not Verified** (`modal_app.py` mới ở mức `Source Verified`, chưa có log deploy Modal) |

---

## 2. Chi tiết Phạm vi Kiểm thử của Từng CI Run

- **BE (`Backend CI` #47049361619)**: Chạy `git diff --check`, `tsc -p tsconfig.build.json --noEmit`, `npm run build:shared`, `npm run build:all`, `npm run test:microservices` (Jest, bao gồm các suite mới `acquire-foody-public.spec.ts`, `cluster01-restaurant.normalizer.spec.ts`, `import-cluster01-local.spec.ts`, `atlas-transfer.spec.ts`), `test:e2e:safety`, `test:e2e:smoke:safety` (Docker-independent), và `py_compile`. Lưu ý `eslint` chạy ở chế độ `continue-on-error: true`. (Báo cáo `M10_2_6_ATLAS_TRANSFER_PREPARATION_REPORT.md` cũng ghi nhận `30/30` suites, `228/228` tests passed cho `ingestion/` và `core-service/`).
- **Customer FE (`Web User CI` #46385878027)**: Chạy `npm run lint`, `npm run type-check`, `npm test` (gateway/storage unit tests), `npm run build`.
- **Admin FE (`Web Admin CI` #46384462151)**: Chạy `npm run lint`, `npx tsc --noEmit`, `npm test` (auth/RBAC/axios unit tests), `npm run build`.
- **Mobile (`Mobile Quality CI` #46477083276 & `e2e-integration.yml` #46477083602)**: Chạy `type-check`, `npm test` (contract tests), `expo export` cho iOS & Android, `expo-doctor`, và HTTP E2E qua Gateway.
- **AI (`AI Service CI` #46852266470)**: Chạy `py_compile`, `ruff` (blocking cho `E9,F63,F7,F82`), `unittest` (`tests/`, `evaluation/tests/`, `test_internal_auth.py`, `test_m7_recommender_quality.py`, `test_routing_contract.py`), và `ai-startup-smoke` với `mongo:7.0`. Lưu ý `test_hybrid_recommendation.py`, `test_nlu_copilot.py`, `test_sentiment.py` không nằm trong lệnh chạy CI này (**Test Defined**).

---

## 3. Thực thi Kiểm thử Cục bộ trong Phase 2.1
- **Không thực thi test cục bộ** trên 5 repository ứng dụng trong quá trình audit Phase 2.1 để đảm bảo chính sách read-only tuyệt đối. Mọi xác nhận `Test Passed` phía trên đều trích dẫn trực tiếp từ GitHub Actions Runs chính thức của từng commit `origin/main`.
