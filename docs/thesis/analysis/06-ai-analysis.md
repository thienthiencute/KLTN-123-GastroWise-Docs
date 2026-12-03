# 06. Phân tích AI Service (`06-ai-analysis.md`)

> Nguồn phân tích: `e:\KLTN-123-GASTROWISE\KLTN-123-GastroWise-AI`.

---

## A. Kiến trúc AI & Công nghệ

- **Framework & Ngôn ngữ**: Python 3.12 (`Dockerfile`), FastAPI + Uvicorn (`main.py`), Pydantic v2 (`app/schemas/*`), PyMongo (`app/db/mongo.py`).
- **Thư viện ML/DL & Tối ưu**:
  - `scikit-learn`: `TfidfVectorizer`, `cosine_similarity`, `TruncatedSVD`.
  - `ultralytics` + `torch` + `opencv-python-headless` + `Pillow`: Nhận diện món ăn YOLOv11m (`best.pt`).
  - `transformers`: Pipeline phân tích cảm xúc `5CD-AI/Vietnamese-Sentiment-visobert`.
  - `ortools`: Tối ưu lộ trình TSPTW (import lười trong `solve_with_ortools()`, fallback về Greedy nếu thiếu `ortools` hoặc vô nghiệm).
- **Boot & Lifecycle (`main.py:19-62`)**: `lifespan` gọi `load_dataset_from_mongo()` khi khởi động; nếu MongoDB lỗi hoặc rỗng, service vẫn khởi động ở trạng thái degraded và trả HTTP `503` kèm chẩn đoán trên `GET /` và các route liên quan.

---

## B. Xử lý Dữ liệu (`app/db/mongo.py`)

- Kết nối tới MongoDB (`MONGODB_DB_NAME`, mặc định `gastro_core` / `gastro_core_test`, collection `restaurants`) bằng tài khoản read-only (`AI_DB_USER`).
- `normalize_and_validate_documents()` (L146–260):
  - Kiểm tra `_id`/`id` và `tenQuan`/`name` không rỗng; khử trùng theo `id` và `(name.lower(), address.lower())`.
  - Chuẩn hóa điểm đánh giá về thang `[0.0, 5.0]` (`app/core/rating_normalizer.py`) tránh chuẩn hóa lặp (`_rating_normalized`).
  - Trích xuất tọa độ từ GeoJSON `location.coordinates` `[lon, lat]` hoặc `lat`/`lon`, loại bỏ `(0, 0)` và giá trị ngoài biên.
  - Chuẩn hóa giá (`clean_price`), tags (`_clean_tags`), trích xuất quận (`extract_district_from_address`).
- **Caching**: `df` (Pandas DataFrame) và `tfidf_vectorizer` được fit và lưu trong bộ nhớ module (`_fit_vectorizer`, L263–280), tự động nạp lại khi `get_dataset()` phát hiện `_last_db_error` hoặc cache rỗng.

---

## C. Các Pipeline & Logic Nghiệp vụ AI

1. **Tìm kiếm Ngữ nghĩa TF-IDF (`app/core/recommender.py:101-319`)**:
   - Dịch truy vấn EN->VI qua `EN_VI_MAPPING`, mở rộng từ đồng nghĩa (`TAG_KNOWLEDGE_BASE`), tách địa danh (`LOCATION_NAMES`) và tags món ăn/khung giờ (`CANDIDATE_TAGS`).
   - Lọc cứng theo kiêng khem (`chay`, `không cay`, `halal`), vị trí/bán kính Haversine `<= 25 km`, và tags bắt buộc (`PRIORITY_TAGS`).
   - Tính Cosine Similarity trên TF-IDF + cộng điểm heuristic (khớp tên quán `+10.0`/`+5.0`, khớp tag món `+0.35`, khớp Taste DNA cay/ngọt `+0.25`) + sắp xếp tất định theo ý định (`gần`, `rẻ`, `ngon`, `S_taste`).

