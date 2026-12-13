# Nhật ký phiên 35 (2026-12-12): khôi phục, audit AI Nutrition Analysis, bàn giao

- Loại phiên: **khôi phục + audit/nghiên cứu chỉ đọc + bàn giao.** Không sửa code, không tạo branch/worktree code, không commit/push code, không đổi dataset, không đụng production/Atlas, không dùng API AI trả phí, không cài package, không tải model.
- Commit duy nhất của phiên: tài liệu trên nhánh Docs `docs/m13-3-session-handoff` (PR #5).
- Kết quả: **AI Nutrition audit + kế hoạch = PASS WITH CONDITIONS** (đủ báo cáo, đo, xác minh license; điều kiện: người dùng trả lời Q118–Q124, Q136–Q142 trước khi code; chưa đo trên Modal).

## 1. Khôi phục (đầu phiên)
- Đọc memory, `HANDOFF_SESSION.md` (đầu file, 5.32, 17, 18), `CLAUDE.md`/`AGENTS.md` của BE, Admin, Mobile.
- GitHub lúc khôi phục khớp handoff phiên 34 `8f0503d`: `main` BE `d8d3811`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`; BE PR #62 OPEN, CLEAN, CI xanh, 0 review; issue #60, #9 mở; sao lưu fail lần cuối 12-12 10:00 UTC.
- Mọi clone/worktree sạch (trừ symlink `node_modules`). Container `gastrowise-*` đang chạy (không phải của các phiên này, không đụng).
- Render (GET chỉ đọc): review probe 404 (có #56), 134 quán công khai / 30 "(Demo)", gợi ý `degraded:true`.
- **Sai sót đã sửa:** lúc khôi phục, Claude probe `GET /api/v1/media/avatars/000000000000000000000000` (id đúng định dạng) nhận 404 và kết luận "Render chưa có #62". Kết luận này **không có căn cứ**: bản có #62 cũng trả 404 cho id hợp lệ nhưng không tồn tại. Fingerprint đúng là id sai định dạng: `GET /api/v1/media/avatars/bad-id` → **400 "Invalid avatar id"** = có #62 (404 = chưa có). Đo lại lúc bàn giao (14:58 UTC): **400, Render đã chạy bản có #62.**

## 2. Audit AI Nutrition Analysis (task người dùng giao)
Phạm vi người dùng chốt: 1 ảnh 1 món, 1 ảnh nhiều món, nhiều ảnh; kết quả từng món + tổng; người dùng chỉnh khẩu phần và tính lại; không API AI trả phí; tách nhận diện, khẩu phần, tra cứu; không tạo số kcal/gram giả.

Không làm lại audit phiên 32 (`docs/audit/2026-12-12-ai-nutrition-engine-audit.md`). Đã làm thêm:
1. Kiểm lại AI/BE/FE/Mobile: phần liên quan AI Nutrition không đổi so với phiên 32. AI không có commit mới từ 12-05, không có nhánh nutrition/vision.
2. Tìm "Nutrition Dataset" trong 6 repo (`main`) và workspace: **không tồn tại**. Chỉ có dict viết tay `app/core/nutrition_data.py`. `menu_items.calories` ở BE chỉ được điền bởi seed demo (`demo-seeder.ts`, `demo-accounts.ts`) và pipeline ingest.
3. Phát hiện mới:
   - core-service **không có rate limit** cho `POST /restaurants/search-by-image` (không có `ThrottlerModule`/`@Throttle`; `limit_req` chỉ có trong `nginx/nginx.conf` local);
   - AI: vision và sentiment ViSoBERT chung một container Modal `memory=2048`;
   - image Modal chứa cả `datasets/` và `yolo11m.pt` (`add_local_dir(".")`).
4. Đo `best.pt` (blob `99ff6a0`) trên Mac CPU bằng `.venv` của clone AI (ultralytics 8.4.216, torch 2.8.0). Script đặt ở scratchpad, đọc repo, không ghi gì vào repo (đã kiểm `git status` sạch sau khi chạy):

   | Luồng | Load + ảnh đầu | p50 | p95 | 5 ảnh | RAM đỉnh |
   | --- | --- | --- | --- | --- | --- |
   | 1 | 1.6 s | 105 ms | 114 ms | 582 ms | 1514 MB |
   | 2 | 1.4 s | 101 ms | 102 ms | 524 ms | 1607 MB |
   | 4 | 1.4 s | 101 ms | 103 ms | 535 ms | 1609 MB |

5. Thử ONNX Runtime: **không làm được** (venv không có `onnx`/`onnxruntime`; phiên không cài package).
6. Xác minh license qua GitHub API và README/trang chính thức:
   - Ultralytics: AGPL-3.0.
   - RF-DETR, SAM 2, Depth Anything V2 (code), FoodSeg103: Apache-2.0. Ảnh FoodSeg103 lấy từ Recipe1M, điều khoản chưa kiểm.
   - Nutrition5k: CC BY 4.0, bản đầy đủ 181.4 GB.
   - USDA FDC: CC0 (Foundation Foods 10/2026, SR Legacy 2018).
7. Gói miễn phí:
   - Render Free: 512 MB / 0.1 CPU, không chạy được torch.
   - Modal Starter: $30 credit/tháng.
   - HF Spaces CPU Basic: tài liệu ghi 2 vCPU / 16 GB miễn phí, nhưng diễn đàn 2026 báo lỗi quota, nên **chưa xác minh**.
8. Viết báo cáo `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md` (14 mục): kiến trúc 3 bước có enum nguồn, pipeline A/B/C, mapping class → dish → recipe → ingredient (USDA), cấp khẩu phần, contract API AI/BE, UI `/ai-nutri`, milestone N0–N7, rủi ro, Q136–Q142.

## 3. Bàn giao (cuối phiên)
- Kiểm lại GitHub lúc 14:57 UTC: **người dùng `thienthiencute` đã merge BE PR #62 lúc 14:31:11 UTC** → BE `main` **`2b5757f`**, Backend CI trên `main` success. Nhánh remote `feat/avatar-gridfs-storage` còn (chưa xoá). Các `main` khác không đổi. PR mở: AI #6 (draft), Docs #4–#8.
- Render đã chạy bản có #62 (fingerprint 400 ở trên). **Chưa xác minh** `PUBLIC_GATEWAY_URL` và chưa upload thử (cần tài khoản test và sự cho phép).
- Cập nhật `HANDOFF_SESSION.md` (đầu file, 3, 5.33, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 18), thêm log này và báo cáo audit.

## 4. Kiểm thử của phiên
- Không có thay đổi code nên không chạy test/tsc/lint/build của repo nào.
- Lệnh đo duy nhất: `bench.py` (scratchpad) với `.venv/bin/python -I` ở 1/2/4 luồng, kết quả ở mục 2.4.
- Probe Render (GET): review probe, danh sách quán `limit=100`, `recommended`, `media/avatars/<id hợp lệ>` (404), `media/avatars/bad-id` (400).

## 5. Chưa làm
- Đo trên Modal; thử ONNX Runtime; chạy YOLO11-seg/FoodSeg103/Nutrition5k.
- Kiểm điều khoản Recipe1M, hạn mức Colab/Kaggle; lấy số USDA cho nguyên liệu cụ thể.
- Kiểm F1 sau deploy (`PUBLIC_GATEWAY_URL`, upload thật một lần).
- Dọn nhánh/worktree `feat/avatar-gridfs-storage` (cần người dùng cho phép).

## 6. File
- Mới: `docs/audit/2026-12-12-ai-nutrition-analysis-plan.md`, `docs/session-logs/2026-12-12-AI-NUTRITION-ANALYSIS-PLAN.md`.
- Sửa: `docs/development/handoffs/HANDOFF_SESSION.md`.
- Ngoài repo (workspace, không track): `/Users/thin/Developer/Gastrowise/AI-NUTRITION-ANALYSIS-PLAN-2026-12-12.md` (giống bản audit), `/Users/thin/Developer/Gastrowise/HANDOFF-AI-NUTRITION-S35.md` (tóm tắt).
