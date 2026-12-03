# Phân tích và Thiết kế Phân hệ Khám phá & Gợi ý (Home & Explore)

*Tài liệu này trình bày lý luận thiết kế hệ thống và trải nghiệm người dùng (UX/UI) cho hai phân hệ cốt lõi của ứng dụng GastroWise, phục vụ cho việc lưu trữ và đưa vào Báo cáo Khóa luận tốt nghiệp.*

## 1. Đặt vấn đề và Mục tiêu thiết kế
Trong các hệ thống khuyến nghị ẩm thực (Food-tech), việc định tuyến hành vi người dùng đóng vai trò quyết định đến tỷ lệ chuyển đổi (Conversion Rate). Qua nghiên cứu hành vi, người dùng ứng dụng thường rơi vào hai trạng thái tâm lý chính:
1. **Trạng thái Thụ động (Passive browsing):** Người dùng có nhu cầu ăn uống nhưng chưa xác định rõ món ăn, mong muốn hệ thống tự động gợi ý.
2. **Trạng thái Chủ động (Active searching):** Người dùng đã hình dung sẵn tiêu chí cụ thể (giá cả, khoảng cách, loại món) và cần công cụ lọc chính xác.

Do đó, GastroWise được thiết kế tách biệt hai trang **Trang chủ (Home Page)** và **Trang Khám phá (Explore Page)** nhằm cá nhân hoá trải nghiệm cho từng nhóm hành vi này.

## 2. Kiến trúc Trang chủ (Home Page) - Hướng tiếp cận Cá nhân hoá
Trang chủ đóng vai trò như một trợ lý Ảo đưa ra các đề xuất nhanh chóng.

### 2.1. Cấu trúc Component
Trang chủ áp dụng kỹ thuật **Server-Side Rendering (SSR)** kết hợp với **Streaming** trong Next.js (App Router) nhằm tối ưu hoá Tốc độ tải trang đầu (FCP) và SEO.
- `PersonalizedRecommendationsSSR`: Component gọi API trực tiếp ở tầng Server để lấy danh sách "Đề xuất Dành riêng cho bạn". Cơ chế này tương lai sẽ được tích hợp với Core AI để phân tích lịch sử người dùng.
- `FeaturedRestaurantsSSR`: Component trích xuất Top quán ăn có đánh giá cao nhất (`rating >= 9.0`). 

### 2.2. Giao diện (UI)
- Sử dụng dạng Băng chuyền ngang (Horizontal Carousel) kết hợp với kỹ thuật `snap-mandatory` của CSS Grid/Flexbox, giúp người dùng vuốt trên mobile cực kỳ mượt mà.
- Hiệu ứng thị giác: Sử dụng ảnh thumbnail kích thước lớn (Food Porn) để kích thích vị giác ngay khi mở app.

## 3. Kiến trúc Trang Khám phá (Explore Page) - Hướng tiếp cận Hướng dữ liệu (Data-driven)
Trang Khám phá cung cấp công cụ lọc đa chiều (Multi-dimensional Filtering) cho phép người dùng tự do kết hợp các tiêu chí phức tạp.

### 3.1. Cơ chế Bộ sưu tập (Dynamic Collections)
Thay vì bắt người dùng tự thiết lập nhiều bộ lọc (Tags = Chay, Rating > 8.0...), hệ thống cung cấp các **Bộ sưu tập Nổi bật** (Ví dụ: *Trà sữa & Giải khát*, *Quán chay thanh tịnh*).
- **Kỹ thuật:** Component `CollectionsSlider` hoạt động như một Client Component. Khi tương tác, nó sử dụng hook `useRouter` và `useSearchParams` để tự động push các tham số query (ví dụ: `?tags=Chay`) vào URL. 
- **Lợi ích:** Đảm bảo trạng thái lọc được đồng bộ (URL-driven state), giúp người dùng dễ dàng chia sẻ (shareable link) kết quả lọc cho bạn bè.

### 3.2. Cơ chế Sắp xếp & Lưới hiển thị (Grid & Sorting)
- Danh sách kết quả được render mặc định theo thuật toán Sắp xếp Điểm đánh giá (Rating descending) từ Backend.
- Bất cứ sự thay đổi nào trên giao diện (chọn bộ sưu tập, đổi tham số tìm kiếm) đều kích hoạt lại tiến trình SSR thông qua Next.js router mà không cần reload lại toàn trang (cơ chế soft navigation), giúp trải nghiệm lọc diễn ra tức thời và không bị chớp màn hình.

## 4. Tổng kết
Việc phân tách rõ ràng trách nhiệm giữa hai trang giúp GastroWise giải quyết trọn vẹn bài toán UX phức tạp: Vừa đủ thông minh để tự động gợi ý cho người dùng lười suy nghĩ, vừa đủ mạnh mẽ để đáp ứng các bộ lọc khắt khe của người dùng khó tính.
