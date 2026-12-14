# GastroWise: outline slide bảo vệ khóa luận (tiếng Việt)

> **Trạng thái:** nguồn nội dung của `GastroWise_Thesis_Presentation_VI.pptx` (dựng trên template `BaoCao_KLTN_Nhom07.pdf`, xem `PRESENTATION_REVIEW.md` mục 1). Lời thoại trong file PPTX được lấy tự động từ file này (`build/build.js`). Sửa nội dung thì sửa cả hai nơi.
>
> - Bản tiếng Anh tương ứng: [`SLIDE_OUTLINE_EN.md`](SLIDE_OUTLINE_EN.md). Hai bản có cùng số slide, thứ tự và thời lượng.
> - Nguồn và mức bằng chứng của từng ý: [`SLIDE_CONTENT_MAP.md`](SLIDE_CONTENT_MAP.md).
> - Ảnh và thông tin còn thiếu: [`MISSING_ASSETS_AND_INFORMATION.md`](MISSING_ASSETS_AND_INFORMATION.md).
> - Số liệu được kiểm trên GitHub và bằng GET công khai ngày 14/12/2026. Trước buổi bảo vệ cần kiểm lại (xem `HANDOFF_PRESENTATION.md` mục 6).

## Tổng quan thời lượng (15:00)

| Phần | Slide | Thời lượng |
|---|---|---|
| 1. Giới thiệu | 1–3 | 2:00 |
| 2. Phân tích và thiết kế hệ thống | 4–5 | 2:00 |
| 3. Công nghệ và triển khai | 6–7 | 2:00 |
| 4. Nghiệp vụ chính | 8–12 | 5:00 |
| 5. Kiểm thử và đánh giá | 13–14 | 2:00 |
| 6. Kết luận và hướng phát triển | 15–17 | 2:00 |
| **Tổng** | **17 slide** | **15:00** |

Quy ước trong outline:
- **Thông điệp:** câu duy nhất người nghe cần nhớ; đặt làm tiêu đề phụ hoặc dòng nhấn mạnh.
- **Trên slide:** chữ thật sự xuất hiện trên slide. Giữ ngắn.
- **Hình:** hình cần có. Mã `A01`, `A02`… là mã trong `MISSING_ASSETS_AND_INFORMATION.md`.
- **Lời thoại:** để vào speaker notes. Viết theo tốc độ khoảng 130 từ/phút.
- Placeholder `[...]` là thông tin người dùng phải điền. Không tự điền.

---

## Phần 1: Giới thiệu (2:00)

### Slide 1. Trang bìa (0:20)

**Trên slide:**
- XÂY DỰNG HỆ THỐNG THÔNG TIN TRẢI NGHIỆM ẨM THỰC THÔNG MINH (GASTROWISE)
- Khóa luận tốt nghiệp, ngành Kỹ thuật Phần mềm, Khoa Công nghệ Thông tin, Trường Đại học Công nghiệp TP.HCM
- Sinh viên thực hiện: [HỌ TÊN SV 1 – MSSV], [HỌ TÊN SV 2 – MSSV]
- Giảng viên hướng dẫn: [HỌC VỊ, HỌ TÊN GVHD]
- TP. Hồ Chí Minh, [NGÀY BẢO VỆ]

**Hình:** layout trang bìa của template; logo GastroWise (A01).

**Lời thoại:** Kính chào quý thầy cô trong hội đồng. Nhóm em xin trình bày khóa luận "Xây dựng hệ thống thông tin trải nghiệm ẩm thực thông minh", tên sản phẩm là GastroWise. Phần trình bày gồm 15 phút slide, sau đó là 15 phút demo trực tiếp trên Web và Mobile.

### Slide 2. Bối cảnh và vấn đề (0:50)

**Thông điệp:** Người ăn uống ở đô thị có rất nhiều thông tin, nhưng thiếu công cụ giúp chọn đúng với bản thân.

**Trên slide** (4 ô, mỗi ô một biểu tượng và một dòng):
1. Thông tin quán ăn nằm rải rác trên nhiều nền tảng đánh giá và mạng xã hội.
2. Gợi ý chung chung, chưa theo khẩu vị, thời tiết hay vị trí của từng người.
3. Thấy món ngon trong ảnh nhưng không biết tên món và nên ăn ở đâu.
4. Muốn đi nhiều quán trong một buổi thì phải tự tính ngân sách, giờ mở cửa và quãng đường.

