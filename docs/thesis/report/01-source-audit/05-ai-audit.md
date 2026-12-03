# 05. AI Service Audit (`05-ai-audit.md`)

- **Repository**: `thienthiencute/KLTN-123-GastroWise-AI`
- **Audited `origin/main` Commit SHA**: `3f565499dd872f4c311f2f0a99317c3070c500c7` (`3f56549`)

---

## 1. Kiến trúc, Entrypoints & Triển khai Thực tế

| Hạng mục | Bằng chứng Mã nguồn | Trạng thái |
|---|---|---|
| **FastAPI App & Lifespan** | `main.py` (`lifespan`, global `503` handlers cho `DatabaseLoadError` / `DatasetValidationError`), `api.py` (wrapper tương thích ngược) | Implemented and verified |
| **Internal Key Auth** | `app/core/auth.py` (`verify_internal_ai_key` kiểm tra `X-Internal-AI-Key` bằng `secrets.compare_digest`, fail-closed `500` nếu thiếu env) | Implemented and verified |
| **MongoDB Read-Only Loader & TF-IDF Cache** | `app/db/mongo.py` (`load_dataset_from_mongo`, `normalize_and_validate_documents`, `_fit_vectorizer`) | Implemented and verified |
| **Docker Image** | `Dockerfile` (`python:3.12-slim`, port `5000`, `HEALTHCHECK` tại `GET /`) | Implemented and verified |
| **Modal Serverless Deployment** | `modal_app.py` (commit `3f56549`: `modal.App("gastrowise-ai")`, Python 3.12, `memory=2048`, `scaledown_window=60`, `@modal.asgi_app()`) | Implemented but not verified (chưa có log deploy thực tế trên Modal) |

---

## 2. Kiểm toán Các Mô hình & Endpoints AI

| Thành phần / Endpoint | File & Symbol Minh chứng | Trạng thái | Ghi chú Kiểm chứng |
|---|---|---|---|
| **TF-IDF Semantic Search** (`POST /recommend`) | `app/core/recommender.py` (`recommend_restaurants`), `app/api/v1/recommendation.py` | **Implemented and verified** | Có unit test (`test_m7_recommender_quality.py`) & contract test (`tests/contracts/test_recommendation_contract.py`) |
| **4-Stage Hybrid Recommender** (`POST /recommend/hybrid`, `POST /cf/train`) | `app/core/recommender.py` (`recommend_hybrid`, 6-D Taste DNA), `app/core/collaborative_filter.py` (`CollaborativeFilteringEngine`, `TruncatedSVD`) | **Implemented and verified** | Có unit test (`test_hybrid_recommendation.py`) & benchmark tổng hợp (`evaluation/reports/latest_evaluation.json`) — **chưa có benchmark production** |
| **Weather Recommendation** (`POST /weather-recommend`) | `app/core/weather_service.py` (`get_realtime_weather`, `process_weather_recommendation`, Open-Meteo `timeout=3s`) | **Implemented and verified** | Có fallback `(28.0, 0)` khi Open-Meteo lỗi |
| **Food Vision YOLOv11m** (`POST /predict-food`) | `app/core/vision_service.py` (`preprocess_image_clahe`, `predict_food_image`, `CONFIDENCE_THRESHOLD = 0.45`), `best.pt`, `data.yaml` (5 lớp) | **Implemented but not verified** | Chưa có báo cáo mAP/Precision/Recall trên tập test thực tế trong repo |
| **Sentiment ViSoBERT & Rule-based** (`POST /sentiment`, `POST /analyze-sentiment`) | `app/core/sentiment_service.py` (`analyze_sentiment_visobert` dùng `5CD-AI/Vietnamese-Sentiment-visobert`, `analyze_sentiment_rule_based`) | **Implemented but not verified** | Chưa có log kết quả Accuracy/F1 của `test_sentiment.py` trong repo |
| **NLU Copilot** (`POST /copilot/message`, `POST /chat`) | `app/core/nlu_service.py` (`classify_intent`, `process_copilot_dialogue`), `app/api/v1/copilot.py` | **Implemented and verified** | Có unit test `test_nlu_copilot.py` |
| **Route Optimizer TSPTW** (`POST /routes/optimize`) | `app/core/route_optimizer.py` (`solve_with_ortools`, `solve_greedy_gastronomic`, `ROAD_DETOUR_FACTOR = 1.35`) | **Implemented and verified** | Có contract test (`test_routing_contract.py`, `test_planning_contract.py`). Lưu ý `ortools` không nằm trong `requirements.txt` (import lười, có fallback Greedy) |

---

## 3. Số liệu Đánh giá Ghi nhận Thực tế

- **Synthetic Benchmark (`evaluation/reports/latest_evaluation.json`, `latest_comparison.md`)**: Chạy trên `gastrowise_synthetic_benchmark_v1` (24 dòng / 22 quán giả lập, 10 hồ sơ người dùng, `seed=42`):
  - Baseline -> M7.1 Hybrid: `Precision@5` `0.4600 -> 0.4800`, `Recall@5` `0.6283 -> 0.6483`, `NDCG@5` `0.7265 -> 0.8232`, `NDCG@10` `0.7930 -> 0.9161`, `MAP@10` `0.6580 -> 0.7781`, `Dietary Violation Rate` `0.0000`.
- **Production Metrics**: **Not verified** (không có log/báo cáo đo trên dữ liệu thật trong repository).
