# 13. Giới hạn Phân tích & Các Điểm Chưa Xác minh (`13-analysis-limitations.md`)

> Tài liệu tổng hợp trung thực các hạng mục chưa đủ bằng chứng, sự khác biệt giữa các thành phần hoặc tính năng chưa hoàn thiện trong mã nguồn thực tế.

---

## 1. Các Chỉ số Hiệu năng AI Chưa Có Dữ liệu Production (`NOT VERIFIED`)
- Bộ benchmark hiện có trong `KLTN-123-GastroWise-AI/evaluation/reports/` được chạy trên **dữ liệu tổng hợp (synthetic benchmark v1: 24 dòng / 22 quán giả lập, 10 hồ sơ người dùng)**.
- **Chưa có kết quả đo thực tế (log/báo cáo)** trong repository cho:
  - Độ chính xác của mô hình nhận diện ảnh **YOLOv11m (`best.pt`)** (mAP, Precision, Recall trên tập test thực tế).
  - Độ chính xác và độ trễ của **ViSoBERT** (`5CD-AI/Vietnamese-Sentiment-visobert`) trong `test_sentiment.py`.
  - Độ chính xác phân loại ý định của **NLU Copilot** và thời gian giải thực tế của **OR-Tools TSPTW** trên tập dữ liệu quán ăn thật.

## 2. Cơ sở Dữ liệu Thực tế & Dữ liệu Seed
- Việc phân tích database dựa trên **Mongoose Schemas, Migrations và Docker init scripts** trong mã nguồn; tài liệu **không** truy cập trực tiếp vào dữ liệu runtime trong MongoDB Atlas hay volume `mongo_test_data` để kiểm đếm số lượng bản ghi thực tế đang có.
- `AuditLog` (`apps/core-service/src/users/schemas/audit-log.schema.ts`) tồn tại dưới dạng file schema nhưng chưa được đăng ký trong bất kỳ module nào.
- `FavoriteCollection`, `Notification`, `ChatSession` chỉ được đăng ký để cascade delete khi xóa User/Restaurant, chưa có API CRUD.

## 3. Tính năng Chưa Đồng bộ / Còn ở Dạng UI Mock
1. **Đặt bàn (Reservations)**: Có giao diện trên Customer FE (`BookingModal`) và Mobile (`restaurant/booking/[id].tsx`), nhưng chưa có module/endpoint phía Backend.
2. **Thông báo (Notifications)**: Tắt gọi API trên Customer FE (`notification.api.ts`) và dùng danh sách tĩnh trên Mobile (`notifications.tsx`) do chưa có endpoint `/notifications`.
3. **Nhận diện ảnh trên Mobile (`ai-nutri.tsx`)**: Đang dùng 3 món mẫu cố định, chưa tích hợp camera/thư viện ảnh (`expo-camera`/`expo-image-picker`), trong khi Web Customer FE đã gọi thật `/restaurants/search-by-image`.
4. **Một số thành phần UI trên Admin FE**: Biểu đồ 7 ngày trên Dashboard (`activityChartData`), thẻ Smart Promo / AI Weather trên `/ai-insights`, nút tạo AI Helper/AI Scan trên `/restaurants` và `/menu`, cùng toàn bộ trang `/settings` hiện là dữ liệu/hành vi giả lập tại client.
5. **Tự động làm mới Token (Refresh Token)**: Backend có `POST /api/v1/auth/refresh`, nhưng cả 3 client đều chưa cài interceptor tự động refresh mà đăng xuất ngay khi gặp `401`.
6. **Quản lý Đơn hàng & Danh mục**: Không tồn tại trong hệ thống hiện tại.

## 4. Lưu ý Kỹ thuật về Môi trường & Mã nguồn
- **Legacy Monolith (`KLTN-123-GastroWise-BE/src/`)**: Vẫn nằm trong repository Backend nhưng không còn được sử dụng trong cấu hình build/deploy microservices.
- **Tắt kiểm tra TypeScript/ESLint khi build**: `next.config.mjs` (Customer FE) bật `ignoreDuringBuilds: true` và `ignoreBuildErrors: true`; `next.config.ts` (Admin FE) bật `eslint.ignoreDuringBuilds: true`.
- **OR-Tools trong `KLTN-123-GastroWise-AI`**: `ortools` không được liệt kê trong `requirements.txt` (được import lười trong `route_optimizer.py` và fallback về thuật toán Greedy nếu môi trường không cài sẵn `ortools`).
- **Quyền thiết bị trên Mobile (`app.json`)**: Chưa khai báo quyền `CAMERA`, `LOCATION`, `NOTIFICATIONS`; tọa độ GPS trên Mobile hiện đang gán cứng (`10.7769, 106.7009`).
