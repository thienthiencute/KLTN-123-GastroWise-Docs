# Phiên 53 (2026-12-14): Q192 Mobile CI `expo-doctor`, cổng BE-1

Bàn giao: `docs/development/handoffs/HANDOFF_SESSION_53.md`.

## 1. Khôi phục (≈ 08:50 UTC)

- Đọc memory, `HANDOFF_SESSION_52.md` (đủ).
- `gh api repos/<repo>/commits/main` + `gh pr list` 6 repo: `main` như phiên 52 (BE `9b494df`, FE `9f326d4`, Admin `17b95ab`, Mobile `5019d76`, AI `c0d8124`, Docs `78bd74b`). PR mở: Mobile #8 `018af92` `UNSTABLE`, FE #21 `3bcfe7b` `CLEAN`, Docs #9 `047805b` `CLEAN`. 0 review (FE #21 chỉ có comment bot Vercel).
- `gh pr checks`: Mobile #8: 2 lần job `mobile-quality` đỏ, E2E xanh; FE #21: 4/4 xanh.
- `git status`: `wt-mobile-null-data`, `wt-fe-null-data` chỉ có symlink `node_modules`; `wt-docs-s47` sạch, khớp `origin`.

## 2. Quyết định của người dùng

Q192 = B; Q191 = CÓ (BE-4: R04 P0, R09, Q187, R14). Thứ tự: Q192 PR → #8, #21 xanh → BE-1 → BE-2 → BE-3 → BE-4 → Admin-1.

## 3. Điều tra Q192

- Log lỗi PR #8 (run `49245316159`): `19/20 checks passed`; check lỗi duy nhất: "Check that packages match versions required by installed Expo SDK". Doctor xếp `expo-router`, `react-native-screens` là **minor**; `expo`, `expo-secure-store`, `expo-status-bar`, `react-native` là **patch** (phiên 52 gọi chung là "bản vá").
- `npm view expo-doctor version` = 1.21.9; mã nguồn có `EXPO_DOCTOR_SKIP_DEPENDENCY_VERSION_CHECK` ("Allow disabling InstalledDependencyVersionCheck") và nhãn `Major/Minor/Patch version mismatches`.
- Trên `wt-demo-mobile` (`main` `5019d76`, sạch): `CI=1 npx expo-doctor` → exit 1, đúng 6 gói; với biến bỏ check → `19/19 checks passed`, exit 0. Worktree vẫn sạch sau khi chạy.

## 4. Mobile PR #9

- Worktree `wt-mobile-ci-doctor` từ `origin/main` `5019d76`, nhánh `fix/mobile-ci-expo-doctor-warning` (bỏ upstream `origin/main` để tránh push nhầm).
- Sửa `.github/workflows/mobile-ci.yml` (mô tả ở bàn giao mục 3).
- Kiểm local: trích khối `run` của bước mới, chạy với `npx` giả trả 4 fixture: `ok` → rc 0 `deps_state=aligned`; `drift` (output thật của `main`) → rc 0 `deps_state=drift` + warning; `major` → rc 1 + error; `unknown` → rc 1 + error. YAML parse bằng `js-yaml`: OK.
- Commit `5020160`, push, mở PR #9. CI: 3/3 xanh; các bước `Run Expo Doctor diagnostics (blocking…)` và `Check Expo SDK dependency versions…` đều `success`; annotation warning có, nhưng tiêu đề bị cắt ở dấu phẩy.
- Commit `248094d` sửa tiêu đề (bỏ dấu phẩy). CI chạy lại: 3/3 xanh, annotation đủ "Expo SDK minor/patch drift - non-blocking (Q192)", PR `CLEAN` (09:01 UTC).

## 5. Cổng BE-1

Chưa đạt: Mobile PR #8 vẫn đỏ vì CI dùng workflow của `main`. Cần người dùng merge Mobile #9, rồi chạy lại CI #8 bằng cách cập nhật nhánh (Q193). Không bắt đầu BE-1. Câu hỏi thêm cho BE-1: Q194 (`rating: null` khi chưa có điểm).

## 6. An toàn

Không gọi production; không ghi Atlas; không merge; không deploy; không EAS; không đổi dependency.
