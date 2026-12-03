# Tài liệu Phân tích Luồng Dữ liệu: Trang Chi tiết Nhà hàng & Crawler Thực đơn (Menu)

Tài liệu này mô tả chi tiết luồng dữ liệu (Data Flow) từ quá trình thu thập dữ liệu (Crawling) cho đến khi hiển thị giao diện trang Chi tiết nhà hàng. Tài liệu này phục vụ cho báo cáo khóa luận/đồ án.

## 1. Tổng quan Kiến trúc (Architecture Overview)

Trang chi tiết nhà hàng (`/restaurant/[id]`) là một trang SSR (Server-Side Rendering) trên Next.js 14, sử dụng cấu trúc chia Component:
- **Trái:** `RestaurantMenu` (Thực đơn), `RestaurantReviews` (Đánh giá).
- **Phải:** `RestaurantInfo` (Bản đồ Leaflet, Thời gian mở cửa, Địa chỉ, Số điện thoại).

Mọi dữ liệu (Thông tin quán, Thực đơn, Đánh giá) đều là **Dữ liệu thật 100% (Real Data)**, được thu thập trực tiếp từ Foody thông qua hệ thống Python Crawler và lưu trữ vào MongoDB.

## 2. Luồng thu thập dữ liệu (Crawling Flow)

Crawler được viết bằng Python (`crawl_shopeefood.py`), chạy qua 4 giai đoạn chính để lấy toàn bộ dữ liệu thật:

### Giai đoạn 1: Thu thập URL (Selenium)
- Mở trình duyệt ẩn danh (Headless Chrome) để truy cập các danh mục Foody/ShopeeFood.
- Trích xuất hàng loạt `slug` (ví dụ: `toan-tam-trai-cay...`) để chuẩn bị cào dữ liệu chi tiết.

### Giai đoạn 2: Lấy Thông tin chung (Restaurant Info)
- Gửi HTTP Request tới trang chi tiết quán ăn trên Foody (`https://www.foody.vn/ho-chi-minh/{slug}`).
- Bóc tách chuỗi JSON cấu trúc từ thẻ `window.__INITIAL_STATE__` hoặc `initData`.
- Trích xuất: Tên quán, Địa chỉ, Tọa độ GPS (`lat`, `lng`), Giờ mở/đóng cửa, Hình ảnh (Avatar).

### Giai đoạn 3: Lấy Đánh giá Khách hàng (Reviews)
- Dùng `restaurantId` vừa thu được, Crawler gọi ngầm API: `__get/Review/ResLoadMore?ResId={id}`.
- Lấy về danh sách các lượt bình luận thật bao gồm: Tên user, Avatar user, Điểm số, Nội dung comment, và Thời gian tạo.

### Giai đoạn 4: Lấy Thực Đơn (Menu Items)
- Cùng phiên làm việc (Session) của HTTP Request, Crawler tiếp tục gọi API: `__get/Delivery/GetDeliveryMenu?ResId={id}`.
- Duyệt qua từng danh mục (Category) và bóc tách từng Món ăn (Dish).
- Dữ liệu thu được: Tên món ăn, Mô tả, Giá tiền (đã định dạng float), Hình ảnh món ăn, và Phân loại.

### Giai đoạn 5: Lưu trữ vào MongoDB (Data Persistence)
- Sử dụng phương thức `insert_many` của Mongoose để tối ưu tốc độ ghi.
- **Quan trọng:** Mongo sẽ tự tạo `_id` (ObjectId) cho `restaurants`. Kịch bản Crawler dùng cơ chế Dictionary Mapping để lấy các `_id` này, sau đó gán chúng làm Khóa ngoại (Foreign Key) `restaurantId` cho từng dòng `reviews` và `menu_items` trước khi lưu vào Database.

## 3. Luồng API Backend (NestJS)

Khi người dùng nhấn vào nhà hàng, Frontend gọi 3 API chính để render:

1. **`GET /restaurants/:id`**: Lấy thông tin chung của quán ăn (Tọa độ, Giờ mở cửa, Số điện thoại).
2. **`GET /restaurants/:id/menu`**: Trích xuất dữ liệu từ collection `menu_items` bằng `restaurantId`.
3. **`GET /reviews/restaurant/:id`**: Trích xuất dữ liệu từ collection `reviews`.

## 4. Luồng Frontend (Next.js)

Trang `page.tsx` sử dụng React Server Components để Fetch Data và truyền qua Props cho các UI Components:

1. Dữ liệu thô từ Backend được định dạng lại:
   - **Menu:** Đổi `price` thành số nguyên và gán link ảnh fallback (nếu thiếu ảnh).
   - **Reviews:** Format lại Date (`vi-VN`) và lấy điểm số rating chuẩn hóa.
   - **Info:** Trích xuất mảng `tags` và định dạng `rating`.
2. Trái - `RestaurantMenu`: Render các Component con cho từng thẻ món ăn. Nếu có `item.image`, tự động thêm thẻ `<img />` góc phải. Dùng hàm `formatCurrency()` của thư viện Utility.
3. Phải - `RestaurantInfo`: Render bản đồ tương tác (Leaflet) bằng thẻ `<RestaurantMap />` với cơ chế Dynamic Import (`ssr: false`) để tránh lỗi Node.js khi gọi Window object.

## 5. Kết quả (Outcome)

Toàn bộ quá trình từ Backend đến Frontend đều hoàn toàn tự động hóa. Khi sinh viên chạy script `python crawl_shopeefood.py`, mọi dữ liệu thật lập tức chảy vào DB, và giao diện Detail hiển thị đầy đủ Thực đơn + Bản đồ mà không cần một dòng Fake Data nào.
