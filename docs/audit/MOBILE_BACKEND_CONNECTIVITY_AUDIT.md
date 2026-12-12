# Audit kết nối Mobile ↔ Backend (Render)

- Ngày audit: 2026-12-06. Probe chạy lúc 04:35–04:38 UTC.
- Phạm vi: Mobile Preview (EAS Update), Core và Planning trên Render.
- Cách làm: chỉ đọc. Không sửa code, không đổi cấu hình Render hay Atlas, không đăng nhập, không ghi dữ liệu, không dùng secret.

| Thành phần | Giá trị |
|---|---|
| Expo project | `d70c9ec7-d530-4621-9714-c610f600dcdc` (owner `minhman910`, slug `gastrowise-mobile`) |
| Update group | `620628fb-a59c-458c-b542-bd123655d8f0`, branch `preview`, publish lúc 2026-12-05 18:38:44 UTC, SDK 58.0.0, runtimeVersion `1.0.0` |
| Core | `https://gastrowise-core.onrender.com` |
| Planning | `https://gastrowise-planning.onrender.com` |
| Code đối chiếu | Mobile `main` `16144fe`, BE `main` `b116ca4` |

## 1. Kết luận

| # | Câu hỏi | Kết quả | Mức bằng chứng |
|---|---|---|---|
| 1 | Base URL và prefix của Core, Planning có đúng không | **Đúng.** Cả hai service dùng prefix `api/v1`. `/health` và `/health/ready` nằm ngoài prefix. Mobile chuẩn hoá base URL về `<origin>/api/v1` và suy ra health URL đúng | Code và probe thật |
| 2 | Itinerary có đi tới Planning, các API khác có đi tới Core không | **Đúng.** Interceptor đổi `baseURL` sang Planning cho `/itineraries` và `/itineraries/*`. Planning chỉ có route itinerary (`/restaurants` trên Planning trả 404). `/itineraries` trên Core trả 404 | Code, source trong bundle đã publish, probe |
| 3 | Health, route, CORS, timeout, auth của Render có tương thích Mobile không | **Health, route, CORS, auth: tương thích. Timeout: KHÔNG tương thích khi service đang ngủ** (xem mục 3.1) | Probe thật |
| 4 | Bản EAS Preview có được publish với đúng `EXPO_PUBLIC_API_URL` và `EXPO_PUBLIC_PLANNING_API_URL` không | **Đúng.** Bundle iOS và Android đã publish có cả `https://gastrowise-core.onrender.com/api/v1` và `https://gastrowise-planning.onrender.com/api/v1` | Hash bundle local khớp hash trong manifest đã publish |
| 5 | Nguyên nhân nếu Mobile không kết nối được | **Nguyên nhân chính đã đo được:** Render cold start 28–33 giây, dài hơn timeout của Mobile (15 giây với API thường). **Nguyên nhân phụ:** tính năng phụ thuộc AI lỗi ở phía Core → AI (weather 503, recommended dùng danh sách dự phòng) | Probe thật và code |

**Không có kết luận PASS cho luồng cần đăng nhập** (login, profile, itinerary, chat, nhận diện ảnh): phiên này không có tài khoản test và không ghi vào database production (mục 5).

## 2. Bằng chứng

### 2.1 Mobile: cấu hình URL và định tuyến

- `src/constants/index.ts`:
  - `API_BASE_URL` lấy từ `EXPO_PUBLIC_API_URL`.
  - `PLANNING_API_BASE_URL` lấy từ `EXPO_PUBLIC_PLANNING_API_URL`, nếu trống thì dùng `API_BASE_URL`.
  - Hàm `normalizeHttpBaseUrl` gỡ dấu `/` thừa, gộp `/api/v1` bị lặp, và tự thêm `/api/v1` nếu thiếu.
- `src/lib/api/client.ts`:
  - Interceptor request gán `config.baseURL = PLANNING_API_BASE_URL` khi path là `/itineraries` hoặc bắt đầu bằng `/itineraries/`.
  - Gắn header `Authorization: Bearer <token>` lấy từ SecureStore.
  - Timeout: 15 giây cho API thường; 20 giây cho `weather-recommend` và `recommended`; 30 giây cho `chat`, `itineraries/generate` và `recalculate`.
