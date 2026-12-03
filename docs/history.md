# Lịch sử Cập nhật & Nâng cấp Hệ thống

## Ngày 11/08/2026 - Nâng cấp Kiến trúc Trang chủ (Homepage)

### 1. Chuyển đổi sang Server-Side Rendering (SSR) & Phân trang
- **Mục đích**: Tối ưu hóa SEO và hiệu năng tải trang (Performance), đặc biệt khi dữ liệu quán ăn lên tới số lượng lớn.
- **Chi tiết thực hiện**:
  - Tách `RestaurantList` cũ thành 2 phần: **Client Wrapper** (`SearchFilterBar`) và **Server Component** (`AllRestaurantsSSR`).
  - Sử dụng tham số URL (`?page=2&search=xyz`) làm nguồn sự thật (Source of truth) để lưu trữ trạng thái tìm kiếm và phân trang thay vì React State (`useState`).
  - Backend sử dụng `limit=20` kết hợp trả về `totalPages` ở Root JSON để đồng bộ với thanh điều hướng (Pagination Controls).
  - Tối ưu UI khi bấm trang tiếp theo: Trình duyệt không cần gọi Client API tải JSON, mà Next.js tự động cập nhật HTML mới mượt mà, không làm giật khung hình.

### 2. Thiết kế Component Khám phá Nổi bật
- **Mục đích**: Tăng tính thẩm mỹ và trải nghiệm (UX) như các siêu ứng dụng (Super Apps) giao đồ ăn.
- **Chi tiết thực hiện**:
  - Tạo `FeaturedRestaurantsSSR.tsx` để hiển thị "Top 10 món ăn nổi bật nhất".
  - Áp dụng CSS Flexbox ngang với thuộc tính `snap-x` và `snap-mandatory` của TailwindCSS để tạo băng chuyền (Carousel) vuốt chạm mượt mà trên điện thoại.
  - Vẫn đảm bảo tính năng gọi Server-Side Render 100%.

### 3. Cải tiến Tìm kiếm thời gian thực (Real-time Search)
- **Tính năng**: "Search as you type" (Tìm tới đâu, hiển thị tới đó).
- **Kỹ thuật**: 
  - Áp dụng kỹ thuật **Debounce 500ms**. Nghĩa là khi người dùng gõ chữ, hệ thống sẽ chờ 500 mili-giây sau tiếng gõ cuối cùng mới đẩy lệnh tìm kiếm xuống Backend.
  - Giảm thiểu 90% lượng Request rác đẩy vào CSDL trong lúc người dùng đang lưỡng lự gõ từ khóa.

### 4. Hoàn thiện AI Image Search
- **Tính năng**: Tìm kiếm bằng AI Nhận diện Hình ảnh.
- **Kỹ thuật**: Client gửi `FormData` chứa file ảnh vào End-point `/restaurants/search-by-image`. Kết quả trả về ngay lập tức đè lên danh sách SSR mà không cần tải lại trang. Chạy ổn định 100%.

## Ngày 11/08/2026 - Tích hợp Hệ thống AI Nhận diện Món ăn

### 1. Triển khai Microservice AI Độc lập
- **Công nghệ**: Python, FastAPI, YOLO11, Scikit-learn, Transformers.
- **Cấu trúc**: Tách toàn bộ AI logic ra một service độc lập (KLTN-123-GastroWise-AI), chạy trên cổng 8000.
- **Tích hợp Database**: Chuyển hướng kết nối MongoDB sang cơ sở dữ liệu gastrowise của hệ thống chính.

### 2. Cập nhật Gateway Backend (NestJS)
- Backend đóng vai trò API Gateway, nhận File ảnh từ trình duyệt người dùng qua đường dẫn /restaurants/search-by-image.
- Backend chuyển tiếp (forward) file ảnh tới AI Service thông qua HTTP POST /predict-food.
- Nhận kết quả tên món ăn từ AI, sau đó truy xuất 50 nhà hàng tốt nhất bán món ăn đó từ MongoDB và trả về cho Frontend.

### Khởi chạy Hệ thống AI
Để chạy AI Service phục vụ cho việc chấm điểm KLTN, mở thư mục KLTN-123-GastroWise-AI và chạy:
`ash
uvicorn api:app --host 0.0.0.0 --port 8000 --reload
`

## Ng�y 11/08/2026 - C?p nh?t Crawler �a Nang 3 Giai �o?n

### Ki?n tr�c Crawler m?i
- **Giai do?n 1**: Selenium duy?t Web (ShopeeFood) d? thu th?p danh s�ch slug c?a qu�n.
- **Giai do?n 2**: G?i request tr?c ti?p d?n Foody API d? b�c t�ch c?c initData, l?y ra: T�n qu�n, T?a d?, Th? lo?i, **Gi? m? c?a** (openingTime), v� **M?c gi�** (priceRange).
- **Giai do?n 3**: K�o b�nh lu?n th?t (Reviews) c?a ngu?i d�ng t? API ?n c?a Foody (/api/__get/Review/ResLoadMore). D? li?u n�y du?c luu tr?c ti?p v�o collection reviews d? l�m t�i nguy�n hu?n luy?n Sentiment Analysis sau n�y.
