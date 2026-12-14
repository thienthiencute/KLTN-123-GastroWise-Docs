# GastroWise: kịch bản demo 15 phút (tiếng Việt)

> **Dành cho:** nhóm thuyết trình (người thao tác máy và người thuyết minh).
> **Thời lượng:** 15:00, ngay sau 15 phút slide.
> **Ưu tiên:** Web khách hàng và Mobile. Trang quản trị chỉ mở khi hội đồng hỏi (mục 6).
> **Bản tiếng Anh:** [`DEMO_SCRIPT_EN.md`](DEMO_SCRIPT_EN.md).
>
> **Đọc trước:** kịch bản dựa trên kiểm tra ngày 14/12/2026 (mục 1). Những gì chưa kiểm được được đánh dấu **[KIỂM KHI TỔNG DUYỆT]**. Không được coi một bước là chạy được nếu chưa tổng duyệt thành công.
>
> Tài liệu không chứa mật khẩu, khóa hay secret. Thông tin tài khoản demo do nhóm tự giữ.

---

## 1. Trạng thái môi trường đã kiểm (14/12/2026)

Chỉ dùng GET công khai, không đăng nhập, không ghi dữ liệu.

| Thành phần | Kết quả | Ghi chú cho demo |
|---|---|---|
| Web khách hàng (Vercel Production) | Trang chủ, `/explore`, `/ai-nutri`, `/ai-planner`, `/profile/taste-dna` đều trả 200 | Lần tải đầu mất khoảng 31 giây (Core ngủ đông) → **phải làm nóng trước** |
| Core Service (Render) | `/health` 200; danh sách quán 200 | Có 134 quán công khai, trong đó 30 quán tên có "(Demo)" |
| Planning Service (Render) | `/health/ready` 200 | Lần đầu mất khoảng 33 giây → làm nóng trước |
| Gợi ý theo thời tiết (Core → AI trên Modal) | Lần 1: **503** (AI khởi động lạnh); lần 2: 200, có banner thời tiết | AI cần được làm nóng |
| Gợi ý Hybrid (khách chưa đăng nhập) | 200, `isColdStart: true` | Người dùng mới: chỉ dùng khẩu vị và ngữ cảnh |
| Dinh dưỡng (nghiệp vụ B) | 200; 5/5 món `official: false` | Giao diện sẽ báo "chưa có dữ liệu chính thức". **Đây là hành vi đúng**, không phải lỗi |
| Nhận diện ảnh, đăng nhập, Taste DNA, tạo lộ trình | **Chưa kiểm** (đều là POST/PATCH; không gửi lên production khi chưa có người dùng) | **[KIỂM KHI TỔNG DUYỆT]** |
| Mobile | Bản EAS Preview đang publish là bundle ngày 05/12, **trước** bản sửa dữ liệu giả Mobile-1 (Mobile PR #8, đã merge 14/12) | Xem mục 2.4 |

Lỗi đã biết trên dữ liệu production (không trình chiếu cận cảnh):
- Backend còn tự điền số điện thoại, giá và giờ mặc định cho quán thiếu dữ liệu (R01; BE-1 chưa làm). Không phóng to hay đọc số điện thoại của quán khi demo.
- Thẻ kết quả nhận diện ảnh hiện kcal và macro lấy từ bảng nhập tay, **chưa được kiểm chứng**. Nếu thẻ hiện số kcal, người thuyết minh nói rõ đây là số tham khảo.

---

## 2. Chuẩn bị

### 2.1 Một ngày trước (trong buổi tổng duyệt)

| # | Việc | Ai | Xong |
|---|---|---|---|
| P1 | Tạo hoặc chọn **một tài khoản khách hàng demo** trên production (đăng ký qua giao diện). Ghi thông tin đăng nhập ở nơi riêng của nhóm, **không** ghi vào repo | Nhóm | ☐ |
| P2 | Đăng nhập tài khoản đó, thiết lập Taste DNA (ví dụ: cay cao, ngọt thấp) | Nhóm | ☐ |
| P3 | Tạo trước **một lộ trình mẫu** bằng AI Planner (để dự phòng ở bước D5) | Nhóm | ☐ |
| P4 | Chọn 1 quán để demo ở bước D2: có ảnh, thực đơn và đánh giá. Ghi rõ quán đó có phải quán "(Demo)" không | Nhóm | ☐ |
| P5 | Chuẩn bị ảnh cho bước D3 (mục 2.3) | Nhóm | ☐ |
| P6 | Chạy thử Mobile theo mục 2.4, đăng nhập cùng tài khoản P1 | Nhóm | ☐ |
| P7 | Chạy thử toàn bộ D1–D7 có bấm giờ. Ghi lại bước nào lỗi | Nhóm | ☐ |
| P8 | Quay video màn hình toàn bộ D1–D7 thành công và chụp ảnh từng bước → tư liệu dự phòng (mục 5) | Nhóm | ☐ |
| P9 | (Tùy chọn) Nếu muốn demo trang quản trị: xác nhận có tài khoản admin trên production. Chưa có thì chỉ dùng ảnh chụp | Nhóm | ☐ |

### 2.2 Ba mươi phút trước khi bảo vệ (làm nóng hệ thống)

Render (gói miễn phí) và Modal ngủ khi không có truy cập; lần gọi đầu có thể mất 30 giây hoặc trả 503.

1. Mở trang chủ Web khách hàng, chờ tải xong.
2. Mở `/explore`, `/ai-planner`, `/ai-nutri`.
3. Tải lại trang chủ đến khi banner thời tiết xuất hiện (AI đã thức).
4. Thử nhận diện 1 ảnh (D3) để AI tải mô hình YOLO.
5. Mở app Mobile, kéo làm mới trang chủ.
6. Lặp lại bước 1 và 3 khoảng 5 phút trước khi bắt đầu demo.

Các tab trình duyệt để sẵn, theo thứ tự: (1) Trang chủ đã đăng nhập; (2) `/explore`; (3) `/ai-nutri`; (4) `/profile/taste-dna`; (5) `/ai-planner`; (6) lộ trình mẫu P3; (7) thư mục video và ảnh dự phòng.

### 2.3 Ảnh dùng cho nhận diện (bước D3)

Lấy trong **tập test** của repository AI (`datasets/test/images/`); mô hình không dùng tập này để huấn luyện. Độ tin cậy dưới đây lấy từ `tests/contracts/fixtures/predict_food_golden.json`:

| Ưu tiên | Món | File | Độ tin cậy đo được |
|---|---|---|---|
| 1 | Gỏi cuốn | `0908_png.rf.65b1da8874bc38221f579d1ab9ebdb80.jpg` | 0,88 |
| 2 | Bột chiên | `0414_jpg.rf.100d455127e8c261bea3b952db6e161c.jpg` | 0,89 |
| 3 | Bánh mì | `0754_png.rf.b4883de71cd20148deea934a3f58b643.jpg` | 0,87 |
| Từ chối | Món ngoài danh mục (ví dụ pizza) | **Ảnh do nhóm tự chụp** (không lấy ảnh trên mạng) | phải ra thông báo từ chối |

Phở và Bún có độ tin cậy thấp hơn (0,63–0,69), không nên dùng làm ảnh chính. Khi demo, nói rõ "ảnh lấy từ tập test, mô hình chưa thấy khi huấn luyện".

### 2.4 Mobile

Hai cách, chọn trong buổi tổng duyệt:

| Cách | Mô tả | Ưu | Nhược |
|---|---|---|---|
| **A (khuyến nghị)** | Chạy app từ Mobile `main` hiện tại (`fac4aa0`) bằng Expo trên máy nhóm, `.env` trỏ tới Core và Planning trên Render, mở trên điện thoại bằng Expo Go hoặc development build | Có bản sửa Mobile-1 (không còn SĐT, ảnh, điểm giả) | Cần laptop và điện thoại cùng mạng; phải thử trước |
| B | Dùng bản EAS Preview đang publish | Không cần laptop | Bundle ngày 05/12: **còn** SĐT `0912345678`, ảnh Unsplash, điểm 4.8 giả (đã sửa trên `main` nhưng chưa publish, Q14). Nếu dùng, tránh mở chi tiết quán |

Publish bản EAS mới là quyết định của nhóm (Q14), nằm ngoài tài liệu này.

Chiếu Mobile lên màn hình: phản chiếu màn hình điện thoại (AirPlay/QuickTime với iPhone, scrcpy với Android) **[KIỂM KHI TỔNG DUYỆT]**.

---

## 3. Phân bổ thời gian

| Bước | Thời lượng | Mốc kết thúc | Nội dung |
|---|---|---|---|
| D1 | 1:00 | 1:00 | Giới thiệu, đăng nhập, trang chủ |
| D2 | 3:00 | 4:00 | Khám phá, tìm kiếm, chi tiết quán, đánh giá |
| D3 | 3:00 | 7:00 | Nhận diện món từ ảnh và gợi ý quán |
| D4 | 2:00 | 9:00 | Taste DNA và cá nhân hóa |
| D5 | 3:00 | 12:00 | AI Planner: lập hành trình |
| D6 | 2:00 | 14:00 | Mobile: cùng tài khoản, cùng dữ liệu |
| D7 | 1:00 | 15:00 | Tổng kết demo |

Quy tắc thời gian: nếu một bước vượt quá 30 giây so với kế hoạch, chuyển ngay sang tư liệu dự phòng của bước đó.

---

## 4. Kịch bản từng bước

### D1. Giới thiệu và điểm bắt đầu (1:00)

- **Mục đích nghiệp vụ:** cho hội đồng thấy hệ thống đang chạy thật trên môi trường triển khai, và người dùng đã đăng nhập.
- **Bắt đầu:** tab (1), trang chủ Web khách hàng, **chưa đăng nhập**.
- **Thao tác:**
  1. Chỉ địa chỉ trang: đây là bản triển khai trên Vercel, dữ liệu từ Core trên Render.
  2. Bấm Đăng nhập, nhập tài khoản demo P1 (gõ sẵn email; mật khẩu không đọc to, không để lộ trên màn hình).
  3. Quay lại trang chủ, chỉ banner thời tiết và khối gợi ý. **Không** chỉ vào khung "4.9 / 5 (AI Rating)" và "178+ Quán" ở đầu trang: đó là chữ gán cứng trong giao diện, không phải dữ liệu (F01).
- **Kết quả mong đợi:** đăng nhập thành công; trang chủ có banner thời tiết hiện tại và danh sách quán gợi ý.
- **Ý nghĩa với người dùng:** vừa mở ứng dụng đã có gợi ý theo thời tiết và khẩu vị.
- **Dữ liệu cần có:** tài khoản P1.
- **Dự phòng:** banner thời tiết không hiện (AI 503) → nói "dịch vụ AI đang khởi động, hệ thống vẫn chạy và tự chuyển sang danh sách quán gần nhất", rồi tiếp tục. Đăng nhập lỗi → dùng ảnh chụp D1 và chuyển sang D2 ở chế độ khách (D2 không cần đăng nhập).

**Lời thuyết minh gợi ý:** "Đây là GastroWise đang chạy trên môi trường triển khai thử nghiệm. Sau khi đăng nhập, trang chủ hiển thị thời tiết hiện tại và gợi ý quán phù hợp."

### D2. Khám phá, tìm kiếm và xem chi tiết nhà hàng (3:00)

- **Mục đích nghiệp vụ:** luồng cơ bản: từ nhu cầu đến một quán cụ thể với đủ thông tin để quyết định.
- **Bắt đầu:** tab (2), `/explore`.
- **Thao tác:**
  1. Gõ từ khóa (ví dụ "phở" hoặc "bún"), nhấn tìm (0:30).
  2. Bật lọc "Đang mở cửa", chọn điểm tối thiểu, đổi cách sắp xếp (0:30).
  3. Mở quán đã chọn ở P4 (0:15).
  4. Ở trang chi tiết: thông tin, ảnh, thực đơn, bản đồ (0:45).
  5. Cuộn tới đánh giá: số sao, nội dung; nói về quy tắc 1 đánh giá/tài khoản/quán và phân tích cảm xúc (0:30).
  6. Bấm Yêu thích, mở trang Yêu thích để thấy quán vừa lưu (0:30).
- **Kết quả mong đợi:** danh sách thay đổi theo từ khóa và bộ lọc; trang chi tiết có thông tin; trường nào thiếu thì ghi "Chưa có…"; quán xuất hiện trong Yêu thích.
- **Ý nghĩa với người dùng:** đi từ "muốn ăn gì" đến "ăn ở đâu" trên một màn hình, với thông tin trung thực.
- **Dữ liệu cần có:** quán P4. Nếu quán có chữ "(Demo)", nói rõ: "Đây là quán dữ liệu demo, được gắn nhãn để phân biệt với quán thật."
- **Không làm:** không viết đánh giá mới lên production; không phóng to số điện thoại quán (lỗi R01, mục 1).
- **Dự phòng:** API chậm hơn 10 giây → mở tab tư liệu, chiếu ảnh chụp D2, thuyết minh như bình thường và nói rõ "đây là ảnh chụp lúc tổng duyệt".

### D3. AI nhận diện món ăn từ ảnh và gợi ý quán (3:00)

- **Mục đích nghiệp vụ:** từ một bức ảnh món ăn, tìm ra tên món và nơi ăn được món đó.
- **Bắt đầu:** tab (3), `/ai-nutri`.
- **Thao tác:**
  1. Giới thiệu: mô hình nhận diện 5 món, ảnh lấy từ tập test (0:20).
  2. Tải ảnh Gỏi cuốn (mục 2.3); chờ kết quả (0:40).
  3. Chỉ tên món, độ tin cậy và danh sách quán gợi ý; mở 1 quán nếu còn thời gian (0:40).
  4. Cuộn xuống phần dinh dưỡng: chỉ dòng "chưa có dữ liệu chính thức". Bật xem số tham khảo FNDDS và chỉ ghi chú nguồn đi kèm (0:40).
  5. Tải ảnh ngoài danh mục do nhóm chụp; chỉ thông báo từ chối (0:40).
- **Kết quả mong đợi:**
  - Ảnh Gỏi cuốn: tên món đúng, độ tin cậy gần 0,88, có danh sách quán (**[KIỂM KHI TỔNG DUYỆT]**: danh sách quán phụ thuộc dữ liệu thực đơn; có thể chỉ có quán demo hoặc rỗng).
  - Phần dinh dưỡng: không có số chính thức; số tham khảo chỉ hiện khi bật, kèm ghi chú.
  - Ảnh ngoài danh mục: thông báo ảnh chưa đủ rõ hoặc món nằm ngoài danh mục, không đưa ra tên món.
- **Ý nghĩa với người dùng:** chụp ảnh là tìm được nơi ăn; hệ thống không đoán bừa và không bịa số dinh dưỡng.
- **Cần nói rõ:** "Mô hình đúng 66% trên tập test 100 ảnh. Số kcal trên thẻ nhận diện là số tham khảo, chưa kiểm chứng; phần dinh dưỡng chính thức chỉ hiện khi đủ dữ liệu."
- **Dự phòng:**
  - Lỗi 503 hoặc quá 30 giây (AI ngủ) → thử lại 1 lần; vẫn lỗi thì chiếu video D3 đã quay và nói rõ "đây là video ghi lúc tổng duyệt ngày …".
  - Không có quán gợi ý → giải thích: danh sách quán dựa trên thực đơn đã nhập; dữ liệu thực đơn của quán thật còn ít (hạn chế đã nêu ở slide 16).

### D4. Taste DNA và cá nhân hóa (2:00)

- **Mục đích nghiệp vụ:** người dùng tự mô tả khẩu vị, và hệ thống dùng hồ sơ đó để gợi ý.
- **Bắt đầu:** tab (4), `/profile/taste-dna`.
- **Thao tác:**
  1. Chỉ 6 chiều khẩu vị và giá trị hiện tại (đã thiết lập ở P2) (0:30).
  2. Tăng "cay", giảm "ngọt", bấm Lưu (0:30).
  3. Về trang chủ, chỉ khối gợi ý cá nhân hóa (0:40).
  4. Nói về cách hồ sơ tự cập nhật sau mỗi đánh giá (0:20).
- **Kết quả mong đợi:** lưu thành công, có thông báo; tải lại trang vẫn giữ giá trị mới; trang chủ hiển thị gợi ý.
- **Ý nghĩa với người dùng:** gợi ý theo khẩu vị của chính mình, không phải danh sách chung.
- **Cần nói rõ:** **không hứa** danh sách gợi ý sẽ đổi ngay. Tài khoản ít lịch sử là trường hợp "người dùng mới": hệ thống dựa vào khẩu vị và ngữ cảnh, kết quả phụ thuộc dữ liệu quán hiện có. **[KIỂM KHI TỔNG DUYỆT]** xem danh sách có đổi rõ không, để chọn câu thuyết minh phù hợp.
- **Dự phòng:** lưu lỗi → chiếu ảnh chụp trước/sau của D4; giải thích luồng.

### D5. AI Planner: lập hành trình ẩm thực (3:00)

- **Mục đích nghiệp vụ:** biến một mong muốn bằng lời thành lịch trình nhiều quán trong ngân sách và khung giờ.
- **Bắt đầu:** tab (5), `/ai-planner`.
- **Thao tác:**
  1. Nhập mô tả, ví dụ "Tối nay đi ăn món Việt, thích đồ cay"; ngân sách (ví dụ 300.000đ); giờ bắt đầu và kết thúc; phương tiện xe máy (0:45).
  2. Bấm tạo lộ trình; trong lúc chờ, thuyết minh các bước xử lý (Planning lấy ứng viên và Taste DNA, AI tối ưu tuyến có khung giờ) (0:45).
  3. Ở trang chi tiết lộ trình: các điểm dừng, giờ đến, chi phí ước tính, bản đồ (0:50).
  4. Bấm Xác nhận lộ trình (0:20).
  5. Chuyển sang Mobile (D6) (0:20).
- **Kết quả mong đợi:** chuyển tới `/itinerary/<id>` với danh sách điểm dừng, tổng chi phí nằm trong ngân sách **[KIỂM KHI TỔNG DUYỆT]**, xác nhận thành công.
- **Ý nghĩa với người dùng:** không phải tự sắp xếp thời gian, chi phí và đường đi.
- **Nếu hội đồng hỏi thuật toán:** "Thiết kế dùng OR-Tools giải TSPTW và có thuật toán tham lam dự phòng. Bản đang triển khai chưa cài OR-Tools, nên nhiều khả năng đang chạy thuật toán tham lam; nhóm đã ghi nhận để kiểm tra." Không khẳng định bản demo dùng OR-Tools.
- **Dự phòng:**
  - Tạo lộ trình lỗi hoặc quá 30 giây → mở tab (6), lộ trình mẫu P3, nói "đây là lộ trình nhóm tạo lúc tổng duyệt bằng cùng chức năng".
  - Trang chi tiết lỗi → chiếu video D5.

### D6. Mobile: cùng tài khoản, cùng dữ liệu (2:00)

- **Mục đích nghiệp vụ:** cho thấy trải nghiệm liên tục: dữ liệu tạo trên Web có ngay trên điện thoại.
- **Bắt đầu:** app Mobile đã đăng nhập tài khoản P1, đang chiếu lên màn hình.
- **Thao tác:**
  1. Trang chủ Mobile: gợi ý quán (0:20).
  2. Hồ sơ → Taste DNA: radar có giá trị vừa sửa ở D4 (0:30).
  3. Tab Lộ trình: mở lộ trình vừa tạo ở D5 (0:30).
  4. Đổi thứ tự hoặc xóa 1 điểm dừng, bấm tính lại; chỉ giờ đến thay đổi (0:30).
  5. (Nếu còn thời gian) mở trợ lý AI và hỏi một câu ngắn (0:10).
- **Kết quả mong đợi:** radar khớp D4; lộ trình D5 có trong danh sách; tính lại thành công **[KIỂM KHI TỔNG DUYỆT]**.
- **Ý nghĩa với người dùng:** lên kế hoạch trên máy tính, mang theo và chỉnh trên điện thoại.
- **Không làm:** không mở màn AI-Nutri trên Mobile như tính năng thật (đang mô phỏng 3 món mẫu); không mở Đặt bàn và Thông báo (chỉ có giao diện). Nếu dùng cách B ở mục 2.4: không mở chi tiết quán.
- **Dự phòng:** app không kết nối → chiếu video Mobile đã quay ở P8, nói rõ là video ghi trước.

### D7. Tổng kết demo (1:00)

- **Thao tác:** quay về slide 17 hoặc một slide tóm tắt.
- **Lời thuyết minh gợi ý:** "Nhóm vừa trình bày bốn luồng chính: khám phá quán, nhận diện món từ ảnh, cá nhân hóa bằng Taste DNA và lập hành trình bằng AI, trên cả Web và Mobile với cùng một tài khoản. Những phần chưa hoàn thiện, gồm nhận diện ảnh trên Mobile, đặt bàn, thông báo và dinh dưỡng chính thức, nhóm đã nêu ở phần hạn chế. Nhóm xin cảm ơn và sẵn sàng trả lời câu hỏi."

---

## 5. Tư liệu dự phòng

| Mã | Nội dung | Định dạng | Nhãn bắt buộc trên tư liệu |
|---|---|---|---|
| F-D1 | Trang chủ đã đăng nhập, có banner thời tiết | PNG | "Ảnh chụp lúc tổng duyệt, ngày …" |
| F-D2 | Explore → chi tiết quán → Yêu thích | PNG (3–4 ảnh) | như trên |
| F-D3 | Nhận diện Gỏi cuốn + phần dinh dưỡng + ảnh bị từ chối | Video 60–90 giây | "Video ghi lúc tổng duyệt, ngày …" |
| F-D4 | Taste DNA trước và sau khi lưu | PNG | như F-D1 |
| F-D5 | Tạo lộ trình đến trang chi tiết | Video 60–90 giây | như F-D3 |
| F-D6 | Mobile: radar, lộ trình, tính lại | Video 60 giây | như F-D3 |

Nguyên tắc: tư liệu dự phòng luôn được giới thiệu là tư liệu ghi trước, không trình bày như kết quả chạy trực tiếp.

---

## 6. Trang quản trị (chỉ khi hội đồng hỏi, ngoài 15 phút)

- **Điều kiện:** có tài khoản admin trên production (P9). Chưa xác nhận được → chỉ chiếu ảnh chụp (A16).
- **Luồng ngắn (≤ 1 phút):** đăng nhập Admin → Duyệt quán (hàng chờ) → Kiểm duyệt đánh giá → Chất lượng dữ liệu; nói rõ chủ quán chỉ thấy quán của mình.
- **Không bấm** duyệt, xóa hay sửa trên production. Không mở các nút "AI" giả lập trong trang Nhà hàng và Thực đơn (`handleGenerateAiInfo`, `handleSimulateScan` vẫn là mô phỏng).

---

## 7. Câu hỏi dự kiến và ý trả lời

| Câu hỏi | Ý trả lời (dựa trên bằng chứng) |
|---|---|
| Độ chính xác nhận diện ảnh? | 66% đúng, 23% từ chối, 11% sai trên 100 ảnh test, xử lý giống bản triển khai. Bỏ CLAHE thì 70%. Mới có 5 món |
| Số liệu gợi ý NDCG lấy từ đâu? | Benchmark tổng hợp (22 quán giả lập, 10 hồ sơ, seed 42). Chưa đo trên người dùng thật |
| Lộ trình có thật sự dùng OR-Tools? | Thiết kế có OR-Tools và Greedy dự phòng; bản triển khai chưa cài OR-Tools nên nhiều khả năng chạy Greedy; đã ghi nhận |
| Dữ liệu quán lấy từ đâu, có quán giả không? | 134 quán công khai, 30 quán demo có nhãn "(Demo)". Nguồn của các quán còn lại: **nhóm cần xác nhận trước buổi bảo vệ** (I07). Kế hoạch ẩn quán demo khỏi API công khai đã được duyệt (Q106) nhưng chưa làm |
| Tại sao không hiện dinh dưỡng? | Chỉ hiện số chính thức khi công thức được cân thực tế và nguồn dữ liệu có giấy phép rõ; chưa món nào đạt. Nhóm chọn không bịa số |
| Bảo mật thế nào? | JWT; phân quyền ở backend (kiểm quyền và kiểm chủ sở hữu); khóa nội bộ giữa các service; AI không mở ra Internet |
| Hệ thống đã sẵn sàng production chưa? | Chưa. Còn thiếu sao lưu tự động (workflow sao lưu đang lỗi), còn dữ liệu demo và trường mặc định. Hiện là môi trường thử nghiệm |