**Hình:** 4 biểu tượng vấn đề (A02). Không dùng số liệu thị trường nếu chưa có nguồn trích dẫn.

**Lời thoại:** Khi muốn đi ăn, người dùng thường mở nhiều ứng dụng, đọc nhiều đánh giá nhưng vẫn khó chọn. Thứ nhất, thông tin bị phân tán. Thứ hai, gợi ý hiện nay giống nhau cho mọi người, chưa xét đến khẩu vị, thời tiết hay vị trí. Thứ ba, nhiều khi ta thấy một món trong ảnh nhưng không biết tên món, không biết quán nào bán. Thứ tư, nếu muốn đi một vòng ẩm thực nhiều quán trong một buổi thì phải tự sắp xếp thời gian, chi phí và đường đi. GastroWise được xây dựng để giải quyết bốn vấn đề này.

### Slide 3. Mục tiêu, phạm vi và đối tượng sử dụng (0:50)

**Thông điệp:** Một hệ thống đa nền tảng giúp khám phá quán, gợi ý cá nhân hóa bằng AI và lập hành trình ẩm thực.

**Trên slide** (3 cột):
- **Mục tiêu:** khám phá và tìm kiếm quán; nhận diện món từ ảnh; hồ sơ khẩu vị Taste DNA; lập hành trình ẩm thực nhiều điểm dừng; quản trị và kiểm duyệt nội dung.
- **Phạm vi:** Web khách hàng, Web quản trị, ứng dụng Mobile, Backend microservices, dịch vụ AI. Dữ liệu thử nghiệm: quán ăn tại TP.HCM.
- **Đối tượng:** thực khách và khách du lịch; chủ quán; quản trị viên.
- Dòng nhỏ cuối slide: *Ngoài phạm vi: đặt bàn, thanh toán, đơn hàng, thông báo đẩy.*

**Hình:** 3 cột có biểu tượng (A02).

**Lời thoại:** Mục tiêu của đề tài là xây dựng một hệ thống hoàn chỉnh trên ba nền tảng: Web cho khách hàng, Web cho quản trị và chủ quán, và ứng dụng di động. Phía sau là backend theo kiến trúc microservices và một dịch vụ AI riêng. Dữ liệu thử nghiệm là các quán ăn tại TP.HCM. Hệ thống phục vụ ba nhóm: thực khách, chủ quán và quản trị viên. Nhóm cũng xác định rõ những gì nằm ngoài phạm vi: đặt bàn, thanh toán, đơn hàng và thông báo đẩy chưa được triển khai ở backend.

---

## Phần 2: Phân tích và thiết kế hệ thống (2:00)

### Slide 4. Tổng quan giải pháp và nhu cầu người dùng (1:00)

**Thông điệp:** Ba ứng dụng cho ba nhóm người dùng, dùng chung một backend và một dịch vụ AI.

**Trên slide** (sơ đồ: GastroWise ở giữa, 3 nhóm người dùng xung quanh):
- **Thực khách** (Web, Mobile): tìm quán, xem đánh giá; nhận diện món từ ảnh; thiết lập Taste DNA; lập hành trình bằng AI.
- **Chủ quán** (Web quản trị): quản lý quán và thực đơn của mình; theo dõi đánh giá về quán.
- **Quản trị viên** (Web quản trị): duyệt quán; kiểm duyệt đánh giá; quản lý người dùng và phân quyền; theo dõi chất lượng dữ liệu.

**Hình:** sơ đồ 3 tác nhân vẽ lại cho slide (A03). Sơ đồ Use Case đầy đủ (`04-figures-tables/uml/gastrowise-use-case.png`) để ở slide dự phòng, vì quá chi tiết cho 1 phút.

