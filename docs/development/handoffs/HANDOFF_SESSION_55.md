# GastroWise — Bàn giao phiên 55 (điểm vào khôi phục)

- **Thời điểm:** phiên 55, 2026-12-14, ≈ 09:55–10:10 UTC (16:55–17:10 giờ VN).
- **Vị trí:** `docs/development/handoffs/HANDOFF_SESSION_55.md`, nhánh `docs/session-47-handoff` (**Docs PR #9**, vẫn mở, không merge). Worktree local: `/Users/thin/Developer/Gastrowise/wt-docs-s47`.
- **Đọc kèm:** [`HANDOFF_SESSION_54.md`](HANDOFF_SESSION_54.md) (trạng thái Mobile PR #8, FE PR #21, cổng BE-1, Q194); [`HANDOFF_SESSION_47.md`](HANDOFF_SESSION_47.md) mục 9 (công thức môi trường Modal), mục 10 (điều cấm).
- **Quy tắc:** GitHub, Modal và các lần gọi GET thực tế luôn đúng hơn file này.

## 1. Tổng quan phiên 55

Người dùng giao: redeploy AI Nutrition (Modal App `gastrowise-ai-nutrition`) bằng bản mới nhất, chỉ `modal deploy modal_nutrition_app.py`. Không đụng `modal_app.py` hay app YOLO `gastrowise-ai`, không tạo lại secret, không sửa code khi chưa có lỗi.

**Kết quả:** lệnh deploy **thành công**, nhưng Modal báo **`Deployment skipped: no changes detected`**: bản đang chạy (v1, deploy 2026-12-13 16:40 UTC, commit `c0d8124`, client 1.7.0) trùng hoàn toàn với bản mới nhất trên `origin/main` (`c0d8124`). Không có version mới; không cần sửa code, cấu hình hay secret. Service đã được kiểm chứng hoạt động.

## 2. Thông tin deploy

| Mục | Giá trị |
|---|---|
| Repo / commit | `thienthiencute/KLTN-123-GastroWise-AI` @ `c0d8124` (merge PR #11) = `origin/main` lúc 10:04 UTC |
| Thư mục deploy | worktree detached `wt-ai-nutrition-deploy` (HEAD không gắn nhánh), sạch, không có file ignore trong `app/`, `data/nutrition/` |
| Lệnh | `modal deploy modal_nutrition_app.py` (không đặt `MODAL_IMAGE_BUILDER_VERSION`) |
| Thời điểm | 2026-12-14 10:04:17–10:04:20 UTC |
| Modal App | `gastrowise-ai-nutrition` (`ap-SC2Y6FnT1fwd5CW40vRIVd`), function `fastapi_app`, profile `thienthiencute` |
| Lịch sử app | chỉ có **v1** (2026-12-13 23:40 +07, client 1.7.0, commit `c0d8124`) |
| URL (lấy từ output deploy) | `https://thienthiencute--gastrowise-ai-nutrition-fastapi-app.us-east.modal.run` |
| Secret | `gastrowise-ai-nutrition-secrets` có sẵn (tạo 2026-12-13), không tạo lại, không in giá trị |
| App YOLO `gastrowise-ai` | không deploy, không sửa (vẫn `deployed`) |

**Môi trường CLI:** Modal CLI 1.2.6 trong `.venv` của clone AI **không dùng được** (workspace dùng image builder 2026.10, cần client ≥ 1.7; đã thấy ở phiên 47). Đã tạo lại venv Python 3.12.16 + Modal 1.7.0 trong scratchpad phiên 55 theo HANDOFF_47 mục 9 (Python hệ thống là 3.9.6). Scratchpad có thể bị xoá: phiên sau làm lại theo công thức đó.

## 3. Kiểm chứng sau deploy (chỉ GET)

| Kiểm tra | Kết quả |
|---|---|
| `GET /` (không key) | **200** (5,0 s, cold start): `{"status":"GastroWise AI Nutrition Running","dishes":5,"ingredients":38,"recipe_provenance_verified":false}` |
| `GET /nutrition/dishes` không key | **401** |
| `GET /nutrition/dishes` key sai | **403** (key đã cấu hình; nếu thiếu `INTERNAL_AI_KEY` service sẽ trả 500 fail-closed) |
| `GET /nutrition/dishes` key đúng (đọc từ file key local, không in) | **200**, 5 món, tất cả `official=false`, có `recipe_provenance_blockers` |
| Log Modal 10:04–10:06 UTC | `GET / 200`, `401`, `403`; không có lỗi hay traceback |

Số liệu trùng phiên 47 (5 món, 38 nguyên liệu, `recipe_provenance_verified=false`): đúng với dataset hiện tại, không phải lỗi.

## 4. Không làm

- Không sửa code, không commit vào repo AI, không deploy `modal_app.py`, không đụng `gastrowise-ai` và secret của nó.
- Không tạo hay sửa secret Modal, không đổi biến Render/Vercel, không gọi POST vào production.
- Không merge PR nào.

## 5. Phiên sau

- Trạng thái các task khác (Mobile PR #8, FE PR #21, Q194, BE-1) không đổi so với [`HANDOFF_SESSION_54.md`](HANDOFF_SESSION_54.md).
- Muốn có version Modal mới thì phải có commit mới trên AI `main` ảnh hưởng tới file đóng gói; khi đó `git fetch` + `git -C wt-ai-nutrition-deploy checkout --detach <commit>` (chỉ khi worktree sạch) rồi deploy lại.
- Rollback nếu cần: HANDOFF_47 mục 9.
