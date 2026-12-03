# 05. AI Service Audit (`05-ai-audit.md`)

- **Repository**: `thienthiencute/KLTN-123-GastroWise-AI`
- **Audited `origin/main` Commit SHA**: `3f565499dd872f4c311f2f0a99317c3070c500c7` (`3f56549`)
- **CI Run Reference**: `AI Service CI` trên `main` (`3f56549`) — `completed` / `success` ([Run #46852266470](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/actions/runs/46852266470))

---

## 1. Kiến trúc, Entrypoints & Triển khai

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **FastAPI App & Lifespan** | `main.py` (`lifespan`, `503` handlers), `api.py` | **Source Verified**, **Test Passed**, **Integration Verified** (CI Mongo smoke) | Job `ai-startup-smoke` trong CI run `46852266470` dựng `mongo:7.0` + `uvicorn` kiểm tra startup & contract |
| **Internal Key Auth** | `app/core/auth.py` (`verify_internal_ai_key`, `secrets.compare_digest`) | **Source Verified**, **Test Passed** | `test_internal_auth.py` & `tests/contracts/test_ai_auth_contract.py` |
| **MongoDB Read-Only Loader & TF-IDF Cache** | `app/db/mongo.py` (`load_dataset_from_mongo`, `_fit_vectorizer`) | **Source Verified**, **Test Passed** | `tests/test_mongo_data_readiness.py` |
| **Docker Image** | `Dockerfile` (`python:3.12-slim`, port `5000`) | **Source Verified** | Không build Docker image trong `AI Service CI` |
| **Modal Serverless Deployment** | `modal_app.py` (commit `3f56549`, `modal.App("gastrowise-ai")`) | **Source Verified** | **Production Verified: Không** (chưa có bằng chứng deploy thành công trên Modal) |

---

## 2. Kiểm toán Các Mô hình & Endpoints AI

| Thành phần / Endpoint | File & Symbol Minh chứng | Trạng thái | Giới hạn Bằng chứng |
|---|---|---|---|
| **TF-IDF Semantic Search** (`POST /recommend`) | `app/core/recommender.py` (`recommend_restaurants`) | **Source Verified**, **Test Passed** | `test_m7_recommender_quality.py`, `test_recommendation_contract.py` (chưa đo trên dữ liệu production) |
| **4-Stage Hybrid Recommender** (`POST /recommend/hybrid`, `POST /cf/train`) | `app/core/recommender.py` (`recommend_hybrid`), `app/core/collaborative_filter.py` (`TruncatedSVD`) | **Source Verified**, **Test Defined** / **Mock/Demo** (benchmark) | `test_hybrid_recommendation.py` không nằm trong danh sách chạy của `ai-ci.yml`; benchmark trong `evaluation/reports/` dùng dữ liệu tổng hợp |
| **Weather Recommendation** (`POST /weather-recommend`) | `app/core/weather_service.py` (Open-Meteo `timeout=3s`, fallback `28.0°C`) | **Source Verified** | Phụ thuộc Open-Meteo API ngoài khi chạy thật |
| **Food Vision YOLOv11m** (`POST /predict-food`) | `app/core/vision_service.py` (`preprocess_image_clahe`, `predict_food_image`, `CONFIDENCE_THRESHOLD = 0.45`), `best.pt`, `data.yaml` | **Source Verified**, **Test Passed** (chỉ fallback CLAHE) | **Chưa có báo cáo mAP/Precision/Recall thực tế** trong repo |
| **Sentiment ViSoBERT & Rule-based** (`POST /sentiment`, `POST /analyze-sentiment`) | `app/core/sentiment_service.py` (`5CD-AI/Vietnamese-Sentiment-visobert`, `analyze_sentiment_rule_based`) | **Source Verified**, **Test Defined** | `test_sentiment.py` là script test thủ công; chưa có log Accuracy/F1 |
| **NLU Copilot** (`POST /copilot/message`, `POST /chat`) | `app/core/nlu_service.py` (`classify_intent`, `process_copilot_dialogue`) | **Source Verified**, **Test Defined** | `test_nlu_copilot.py` không được chạy trong `ai-ci.yml` |
| **Route Optimizer TSPTW** (`POST /routes/optimize`) | `app/core/route_optimizer.py` (`solve_with_ortools`, `solve_greedy_gastronomic`) | **Source Verified**, **Test Passed** | `test_routing_contract.py`, `test_planning_contract.py`. `ortools` không nằm trong `requirements.txt` (import lười, fallback Greedy) |

---

## 3. Chỉ số Đánh giá Ghi nhận (Phân biệt Synthetic vs Production)

- **Synthetic Benchmark (`Mock/Demo`)** (`evaluation/reports/latest_evaluation.json`, `latest_comparison.md` trên `gastrowise_synthetic_benchmark_v1`, 24 dòng / 22 quán giả lập, 10 hồ sơ, `seed=42`):
  - Baseline -> M7.1 Hybrid: `Precision@5` `0.4600 -> 0.4800`, `Recall@5` `0.6283 -> 0.6483`, `NDCG@5` `0.7265 -> 0.8232`, `NDCG@10` `0.7930 -> 0.9161`, `MAP@10` `0.6580 -> 0.7781`, `Dietary Violation Rate` `0.0000`.
- **Production Metrics**: **Not Verified** (chưa có bất kỳ chỉ số đo thực tế nào trên môi trường production).