**Lời thoại:** GastroWise gồm ba ứng dụng cho ba nhóm người dùng. Thực khách dùng Web hoặc Mobile để tìm quán, chụp ảnh món ăn để nhận diện, thiết lập khẩu vị và nhờ AI lập hành trình. Chủ quán dùng trang quản trị để quản lý quán và thực đơn của mình, và chỉ thấy dữ liệu của quán mình. Quản trị viên duyệt quán mới, kiểm duyệt đánh giá, quản lý tài khoản và phân quyền chi tiết theo từng nhóm chức năng. Cả ba ứng dụng dùng chung một backend và một dịch vụ AI, nên dữ liệu thống nhất giữa các nền tảng.

### Slide 5. Kiến trúc tổng thể (1:00)

**Thông điệp:** Microservices phía sau một cổng API; dịch vụ AI tách riêng và chỉ nhận lời gọi nội bộ.

**Trên slide:** sơ đồ 4 tầng, mỗi tầng 1 dòng:
- **Client:** Web khách hàng · Web quản trị · Mobile
- **Cổng API:** Nginx (định tuyến, giới hạn tần suất, CORS)
- **Dịch vụ:** Core Service · Planning Service · AI Service
- **Dữ liệu:** MongoDB `gastro_core` · `gastro_planning`; dịch vụ ngoài: Open-Meteo, Google OAuth, SMTP

**Hình:** sơ đồ kiến trúc **vẽ lại, đơn giản hóa** (A04), có bản tiếng Việt và tiếng Anh. Hình cũ `04-figures-tables/architecture/gastrowise-system-architecture.png` chỉ có tiếng Việt, ghi cổng và tên header nên chữ quá nhỏ khi chiếu; dùng làm nguồn để vẽ lại.

**Lời thoại:** Hệ thống theo kiến trúc microservices. Mọi client gọi API qua một cổng chung là Nginx, nơi định tuyến, giới hạn tần suất truy cập và kiểm soát CORS. Phía sau có ba dịch vụ: Core quản lý dữ liệu lõi, Planning lo lộ trình, và AI viết bằng Python. Dịch vụ AI không mở ra ngoài, chỉ nhận lời gọi nội bộ có khóa xác thực. Mỗi dịch vụ sở hữu cơ sở dữ liệu riêng, và dịch vụ AI chỉ có quyền đọc dữ liệu của Core. Thiết kế này giúp tách trách nhiệm, và một dịch vụ lỗi không làm sập cả hệ thống.

> **Lưu ý cho người trình bày** (không đưa lên slide): Nginx Gateway là thiết kế chạy trong Docker Compose. Ở bản triển khai thử nghiệm trên Render, Mobile được cấu hình hai địa chỉ riêng cho Core và Planning, nên client nhiều khả năng gọi thẳng hai service, không qua Nginx. Nếu hội đồng hỏi, nói đúng như vậy. Mục V06 trong `MISSING_ASSETS_AND_INFORMATION.md`.

---

## Phần 3: Công nghệ và triển khai (2:00)

### Slide 6. Công nghệ chính (1:00)

**Thông điệp:** Chọn công nghệ theo từng tầng: TypeScript cho ứng dụng và backend, Python cho AI.

**Trên slide** (lưới logo, 5 nhóm):
- **Web:** Next.js 14 (khách hàng), Next.js 15 (quản trị), TypeScript, Tailwind CSS
- **Mobile:** Expo SDK 58, React Native 0.88, Expo Router
- **Backend:** NestJS 11 (monorepo), Mongoose, JWT, Nginx
- **AI:** FastAPI, scikit-learn (TF-IDF, TruncatedSVD), YOLO11m (Ultralytics), ViSoBERT (Transformers), OR-Tools
- **Dữ liệu và vận hành:** MongoDB 7 / Atlas, Docker Compose, GitHub Actions, Vercel, Render, Modal, Expo EAS

**Hình:** lưới logo theo kiểu slide "Software Stack" của mẫu (A05).

**Lời thoại:** Về công nghệ, phần Web dùng Next.js: bản 14 cho khách hàng và bản 15 cho quản trị. Ứng dụng di động viết bằng React Native trên Expo, nên dùng chung ngôn ngữ TypeScript với Web và backend. Backend là một monorepo NestJS với MongoDB. Phần AI viết bằng Python với FastAPI: scikit-learn cho tìm kiếm và gợi ý, YOLO cho nhận diện ảnh, mô hình ViSoBERT cho phân tích cảm xúc đánh giá tiếng Việt, và OR-Tools cho bài toán tối ưu tuyến. Toàn bộ mã nguồn được kiểm tra tự động bằng GitHub Actions và được triển khai thử nghiệm trên Vercel, Render, Modal và MongoDB Atlas.