2. **Gợi ý Hybrid 4 tầng (`recommend_hybrid`, `app/core/recommender.py:325-535`)**:
   - **Trọng số Cold-start vs Warm**: Nếu user có `< 2` tương tác hoặc mô hình CF chưa train (`w1_taste=0.65, w2_cf=0.0, w3_env=0.35`); ngược lại (`w1_taste=0.45, w2_cf=0.30, w3_env=0.25`).
   - **Tầng 1 (Candidate Retrieval)**: Lọc cứng kiêng khem, giá tối đa `max_price`, ưu tiên bán kính 20 km nếu đủ `>= 10` quán.
   - **Tầng 2 (6-D Taste DNA Cosine)**: Chuyển `name + tags` quán thành vector 6 chiều `[spicy, sweet, sour, salty, umami, bitter]` và tính Cosine Similarity với `taste_vector` người dùng.
   - **Tầng 3 (SVD Collaborative Filtering, `app/core/collaborative_filter.py`)**: Huấn luyện `TruncatedSVD(n_components=10)` trên ma trận tương tác có trọng số (`VIEW=1.0`, `CLICK=1.5`, `SAVE=3.0`, `REVIEW=4.0`, `ITINERARY_COMPLETE=5.0`), dự đoán `global_mean + user_bias + item_bias + dot(u, i)` qua hàm sigmoid.
   - **Tầng 4 (Thời tiết & Suy giảm khoảng cách)**: `s_composite = w1*s_taste + w2*r_cf + w3*s_env + 0.05*(rating/5) - 0.12*ln(1+dist)`.

3. **Gợi ý theo Thời tiết (`app/core/weather_service.py`)**:
   - Gọi Open-Meteo API (`timeout=3s`, fallback `28.0°C, code=0`), phân loại `rainy` / `hot` / `cool`, tra `WEATHER_FOOD_MATRIX` và chuyển top 5 tags sang `recommend_restaurants()`.

4. **Nhận diện Món ăn YOLOv11m (`app/core/vision_service.py`, `data.yaml`)**:
   - Tiền xử lý ảnh bằng **CLAHE** trên kênh `L` của không gian màu LAB (`clipLimit=2.0, tileGridSize=(8,8)`).
   - Chạy `YOLO("best.pt")` với `conf=0.25` trên 5 lớp (`Banh-Mi`, `Bot Chien`, `Bun`, `Goi-Cuon`, `Pho`), áp ngưỡng tin cậy OOD `CONFIDENCE_THRESHOLD = 0.45`, ánh xạ dinh dưỡng từ `VIETNAMESE_FOOD_NUTRITION` (`app/core/nutrition_data.py`).

5. **Phân tích Cảm xúc (`app/core/sentiment_service.py`)**:
   - `analyze_sentiment_visobert`: Dùng model `5CD-AI/Vietnamese-Sentiment-visobert` (fallback `neutral / 0.5`).
   - `analyze_sentiment_rule_based`: Đếm từ khóa tích cực (14 từ) / tiêu cực (13 từ) và trích tối đa 3 hashtag (`#monngon`, `#sachse`, `#phucvutot`, `#giacahoply`, `#khonggian_dep`).

6. **NLU Copilot (`app/core/nlu_service.py`)**:
   - Trích xuất slot (ngân sách, 11 quận TP.HCM, tên món ăn), phân loại 5 ý định (`ask_nutrition`, `plan_journey`, `find_nearby`, `general_greeting`, `search_food`), trả về `action_card` và danh sách quán gợi ý.

7. **Tối ưu Lộ trình TSPTW (`app/core/route_optimizer.py`)**:
   - Chọn ứng viên cân bằng `meal_type` (`starter` -> `main` -> `dessert`/`cafe`) trong ngân sách; giải TSPTW bằng OR-Tools (`PATH_CHEAPEST_ARC` + `GUIDED_LOCAL_SEARCH`, `time_limit=500ms`, hệ số đường vòng `ROAD_DETOUR_FACTOR = 1.35`), fallback về `solve_greedy_gastronomic()`. Tính lượng CO₂ tiết kiệm (`0.104 kg/km`).

