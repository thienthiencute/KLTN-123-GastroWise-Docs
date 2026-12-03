# 09. Known Limitations & Evidence Gaps (`09-known-limitations.md`)

---

## 1. Các Hạng mục Chưa Xác minh (`Not Verified` / `Production Verified: None`)
1. **Branch Protection / Rulesets trên `main`**: Không thể kiểm chứng cấu hình bảo vệ nhánh qua GitHub API công khai (HTTP `401 Unauthorized`), nên không khẳng định nhánh `main` đã bật required checks hay rulesets.
2. **Môi trường Production & Deployment**: Chưa có bằng chứng xác thực deployment thành công trên Vercel (Customer FE, Admin FE), Modal (`AI/modal_app.py`), hay EAS/Mobile Store.
3. **Dữ liệu Runtime trong MongoDB Atlas**: Do tuân thủ chính sách read-only, chưa kiểm tra collection thực tế hay số lượng bản ghi trên MongoDB Atlas / production.
4. **Hiệu năng AI trên Dữ liệu Thật**: Chưa có báo cáo mAP/Precision/Recall cho YOLOv11m (`best.pt`), Accuracy/F1 cho ViSoBERT, NLU Copilot và thời gian giải OR-Tools TSPTW trên dữ liệu thật (chỉ có synthetic benchmark `Mock/Demo` cho Hybrid Recommender).

## 2. Tính năng `Mock/Demo`, `Partially Implemented` & `Not Implemented`
1. **Đặt bàn (`/reservations`)**: `Mock/Demo` ở Customer FE (`BookingModal.tsx`) và Mobile (`restaurant/booking/[id].tsx`); `Not Implemented` ở Backend.
2. **Thông báo (`/notifications`)**: `Not Implemented` ở Backend API & Customer FE (`notification.api.ts`); `Mock/Demo` ở Mobile (`notifications.tsx`).
3. **AI Nutri Camera trên Mobile**: `Mock/Demo` (`Mobile/src/app/ai-nutri.tsx` dùng 3 món mẫu tĩnh), trong khi Web Customer FE + BE + AI đã `Source Verified`.
4. **Admin FE Mock UI**: Biểu đồ Dashboard (`activityChartData`), `handleGenerateAiInfo` (`/restaurants`), `handleSimulateScan` (`/menu`), chỉ số `revenueGrowth` & thẻ Smart Promo/Weather (`/ai-insights`), và toàn bộ `/settings`.
5. **Refresh Token phía Client**: `Source Verified` tại Backend (`POST /api/v1/auth/refresh`), nhưng `Not Implemented` ở cả 3 client (đăng xuất ngay khi gặp `401`).
6. **Quản lý Đơn hàng & Danh mục độc lập**: `Not Implemented` trên toàn hệ thống.

## 3. Rủi ro & Lưu ý Kỹ thuật
- **Ingestion & Data Readiness (`M10.2.3`–`M10.2.6`, `df19ca7`)**:
  - `shopeefood.vn` chặn thu thập trực tiếp bằng Google reCAPTCHA (`BLOCKED`); `www.foody.vn` render `/thuc-don` ở phía client nên thu được `0` món ăn.
  - Toàn bộ 12 bản ghi Foody thực tế (`IsActive: false, RestaurantStatus: 2`) và 178 bản ghi legacy `Cluster01` (thiếu `status`) đều bị cách ly fail-closed (`status: 'closed'`, `requiresManualReview: true`), nên `activeImportableCount = 0` (`NOT_READY` cho hiển thị công khai nếu chưa duyệt thủ công).
  - Chuẩn bị chuyển dữ liệu lên Atlas (`prepare-atlas-transfer.ts`) mới chạy ở chế độ `local_only_validation` (`atlasVerificationPerformed: false`, `atlasWritesExecuted: false`).
- **Legacy Monolith (`BE/src/`)**: Vẫn tồn tại trong repo Backend nhưng không chạy trong kiến trúc microservices.
- **OR-Tools Dependency (`AI/requirements.txt`)**: Chưa khai báo `ortools` trong `requirements.txt`; nếu môi trường thiếu thư viện này, `route_optimizer.py` tự fallback sang thuật toán Greedy.
- **Build Flags Frontend**: `FE/next.config.mjs` bật `ignoreDuringBuilds` & `ignoreBuildErrors`; `Admin-FE/next.config.ts` bật `eslint.ignoreDuringBuilds` (CI vẫn kiểm tra riêng bằng `lint` và `tsc`).
- **CRLF trên Windows**: `BE/nginx/15-generate-cors-map.sh` cần giữ line ending `LF` để container `nginx-gateway` khởi động không bị lỗi exit `127`.