### Slide 7. Vai trò các thành phần và cách giao tiếp (1:00)

**Thông điệp:** Mỗi dịch vụ sở hữu dữ liệu riêng; lời gọi nội bộ có khóa xác thực và có phương án dự phòng khi AI lỗi.

**Trên slide** (3 khối và mũi tên):
- **Core Service:** tài khoản, phân quyền, nhà hàng, món, đánh giá, yêu thích, Taste DNA
- **Planning Service:** tạo và chỉnh lộ trình; lấy quán ứng viên từ Core qua API nội bộ
- **AI Service:** gợi ý, thời tiết, nhận diện ảnh, phân tích cảm xúc, tối ưu tuyến
- Dải dưới: *Client → REST + JWT · Nội bộ → khóa dịch vụ riêng · AI lỗi hoặc quá 3,5 giây → thuật toán dự phòng*

**Hình:** sơ đồ giao tiếp 3 khối (A06).

**Lời thoại:** Core Service quản lý toàn bộ dữ liệu lõi và là nơi duy nhất ghi dữ liệu quán, món và đánh giá. Planning Service xử lý lộ trình; khi cần dữ liệu quán và khẩu vị, nó gọi API nội bộ của Core chứ không đọc thẳng cơ sở dữ liệu của Core. AI Service nhận lời gọi từ Core và Planning. Client xác thực bằng JWT; giữa các dịch vụ dùng khóa nội bộ riêng. Nhóm thiết kế sẵn phương án dự phòng: nếu AI không phản hồi trong 3,5 giây, Planning dùng thuật toán tham lam để vẫn trả được lộ trình; nếu phân tích cảm xúc lỗi, hệ thống dùng phân tích theo từ khóa.

---

## Phần 4: Nghiệp vụ chính (5:00)

### Slide 8. Khám phá, tìm kiếm và xem chi tiết nhà hàng (1:00)

**Thông điệp:** Người dùng tìm được quán phù hợp nhanh, và thông tin hiển thị là thông tin thật.

**Trên slide:**
- Luồng: Trang chủ → Khám phá (từ khóa, loại món, điểm, đang mở cửa, sắp xếp) → Chi tiết quán (thông tin, thực đơn, bản đồ, đánh giá) → Yêu thích / viết đánh giá
- Đánh giá 1–5 sao, mỗi tài khoản một đánh giá cho mỗi quán; AI phân tích cảm xúc nội dung
- Thiếu dữ liệu thì hiển thị "Chưa có…", không tự điền số
- Dòng nhỏ: *Dữ liệu triển khai thử nghiệm ngày 14/12/2026: 134 quán công khai, trong đó 30 quán là dữ liệu demo có nhãn "(Demo)".*

**Hình:** ảnh chụp thật trang Khám phá (A07) và trang Chi tiết quán (A08) trên Web.

**Lời thoại:** Đây là luồng cơ bản nhất. Từ trang chủ, người dùng vào Khám phá để tìm theo từ khóa, lọc theo loại món, điểm đánh giá hoặc quán đang mở cửa, và sắp xếp kết quả. Trên Mobile có thêm danh sách quán ở gần. Trang chi tiết hiển thị thông tin, thực đơn, vị trí trên bản đồ và đánh giá. Mỗi tài khoản chỉ được viết một đánh giá cho một quán, và nội dung đánh giá được AI phân tích cảm xúc. Một nguyên tắc nhóm áp dụng là không hiển thị dữ liệu giả: khi quán chưa có giá hay ảnh, giao diện ghi "Chưa có" thay vì tự điền. Trên môi trường thử nghiệm hiện có 134 quán công khai, trong đó 30 quán là dữ liệu demo được gắn nhãn rõ ràng.

### Slide 9. AI nhận diện món ăn từ ảnh và gợi ý quán (1:10)

**Thông điệp:** Từ một bức ảnh, hệ thống nhận diện món và gợi ý quán phục vụ món đó; ảnh không đủ rõ thì từ chối chứ không đoán.

