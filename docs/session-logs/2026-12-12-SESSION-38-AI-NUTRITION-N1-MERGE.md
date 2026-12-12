# Nhật ký phiên 38 (2026-12-12): khôi phục, sửa N1 theo review, merge N1, bàn giao

- **Loại phiên:** khôi phục (chỉ lập kế hoạch) → người dùng review PR #9 và yêu cầu sửa → sửa, push, CI → người dùng merge #9 → cập nhật Docs + handoff phiên 38.
- **Kết quả:** **N1 = DONE (merged)**.
  - [AI PR #9](https://github.com/thienthiencute/KLTN-123-GastroWise-AI/pull/9) merge lúc 16:49:33 UTC, merge commit `3848d77`, commit N1 cuối `918c7af`.
- **Điểm vào cho phiên sau:** [`docs/development/handoffs/HANDOFF_SESSION_38.md`](../development/handoffs/HANDOFF_SESSION_38.md).
- **Không làm:** merge, deploy, đụng production/Atlas, thêm dependency, dùng dịch vụ trả phí, sửa BE/FE/Admin/Mobile. Không làm N2.

## 1. Khôi phục (khoảng 16:35 UTC)

- GitHub khớp handoff `59693b9`:
  - `main`: AI `deebfea`, BE `2b5757f`, FE `6459537`, Admin `edd6714`, Mobile `5019d76`, Docs `74d7ea5`;
  - AI PR #9 `dc4cae4` OPEN/CLEAN, CI xanh, 0 review;
  - PR mở khác: AI #6 (draft cũ), Docs #4–#8.
- Issue BE #60 mở, 0 comment. Sao lưu: lần chạy cuối fail 12-12 10:00 UTC.
- Render (GET chỉ đọc): avatar `bad-id` → 400; 134 quán công khai, trong đó 30 "(Demo)".
- Worktree: sạch, trừ 2 symlink `node_modules` đã biết.
- Claude đề xuất PR hardening A (Q143). Người dùng chọn review PR #9 trước.

## 2. Review của người dùng trên PR #9

`dish_readiness()` chỉ chặn `UNMAPPED`, chưa chặn `PROXY`. Yêu cầu của người dùng:
- `UNMAPPED`, `PROXY`: không đủ điều kiện cho `recipe_derived`.
- `CLOSE`: chấp nhận được, nhưng phải giữ `match_note`.
- Không đánh đồng nguồn có license với độ tương đồng dinh dưỡng.
- Có regression test.
- Giữ phạm vi: không API, không đổi `/predict-food`, không runtime catalog, không thêm số/gram, không N2.
- Commit `[fix]: thien tighten nutrition dataset readiness validation` trên nhánh PR #9, không merge.

## 3. Thực hiện (AI, worktree `wt-ai-nutrition-n1`, commit `918c7af`)

| File | Thay đổi |
| --- | --- |
| `app/nutrition/dataset.py` | `RECIPE_ELIGIBLE_MATCHES = {exact, close}`. `ingredient_blockers()` kiểm license (`usable_for_values`) và `match_quality` **riêng** (proxy/unmapped bị chặn; close cần `match_note`). `dish_readiness()` dùng hàm này và bỏ lý do trùng. `recipe_match_notes()` mới. `data_quality()` ghi rõ: tham chiếu cấp món tối đa là `reference_proxy` |
| `tests/test_nutrition_dataset.py` | Bỏ test cũ "bot_chien thành ready": món này có 3 proxy, test cũ khẳng định sai. Thêm `ReadinessRulesTest` (10 test) |
| `docs/ai/NUTRITION_N1_DATASET.md` | Ghi quy tắc mới, hệ quả, 4 `CLOSE` thiếu note |

**10 test mới:**
- fixture chỉ gồm nguyên liệu đạt điều kiện;
- công thức chưa cân;
- đã cân + unmapped;
- đã cân + proxy (nguồn CC0 hợp lệ vẫn bị chặn);
- close thiếu note (có note thì đạt);
- công thức đạt điều kiện → `recipe_derived` + giữ note;
- nguồn không có license chặn cả `exact`;
- FNDDS cấp món, kể cả ghi `exact`, không thành `recipe_derived`;
- FNDDS không cứu được công thức đã cân còn proxy;
- giả lập cân cả 5 món: không món nào sẵn sàng.

Gram trong test là số giả, chỉ nằm trong test (`_FAKE_WEIGHING`). `data/nutrition/` không đổi.

**Phát hiện thêm:** 4 nguyên liệu `CLOSE` không có `match_note` (`chili_red_raw`, `lettuce_raw`, `shrimp_cooked`, `soy_sauce`). Claude không tự viết ghi chú (Q152).

## 4. Kiểm thử

| Lệnh (`.venv` clone AI, Python 3.9.6, env giả như phiên 37) | Kết quả |
| --- | --- |
| `unittest discover -s tests` | **102 OK** (93 − 1 + 10), gồm golden `/predict-food` với `best.pt` thật |
| `unittest discover -s evaluation/tests` | **36 OK** |
| 3 file test gốc | **24 OK** |
| `py_compile` | OK |
| `git diff` so với `dc4cae4` và `origin/main` trên `app/core`, `app/api`, `app/schemas`, `main.py`, `api.py`, `modal_app.py`, requirements, `best.pt`, `data.yaml`, `datasets`, `data/`, `catalog.py` | rỗng |

**CI:**
- PR #9 (head `918c7af`): run 48999474139 và 48999478144, cả 2 job đều pass. PR `CLEAN`.
- Sau merge: CI `main` run 48999914980 success trên `3848d77`.

**Chưa kiểm:**
- `fdc_extract --check`: không có dump FDC trên máy. Dữ liệu không đổi kể từ lần kiểm OK ở phiên 37.
- Ruff: không có local; ruff fatal trên CI đạt.

## 5. Merge (người dùng)

- `thienthiencute` merge #9 lúc 16:49:33 UTC → AI `main` `3848d77`.
- Diff giữa `918c7af` và `3848d77`: 0 file.
- Repo AI không tự deploy, nên Modal không đổi.

## 6. Cập nhật Docs (cuối phiên)

- **Mới:** `docs/development/handoffs/HANDOFF_SESSION_38.md` (handoff độc lập: tổng quan, kiến trúc, GitHub, mốc N0/N1, quyết định, rủi ro, deploy, N2, giới hạn, hướng dẫn khôi phục) và file này.
- **Sửa:** `docs/development/handoffs/HANDOFF_SESSION.md`
  - đầu file: ghi chú khôi phục trỏ tới `HANDOFF_SESSION_38.md`;
  - mục 3, 5.36, 6, 7, 9–18.
- Commit `[docs]: thien update nutrition n1 handoff` trên `docs/m13-3-session-handoff` (Docs PR #5). Repo Docs không có CI.

## 7. Câu hỏi mới

- **Q152:** ai viết `match_note` cho 4 nguyên liệu `CLOSE`? Đề xuất: Claude soạn từ mô tả bản ghi FDC, sau khi tải lại dump; người dùng duyệt.
- **Q153:** phạm vi N2 là chỉ engine (N2a, đề xuất) hay gồm cả API trên Modal app riêng (N2b)?
- **Q154:** có cho Claude rà lại 7 nguyên liệu proxy để tìm bản ghi FDC gần hơn không? Chỉ đổi mapping qua `fdc_extract`, không gõ tay số.

## 8. Không làm lại

- Sửa readiness (mục 3) và các test liên quan.
- Mọi mục "không làm lại" của phiên 36 và 37.

## 9. Việc còn lại

- Người dùng duyệt N2 (Q153) → làm theo mục 7 của `HANDOFF_SESSION_38.md`.
- Q143 (hardening A), Q144 (dọn worktree, nay thêm `wt-ai-nutrition-n0`/`n1`), Q145–Q154.
- Nhóm cân công thức (Q120, Q148, Q149).
- Sao lưu, issue #60, quán demo công khai (deploy vẫn NOT READY).