---

## D. Danh sách API của AI Service (`app/api/v1/`)

Tất cả endpoint dưới `api_v1_router` (`app/api/v1/router.py:10`) bắt buộc header `X-Internal-AI-Key` (`verify_internal_ai_key`, `app/core/auth.py` — fail-closed `500` nếu thiếu env, `401` nếu thiếu header, `403` nếu sai key). Riêng `GET /` là Public.

| Method | Endpoint | File & Line | Input Schema | Output Schema |
|---|---|---|---|---|
| `GET` | `/` | `main.py:78–89` | — | JSON trạng thái & số nhà hàng đã nạp (`503` nếu lỗi DB) |
| `POST` | `/recommend` (và `/v1/recommendation/recommend`) | `recommendation.py:13–15` | `RecommendRequest` | `RecommendResponse` |
| `POST` | `/recommend/hybrid` (và `/v1/recommendation/recommend/hybrid`) | `recommendation.py:17–26` | `HybridRecommendRequest` | `HybridRecommendResponse` |
| `POST` | `/cf/train` (và `/v1/recommendation/cf/train`) | `recommendation.py:28–42` | `TrainCFRequest` | `TrainCFResponse` |
| `POST` | `/chat` (và `/v1/recommendation/chat`) | `recommendation.py:44–65` | `ChatRequest` | `ChatResponse` |
| `POST` | `/weather-recommend` | `weather.py:7–9` | `WeatherRecommendRequest` | `WeatherRecommendResponse` |
| `POST` | `/predict-food` | `vision.py:7–9` | `UploadFile` (`file`) | `VisionPredictResponse` |
| `POST` | `/sentiment` | `sentiment.py:7–9` | `SentimentRequest` | `SentimentResponse` |
| `POST` | `/analyze-sentiment` | `sentiment.py:11–13` | `SentimentRequest` | `AdvancedSentimentResponse` |
| `POST` | `/routes/optimize` | `routing.py:7–9` | `RouteOptimizeRequest` | `RouteOptimizeResponse` |
| `POST` | `/copilot/message` (và `/v1/copilot/message`) | `copilot.py:7–25` | `CopilotChatRequest` | `CopilotChatResponse` |

---

## E. Hiệu năng Mô hình & Kiểm thử (Chỉ số Thực tế)

1. **Chỉ số Benchmark Tổng hợp (Synthetic) đã ghi nhận** (`evaluation/reports/latest_evaluation.json` & `latest_comparison.md` trên `gastrowise_synthetic_benchmark_v1` gồm 24 dòng / 22 quán giả lập, 10 hồ sơ người dùng, `seed=42`):
   - **Baseline -> M7.1 Hybrid**:
     - `Precision@5`: `0.4600` -> `0.4800` (`+0.0200`)
     - `Recall@5`: `0.6283` -> `0.6483` (`+0.0200`)
     - `NDCG@5`: `0.7265` -> `0.8232` (`+0.0967`)
     - `Precision@10`: `0.3400` -> `0.3800` (`+0.0400`)
     - `Recall@10`: `0.8700` -> `0.9550` (`+0.0850`)
     - `NDCG@10`: `0.7930` -> `0.9161` (`+0.1231`)
     - `MAP@10`: `0.6580` -> `0.7781` (`+0.1201`)
     - `Catalog Coverage`: `0.9000`, `Intra-list Diversity`: `0.7801`, `Dietary Violation Rate`: `0.0000`.
2. **Thông tin Chưa có Số liệu Xác minh (`NOT VERIFIED`)**:
   - Chưa có log/báo cáo kết quả đo thực tế trên dữ liệu production cho YOLOv11m (`mAP`, `Precision`, `Recall`), ViSoBERT (`Accuracy`, `F1-score`), NLU Copilot hay tốc độ/độ tối ưu của OR-Tools TSPTW trên dữ liệu thật.