**Trên slide:**
- Quy trình: Ảnh → kiểm tra định dạng và dung lượng → YOLO11m → ngưỡng tin cậy 0,45 → tên món và danh sách quán phục vụ
- Danh mục hiện tại: 5 món (Phở, Bún, Bánh mì, Gỏi cuốn, Bột chiên)
- Đo trên tập test 100 ảnh, cùng cách xử lý như bản triển khai: **đúng 66% · sai 11% · từ chối 23%**, khoảng 0,1 giây/ảnh (CPU)
- Dinh dưỡng chính thức chỉ hiển thị khi món đủ dữ liệu; hiện **0/5 món đủ điều kiện**, nên giao diện ghi rõ "chưa có dữ liệu chính thức"

**Hình:** ảnh chụp thật trang `/ai-nutri` với một kết quả nhận diện (A09) và dải quy trình 4 bước (A10).

**Lời thoại:** Tính năng thứ hai là nhận diện món ăn từ ảnh. Người dùng tải ảnh lên; backend kiểm tra file rồi chuyển cho dịch vụ AI. Mô hình YOLO11m nhận diện món; nếu độ tin cậy dưới 0,45, hệ thống từ chối và nhắc người dùng chụp lại, thay vì đoán sai. Khi nhận diện được, hệ thống trả tên món và các quán đang phục vụ món đó. Mô hình hiện nhận diện 5 món Việt phổ biến. Trên tập test 100 ảnh, xử lý giống hệt bản triển khai, mô hình đúng 66%, sai 11% và từ chối 23%. Về dinh dưỡng, nhóm chỉ hiển thị số liệu chính thức khi món có công thức và nguồn dữ liệu được kiểm chứng; hiện chưa món nào đạt, nên giao diện nói rõ là chưa có dữ liệu.

### Slide 10. Taste DNA và cá nhân hóa (0:50)

**Thông điệp:** Hồ sơ khẩu vị 6 chiều giúp gợi ý đúng người, và tự điều chỉnh theo đánh giá của chính người dùng.

**Trên slide:**
- 6 chiều khẩu vị: cay · ngọt · chua · mặn · đậm vị (umami) · đắng
- Thiết lập bằng bài trắc nghiệm hoặc chỉnh tay (Web: trang Thiết lập khẩu vị; Mobile: biểu đồ radar)
- Gợi ý Hybrid kết hợp 4 yếu tố: khẩu vị · hành vi người dùng tương tự (SVD) · thời tiết hiện tại · khoảng cách
- Người dùng mới (chưa có lịch sử): hệ thống dựa vào khẩu vị và ngữ cảnh

**Hình:** ảnh chụp trang Taste DNA trên Web (A11) và radar trên Mobile (A12).

**Lời thoại:** Taste DNA là hồ sơ khẩu vị gồm sáu chiều: cay, ngọt, chua, mặn, đậm vị và đắng. Người dùng thiết lập qua một bài trắc nghiệm ngắn hoặc chỉnh trực tiếp. Bộ gợi ý Hybrid kết hợp bốn yếu tố: độ hợp khẩu vị, hành vi của những người dùng tương tự, thời tiết hiện tại và khoảng cách. Với người dùng mới chưa có lịch sử, hệ thống chưa dùng yếu tố hành vi mà dựa vào khẩu vị và ngữ cảnh. Sau mỗi đánh giá, hồ sơ khẩu vị được cập nhật dần, nên gợi ý ngày càng sát với người dùng.

### Slide 11. AI Planner: lập hành trình ẩm thực (1:10)

**Thông điệp:** Từ một yêu cầu bằng lời, hệ thống lập hành trình nhiều quán trong đúng ngân sách và khung giờ.

**Trên slide:**
- Đầu vào: mô tả mong muốn · ngân sách · giờ bắt đầu và kết thúc · vị trí · phương tiện (xe máy, ô tô, đi bộ)
- Xử lý: lấy quán ứng viên và Taste DNA → chấm điểm phù hợp → tối ưu tuyến có ràng buộc khung giờ (TSPTW) → lưu lộ trình
- Kết quả: lịch trình từng điểm dừng, thời gian, chi phí ước tính, bản đồ
- Chỉnh sửa: Mobile thêm, xóa, đổi thứ tự điểm dừng và tính lại; Web tạo, xem và xác nhận
- Dòng nhỏ: *AI lỗi hoặc quá 3,5 giây → thuật toán tham lam (Greedy) vẫn trả lộ trình.*