- `src/lib/api/diagnostics.ts` suy ra health URL là `<origin>/health` (đúng với BE). Hàm này chỉ dùng trong test, app không gọi khi khởi động.
- Repo Mobile **không có `eas.json`**. Các biến `EXPO_PUBLIC_*` được nhúng từ file `.env` local của máy chạy `eas update`.

### 2.2 EAS Update: bundle đã publish

1. Gọi `GET https://u.expo.dev/<project>/group/<group>` với `expo-platform: ios|android` và `expo-protocol-version: 1`, nhận 200 `multipart/mixed`. Manifest:
   - iOS: id `01a24780-5efb-7920-…`, hash launchAsset `JLxj4s2BtPTs79SSDTMFHhhEyfOdGHISSOO3PRp148E`.
   - Android: id `01a24780-5efb-7ad8-…`, hash `-LMNyTWtW3ZD4rcP6bqyE89BCGxCDCTmMSq2voVS6pU`.
2. Tải trực tiếp asset từ `assets.eascdn.net` trả trang "Unauthorized asset request". Không thử thêm cách khác.
3. Thư mục `KLTN-123-GastroWise-Mobile/dist/` (output của `eas update`, tạo lúc 2026-12-05 18:38 UTC) có bundle với SHA-256 **khớp hoàn toàn** hash trong manifest đã publish, ở cả iOS và Android. Vì vậy `dist/` chính là bản đang chạy trên Preview.
4. Chuỗi nhúng trong bundle Hermes (cả iOS và Android):
   - `https://gastrowise-core.onrender.com/api/v1`
   - `https://gastrowise-planning.onrender.com/api/v1`
   - `http://127.0.0.1:8080/api/v1` và `http://10.0.2.2:8080/api/v1`: đây là các hằng mặc định trong `constants/index.ts`. Chúng chỉ được dùng khi env trống, nên không ảnh hưởng ở đây.
5. Source map: 31 file nguồn của app trong bundle giống hệt Mobile `main` `16144fe`. Mục khác duy nhất là một entry ảo của expo-router. `client.ts` có logic định tuyến Planning.
6. `.env` của clone Mobile (chỉ đọc biến `EXPO_PUBLIC_*`, sửa lần cuối 2026-12-04) có 2 giá trị Render trên, và không có giá trị nào được hardcode trong `src/` hay `app.json`.

### 2.3 Probe Render (thời gian là `time_total` của curl từ máy local)

| Request | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|
| Core `GET /health` (lần đầu) | 200 `{"status":"UP"}` | **32,8 s** | `uptime` 16,4 s, tức service vừa khởi động (cold start) |
| Core `GET /health/ready` | 200 `READY`, Mongo `connected`, ping 2 ms | 0,20 s | |
| Planning `GET /health` (lần đầu) | 200 `UP` | **28,0 s** | `uptime` 13,4 s, cold start |
| Planning `GET /health/ready` | 200 `READY`, Mongo `connected` | 0,23 s | |
| `GET /api/v1/health`, `GET /` (cả hai host) | 404 | ~0,2 s | Đúng thiết kế: health nằm ngoài prefix |
| Core `GET /api/v1/restaurants?limit=8` | 200, có dữ liệu | 0,57 s | |
| Core `GET /api/v1/restaurants/nearby?lat=10.7769&lon=106.7009&radiusKm=3` | 200, có dữ liệu | 0,18 s | Đúng tham số Mobile gửi |
| Core `GET /api/v1/restaurants/recommended?lat=…&lon=…&limit=8` | 200, `degraded:true`, `fallbackSource:"nearby"`, `isColdStart:true` | 7,7 s; sau đó 1,2–3,1 s | AI hybrid không dùng được, Core trả danh sách dự phòng thật |
| Core `GET /api/v1/restaurants/weather-recommend` (không tọa độ, giống Mobile) | **503** "Dịch vụ gợi ý theo thời tiết tạm thời không khả dụng" | 8,3 s | Bằng timeout AI 8 s của Core |
| Core `GET /api/v1/restaurants/weather-recommend?lat=…&lon=…` (4 lần) | **503** | 2,1 s; 1,2 s; 0,7 s; 0,7 s | Lỗi trả về nhanh: AI trả lỗi hoặc từ chối, không phải timeout |
| Core `GET /api/v1/auth/profile`, `/taste-dna/me`, `/favorites` (không token) | 401 | ~0,2 s | Guard JWT hoạt động |
| Core `GET /api/v1/itineraries` | 404 | 0,23 s | Itinerary không ở Core, đúng thiết kế |
| Planning `GET /api/v1/itineraries`, `/itineraries/:id` (không token) | 401 | ~0,2 s | Route tồn tại, guard JWT hoạt động |
| Planning `GET /api/v1/itineraries` với token sai | 401 | 0,17 s | |
| Planning `GET /api/v1/restaurants` | 404 | 0,22 s | Planning không phục vụ API của Core |
| Header Core | `x-render-origin-server: Render`, `x-correlation-id`, `access-control-allow-credentials: true` | | |
| Preflight `OPTIONS` với `Origin: http://localhost:8081` | 404 | | Chỉ ảnh hưởng Expo Web (mục 3.4) |

