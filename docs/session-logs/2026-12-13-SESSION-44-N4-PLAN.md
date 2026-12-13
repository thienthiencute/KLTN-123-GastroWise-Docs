# Phiên 44 — Khôi phục, Q169, audit và kế hoạch N4 (2026-12-13)

- **Loại:** khôi phục + audit + lập kế hoạch. Không sửa code repo nào. Bàn giao chính: [`HANDOFF_SESSION_44.md`](../development/handoffs/HANDOFF_SESSION_44.md).
- **Phân loại:** PASS (chỉ tài liệu).

## 1. Khôi phục (≈ 05:15–05:25 UTC)

- `main`: BE `9b494df`, AI `c0d8124`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5` (== phiên 43). CI `main` BE/FE success.
- BE #63 MERGED 00:19:42Z (`ec50f56`), #64 MERGED 00:59:45Z (`9b494df`). Không PR code mở. Docs #4–#8 mở; #5 head `58b9c2f` `CLEAN`.
- Issue #60 OPEN. Sao lưu cuối 2026-12-12 10:00 UTC failure.
- Worktree: sạch, trừ 2 symlink `node_modules` đã biết.

## 2. Thông tin mới từ người dùng và GET Render

- Người dùng đã deploy lại Core BE và Planning BE trên Render; chưa đặt `NUTRITION_AI_SERVICE_URL`, `NUTRITION_INTERNAL_AI_KEY`.
- GET: Core `/api/v1/nutrition/dishes` → **503** (`Dịch vụ dinh dưỡng tạm thời không khả dụng`), avatar `bad-id` → 400, Planning `/health` → 200. Kết quả 404 của phiên 43 không còn đúng.

## 3. Quyết định

- **Q169a = YES** (N4 ngay). **Q169b = YES** (nút FNDDS, tách rõ khỏi chính thức, luôn hiện `reference_notice`).

## 4. Audit

- Contract: BE `docs/AI-NUTRITION-N3A-PROXY.md` (`9b494df`), AI `docs/ai/NUTRITION_N2B_API.md` + model `app/nutrition/{service,engine,schemas,dataset}.py` (`c0d8124`).
- Payload thật: chạy `nutrition_main.py` in-process (FastAPI TestClient, key local giả) trên `wt-ai-nutrition-n2b` (cây == AI `main`). 5 món: 2 `reference_proxy`, 3 `no_data`, 0 `official`. 5 mẫu blocker.
- FE `main` (`git archive` ra scratchpad, không tạo branch): `/ai-nutri` đã có (nghiệp vụ A); `aiIntegration.ts` là quy ước lỗi; `axiosClient`/`axios.ts` tự chuyển `/login` khi 401; React Query `retry: 2`; test baseline 68 case; CI lint/type-check/test/build.

## 5. Kết quả

- Kế hoạch N4: `HANDOFF_SESSION_44.md` mục 6. Câu hỏi mới Q170–Q174.
- **N4 chưa có code.** Không tạo worktree/branch FE. Không đụng Render/Modal/Vercel.