**Hình:** sơ đồ luồng 5 bước vẽ lại từ `04-figures-tables/uml/gastrowise-itinerary-flow.png`, bỏ tên endpoint (A13); ảnh chụp trang chi tiết lộ trình (A14).

**Lời thoại:** Tính năng thứ tư là AI Planner. Người dùng mô tả mong muốn, ví dụ "đi ăn tối món Việt, ngân sách 300 nghìn", chọn khung giờ, vị trí và phương tiện. Planning Service lấy danh sách quán ứng viên và hồ sơ khẩu vị từ Core, chấm điểm mức phù hợp, rồi gửi cho AI giải bài toán tối ưu tuyến có ràng buộc khung giờ, gọi là TSPTW. Kết quả là lịch trình từng điểm dừng, có giờ đến, chi phí ước tính và bản đồ. Trên Mobile, người dùng có thể thêm, xóa hoặc đổi thứ tự điểm dừng và tính lại lịch trình. Nếu AI lỗi hoặc chậm quá 3,5 giây, hệ thống dùng thuật toán tham lam để người dùng vẫn nhận được lộ trình.

> **Lưu ý cho người trình bày** (không đưa lên slide): `ortools` chưa có trong `requirements.txt` của AI, và bản Modal được build từ file này. Vì vậy bản đang triển khai **nhiều khả năng** giải bằng Greedy trong AI, không phải OR-Tools. Nếu hội đồng hỏi, trả lời đúng như vậy. Đây là mục V05 trong `MISSING_ASSETS_AND_INFORMATION.md`.

### Slide 12. Ứng dụng Mobile và vai trò quản trị (0:50)

**Thông điệp:** Mobile mang các luồng chính lên điện thoại; trang quản trị giữ cho dữ liệu và nội dung được kiểm soát.

**Trên slide** (2 cột):
- **Mobile (Expo / React Native):** trang chủ gợi ý · khám phá · chi tiết và đánh giá · Taste DNA radar · AI Planner và chỉnh lộ trình · trợ lý AI · yêu thích · xác thực 2 lớp
- **Quản trị (Next.js 15):** phân quyền chi tiết (super admin, admin theo nhóm quyền, chủ quán) · duyệt quán · kiểm duyệt đánh giá · chất lượng dữ liệu · chủ quán chỉ quản lý quán của mình
- Dòng nhỏ: *Trên Mobile, nhận diện ảnh đang ở dạng mô phỏng; đặt bàn và thông báo mới có giao diện.*

**Hình:** 2–3 ảnh chụp màn hình điện thoại (A15) và 1 ảnh trang quản trị (A16).

**Lời thoại:** Ứng dụng di động có các luồng chính giống Web: gợi ý, khám phá, xem quán, viết đánh giá, Taste DNA dạng radar và AI Planner, trong đó Mobile chỉnh lộ trình đầy đủ hơn Web. Ứng dụng còn có trợ lý AI và xác thực hai lớp. Nhóm cũng nói rõ: trên Mobile, nhận diện ảnh hiện còn là màn hình mô phỏng, đặt bàn và thông báo mới có giao diện. Ở phía quản trị, hệ thống phân quyền chi tiết theo từng nhóm chức năng; quản trị viên duyệt quán và kiểm duyệt đánh giá, còn chủ quán chỉ thấy và sửa được quán của mình.

---

## Phần 5: Kiểm thử và đánh giá (2:00)

### Slide 13. Chiến lược và kết quả kiểm thử (1:10)

**Thông điệp:** Mọi thay đổi đều qua CI tự động; 1.683 test tự động đang đạt trên nhánh `main` của 5 repository.

**Trên slide** (bảng hoặc biểu đồ cột):

| Thành phần | Kiểm thử tự động trên CI | Kết quả |
|---|---|---|
| Backend (NestJS) | unit, contract (71 bộ test) | 912/912 |
| Web khách hàng | unit, contract + lint, type-check, build | 241/241 |
| Web quản trị | unit (xác thực, phân quyền) + build | 213/213 |
| Mobile | contract + build iOS/Android + E2E 11 bước qua Gateway | 86/86, E2E đạt |
| AI (FastAPI) | unittest + khởi động thử với MongoDB | 231/231 |