Thông báo 503 và cờ `degraded`/`fallbackSource` khớp với code của BE PR #51. Điều này cho thấy Core trên Render đang chạy code sau `b116ca4`.

## 3. Phân tích nguyên nhân

### 3.1 Nguyên nhân chính: cold start dài hơn timeout của Mobile (đã đo)

- Cả hai service Render ngủ khi không có traffic. Request đầu tiên mất **32,8 giây (Core)** và **28,0 giây (Planning)**.
- Timeout của Mobile ngắn hơn nhiều:

  | Loại request | Timeout | So với cold start |
  |---|---|---|
  | API thường (login, profile, danh sách quán) | 15 s | Ngắn hơn |
  | weather / recommended | 20 s | Ngắn hơn |
  | chat / generate | 30 s | Sát giới hạn |

- Hệ quả: lần mở app đầu tiên sau khi service ngủ, request bị axios cắt (`ECONNABORTED`), và app hiện "Không thể kết nối tới máy chủ GastroWise". Thử lại sau khoảng 30 giây thì thành công. Hành vi "lúc được lúc không" này khớp với mô tả "Mobile không kết nối được".
- **Planning ngủ độc lập với Core.** Người dùng có thể dùng được các API của Core rồi vẫn lỗi khi mở màn itinerary, vì `GET /itineraries` chỉ có timeout 15 giây trong khi Planning cần khoảng 28 giây để thức dậy.
- Mobile không có bước warm-up, không retry khi timeout, và không gọi diagnostics khi khởi động.

### 3.2 Nguyên nhân phụ: tính năng AI lỗi ở phía Core → AI (đã đo, chưa rõ gốc)

- `weather-recommend` luôn trả 503. Mobile bắt lỗi rồi ẩn card thời tiết.
- `recommended` luôn ở chế độ `degraded`, nên Mobile không hiện "Hợp gu".
- Lỗi xuất hiện sau 0,7–2 giây, không phải do timeout. Theo cách BE #51 ánh xạ lỗi, các tình huống sau đều cho ra 503:
  - AI trả 5xx: ví dụ bản Modal được build trước khi AI #7 ghim dependency (lỗi F1, mọi request 500);
  - AI trả 401/403: `INTERNAL_AI_KEY` ở Core và AI không khớp;
  - không kết nối được: `AI_SERVICE_URL` sai hoặc Modal không chạy.
- **Chưa xác định được trường hợp nào** vì cần log của Core trên Render, hoặc phải probe Modal, và cả hai đều nằm ngoài quyền của audit này. Phần này **không làm Mobile mất kết nối**: các API khác vẫn 200. Hệ quả là các tính năng AI không hiển thị.

### 3.3 Rủi ro tiềm ẩn: Planning bỏ qua biến `PORT`

`apps/planning-service/src/main.ts` dùng `PLANNING_SERVICE_PORT || 3003`, khác với Core (`CORE_SERVICE_PORT || PORT || 3001`). Render hiện vẫn định tuyến đúng (probe 200), nhiều khả năng nhờ cơ chế tự dò cổng hoặc vì `PLANNING_SERVICE_PORT` đã được đặt. Nếu cấu hình Render thay đổi, Planning có thể không nhận được traffic.

### 3.4 Không ảnh hưởng app native