- Dòng nhỏ: *Thêm: E2E trình duyệt (Edge) 45/45 cho Web khách hàng và Web quản trị, chạy cục bộ trên MongoDB tạm, không chạm production.*

**Hình:** biểu đồ cột số test theo repository (A17), vẽ từ đúng bảng trên.

**Lời thoại:** Nhóm áp dụng quy trình mỗi thay đổi là một pull request, và chỉ merge khi CI đạt. CI của mỗi repository chạy kiểm tra kiểu, lint, build và bộ test tự động. Hiện trên nhánh main của năm repository có tổng cộng 1.683 test tự động, tất cả đều đạt. Mobile có thêm bài kiểm thử end-to-end 11 bước, đi từ đăng ký, đăng nhập, xem quán đến tạo và xác nhận lộ trình qua Gateway thật. Ngoài CI, nhóm chạy kiểm thử trình duyệt tự động trên Edge cho Web khách hàng và Web quản trị, đạt 45/45, trên cơ sở dữ liệu tạm để không ảnh hưởng dữ liệu thật.

### Slide 14. Đánh giá mô hình AI và giới hạn đo lường (0:50)

**Thông điệp:** Tách bạch số đo trên dữ liệu thật và số đo trên dữ liệu tổng hợp.

**Trên slide** (2 khối):
- **Nhận diện ảnh (dữ liệu ảnh thật, tập test 100 ảnh):** đúng 66%, từ chối 23%; tiền xử lý CLAHE làm giảm độ chính xác (70% → 66%), đã ghi nhận, chưa thay đổi.
- **Gợi ý Hybrid (bộ benchmark tổng hợp: 22 quán giả lập, 10 hồ sơ):** NDCG@10 0,793 → 0,916; MAP@10 0,658 → 0,778; tỷ lệ vi phạm chế độ ăn 0.
- **Chưa đo:** độ chính xác phân tích cảm xúc, trợ lý NLU, thời gian giải tối ưu tuyến trên dữ liệu thật, phản hồi của người dùng thật.

**Hình:** biểu đồ có sẵn `04-figures-tables/charts/gastrowise-synthetic-benchmark.png`, **phải có nhãn "Dữ liệu tổng hợp"** (A18).

**Lời thoại:** Nhóm tách rõ hai loại số liệu. Với nhận diện ảnh, số đo trên ảnh thật là đúng 66% trên 100 ảnh test; nhóm cũng phát hiện bước tăng tương phản CLAHE làm giảm độ chính xác và đã ghi nhận để xử lý sau. Với bộ gợi ý Hybrid, nhóm chỉ có benchmark trên dữ liệu tổng hợp gồm 22 quán giả lập và 10 hồ sơ người dùng; trên đó, mô hình Hybrid cải thiện NDCG@10 từ 0,79 lên 0,92 so với baseline. Đây chưa phải kết quả trên người dùng thật. Các phần như phân tích cảm xúc và trợ lý hội thoại chưa có số đo, và nhóm xếp chúng vào hướng phát triển.

---

## Phần 6: Kết luận và hướng phát triển (2:00)

### Slide 15. Kết quả đạt được và đóng góp (0:50)

**Thông điệp:** Một hệ thống hoàn chỉnh, chạy được từ đầu đến cuối, được xây dựng với nguyên tắc không trình bày dữ liệu giả.

**Trên slide:**
- **Kết quả:** 5 repository (Web, Admin, Mobile, Backend 2 service, AI); đã triển khai thử nghiệm trên Vercel, Render, Modal và MongoDB Atlas; CI đạt trên cả 5 repository.
- **Đóng góp:**
  1. Kết hợp nhận diện ảnh, Taste DNA và ngữ cảnh thời tiết trong một luồng gợi ý.
  2. Lập hành trình ẩm thực có ràng buộc thời gian và ngân sách, có cơ chế dự phòng.
  3. Thiết kế "không bịa dữ liệu": thiếu thì báo thiếu, số tham khảo tách khỏi số chính thức.
  4. Phân quyền quản trị chi tiết, tách quyền chủ quán và quản trị viên.

**Hình:** 4 biểu tượng đóng góp (A02).

**Lời thoại:** Tóm lại, nhóm đã xây dựng được hệ thống gồm năm repository chạy được từ đầu đến cuối, triển khai thử nghiệm trên hạ tầng đám mây, và CI đạt trên cả năm. Đề tài có bốn đóng góp chính: kết hợp nhiều tín hiệu trong một luồng gợi ý; lập hành trình có ràng buộc thời gian và ngân sách; một nguyên tắc thiết kế nhất quán là không hiển thị dữ liệu giả; và hệ thống phân quyền quản trị chi tiết.

### Slide 16. Hạn chế và hướng phát triển (0:50)

**Thông điệp:** Nhóm nêu rõ giới hạn hiện tại, và mỗi giới hạn có một hướng phát triển tương ứng.

**Trên slide** (2 cột đối ứng):

| Hạn chế | Hướng phát triển |
|---|---|
| Nhận diện 5 món, đúng 66% | Mở rộng tập món; so sánh mô hình mới (RF-DETR) trên cùng bộ test |
| Chưa món nào có dinh dưỡng chính thức | Cân công thức thực tế, dùng nguồn dữ liệu có giấy phép rõ |
| Dữ liệu còn 30 quán demo; backend còn tự điền một số trường mặc định | Nhập dữ liệu quán thật có kiểm duyệt; trả giá trị rỗng khi thiếu |
| Mobile: nhận diện ảnh mô phỏng; chưa có đặt bàn, thông báo | Camera thật trên Mobile; API đặt bàn và thông báo |
| Chưa có sao lưu tự động, chưa đánh giá với người dùng thật | Hoàn thiện vận hành (sao lưu, giám sát); khảo sát người dùng |

**Lời thoại:** Nhóm xin nêu rõ các hạn chế. Mô hình nhận diện mới có 5 món và đúng khoảng hai phần ba. Chưa món nào có dữ liệu dinh dưỡng chính thức. Dữ liệu vẫn còn quán demo, và backend còn tự điền một số trường mặc định; nhóm đã có kế hoạch sửa. Trên Mobile, nhận diện ảnh vẫn là mô phỏng. Hệ thống cũng chưa có sao lưu tự động và chưa được đánh giá với người dùng thật. Mỗi hạn chế đều có hướng phát triển tương ứng như trên slide.

### Slide 17. Cảm ơn và chuyển sang demo (0:20)

**Trên slide:**
- Cảm ơn quý thầy cô đã lắng nghe
- Tiếp theo: Demo trực tiếp (Web và Mobile, 15 phút)

**Hình:** layout "Thank you" của template.

**Lời thoại:** Phần trình bày slide xin dừng ở đây. Nhóm em xin chuyển sang phần demo trực tiếp trên Web và Mobile.

---

## Slide dự phòng (không tính vào 15 phút, chỉ mở khi hội đồng hỏi)

| Mã | Nội dung | Nguồn |
|---|---|---|
| B1 | Sơ đồ Use Case đầy đủ | `04-figures-tables/uml/gastrowise-use-case.png` |
| B2 | Sơ đồ cơ sở dữ liệu `gastro_core` / `gastro_planning` | `04-figures-tables/database/gastrowise-mongodb-erd.png` |
| B3 | Luồng lập lộ trình chi tiết (có tên endpoint) | `04-figures-tables/uml/gastrowise-itinerary-flow.png` |
| B4 | Bảng YOLO chi tiết: mAP50 0,653 (CLAHE) / 0,714 (không CLAHE), p50 ~104 ms, RAM ~0,7 GB | AI `docs/ai/AI_NUTRITION_N0.md` mục 4.1 |
| B5 | Phân quyền chi tiết (RBAC) theo nhóm quyền | session log `2026-12-09-GRANULAR-RBAC.md` |
| B6 | Kiến trúc triển khai (Vercel, Render, Modal, Atlas, EAS) | `HANDOFF_SESSION.md`, session log `2026-12-12-DEPLOY-DEMO-REALDATA-AUDIT.md` |
| B7 | Ảnh/video dự phòng cho demo (khi API hoặc AI lỗi) | `DEMO_SCRIPT_VI.md` mục 5 |