- **CORS:** app native không gửi `Origin`, và BE cho phép request không có `Origin`. Preflight từ `http://localhost:8081` trả 404 vì production chỉ cho phép các origin được khai báo rõ. Điều này chỉ ảnh hưởng khi chạy Mobile dưới dạng Expo Web.
- **Prefix và đường dẫn:** đúng.

### 3.5 Rủi ro chưa kiểm chứng: client mở link Preview

- Link `exp://u.expo.dev/...` thường được mở bằng Expo Go. Bản update có runtimeVersion `1.0.0` (theo policy `appVersion`).
- Server trả manifest `1.0.0` kể cả khi client gửi `expo-runtime-version: exposdk:58.0.0`.
- Tài liệu Expo không nói rõ Expo Go có chấp nhận runtime này hay không. Tài liệu khuyên preview update bằng development build, với URL dạng `gastrowise://expo-development-client/?url=https://u.expo.dev/<project>/group/<group>`.
- Nếu người test báo lỗi ngay khi tải app, chưa tới bước gọi API, cần kiểm tra điểm này trước.

## 4. Đề xuất phạm vi sửa (chờ xác nhận, chưa triển khai)

| Repo | Đề xuất | Lý do |
|---|---|---|
| **Mobile** | Khi app khởi động: gọi song song `GET <core>/health` và `GET <planning>/health` với timeout dài (khoảng 60 s), hiện trạng thái "Máy chủ đang khởi động…" thay cho lỗi kết nối. Thêm retry 1 lần cho request GET bị timeout. Gọi warm-up Planning trước khi vào màn itinerary | Xử lý 3.1 mà không cần tăng timeout của mọi request |
| **Mobile** | Thêm `eas.json` với profile `preview`, khai báo `EXPO_PUBLIC_API_URL` và `EXPO_PUBLIC_PLANNING_API_URL` (hoặc dùng EAS Environment Variables). Cập nhật README về cách publish Preview | Hiện bundle phụ thuộc vào `.env` của máy publish. Publish từ máy khác mà thiếu `.env` thì bundle sẽ trỏ vào `127.0.0.1`/`10.0.2.2` |
| **BE** | Planning đọc `PLANNING_SERVICE_PORT \|\| PORT \|\| 3003`, kèm test | Xử lý 3.3. Đây là thay đổi nhỏ, không đổi hành vi local hay Docker |
| **Render (người dùng tự làm)** | Đặt Health Check Path là `/health/ready` cho cả hai service. Cân nhắc gói không ngủ, hoặc cron ping `/health` khoảng 10 phút một lần trong thời gian demo | Xử lý 3.1 từ phía hạ tầng |
| **AI / tích hợp (cần quyền)** | Đọc log Core trên Render tại thời điểm gọi `weather-recommend`, hoặc cho phép probe Modal bằng request chỉ đọc, để biết lỗi là 5xx, 401/403 hay mất kết nối. Nếu là F1: redeploy Modal từ AI `main` `9932854` | Xử lý 3.2 |

Kiểm thử sau khi sửa:
- Mobile: chạy unit test hiện có (`mobile-contracts.test.mjs`), thêm test cho warm-up và retry.
- Mobile: chạy lại bộ probe ở mục 2.3 sau khi để cả hai service ngủ ít nhất 15 phút, đo thời gian lần mở app đầu tiên trên thiết bị thật.
- BE: chạy `jest` cho Planning.
- Kiểm thử trên thiết bị thật cần anh/chị tự đăng nhập bằng tài khoản test (mục 5).

## 5. Chưa kiểm chứng

- Luồng cần JWT:
  - login, profile;
  - itinerary (generate, get, patch, recalculate): Planning → Core qua `CORE_SERVICE_URL` và Planning → AI;
  - `JWT_SECRET` của Core và Planning có khớp nhau không.
  
  Muốn kiểm chứng cần một tài khoản test do người dùng tự đăng nhập. Audit không yêu cầu secret và không tạo tài khoản trên database production.
- `POST /restaurants/chat` và `POST /restaurants/search-by-image` trên Render: không gọi, để tránh ghi dữ liệu và tránh gọi AI production.
- Nguyên nhân gốc của 503 phía AI (mục 3.2).
- Hành vi thực tế trên thiết bị: Expo Go hay development build, iOS hay Android (mục 3.5).
- Thời gian ngủ chính xác của Render: chỉ đo được cold start ở lần gọi đầu trong phiên.
