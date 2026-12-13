# Nhật ký phiên: Admin FE Granular RBAC (2026-12-10, phiên 20)

Phiên 20 gồm: khôi phục ngữ cảnh (chỉ đọc), người dùng giao task Admin FE Granular RBAC, đọc contract BE #54, code dở dang trong worktree `wt-admin-rbac`, rồi người dùng dừng để bàn giao. **Code Admin FE chưa commit, chưa push, chưa có PR. Test chưa viết. Kết quả task: PARTIAL.**

## 1. Khôi phục (chỉ đọc)

- GitHub giống hệt bàn giao `ce0b56c` (phiên 19 phần 2): không merge, review hay comment mới.
  - `main`: BE `7895336`, FE `d9d6c90`, Admin `2ae18ed`, Mobile `5019d76`, AI `9932854`, Docs `74d7ea5`.
  - PR mở: BE #54 (`1b3c9f4`, `mergeable=CLEAN`, CI xanh, 0 review), AI #6 (draft), Docs #4–#8.
- 6 clone + 20 worktree sạch (trừ symlink `node_modules` chưa track ở `wt-fe-card-redesign`, đã biết).
- BE `feat/restaurant-avatar-normalization` `75760b9` vẫn chỉ ở local. Toàn bộ biến môi trường cho task ảnh đại diện vẫn thiếu (kiểm tra bằng `printenv`, không in giá trị).
- **Mới phát hiện:** workflow "Scheduled MongoDB Encrypted Backup" của BE thất bại liên tục (gần nhất 2026-12-10 08:04 UTC); "Weekly MongoDB Restore Verification Drill" cũng thất bại (2026-12-07).
- Lưu ý kỹ thuật: cú pháp zsh `${(P)v}` bị bộ kiểm tra an toàn của Claude Code chặn (không xoá gì); dùng `printenv "$v"`.

## 2. Task do người dùng giao

"Implement Granular RBAC – GastroWise Admin FE", tương thích BE #54. Tóm tắt yêu cầu:
- Worktree `wt-admin-rbac`, nhánh `feat/granular-admin-permissions` từ `main`; đọc source BE #54, không đoán contract.
- `AdminPortalUser.permissions`; `hasPermission`, `hasAnyPermission`, `hasAllPermissions`; `canAccessAdminRoute` theo permission.
- Route protection: chặn URL trực tiếp, có trang Access Denied, sidebar không lệch với guard.
- Quản lý permission: `PATCH /users/:id/permissions`, chỉ super_admin, có loading/success/error/403, không gán mặc định.
- Rà mọi API Admin và gắn đúng permission.
- Test: super_admin, admin có quyền, admin không quyền, owner, reload/URL trực tiếp, tương thích nghiệp vụ cũ; test cho helper, route guard, UI quản lý quyền. Lint, typecheck, unit test, build.
- Commit `[feat]: thien implement granular admin permissions`, push, PR, không merge. Không sửa BE/Mobile/FE/AI/Docs (trừ bàn giao), không đụng DB, không đọc `.env`.

## 3. Contract BE #54 đã xác nhận (đọc source `wt-be-rbac` `1b3c9f4`)

- Catalog 22 quyền (`libs/shared/src/rbac/admin-permissions.ts`): `restaurants.read|create|update|delete|approve`, `menu.read|create|update|delete`, `reviews.read|moderate`, `users.read|manage`, `data_quality.preview|approve|reject`, `contacts.read|manage`, `itineraries.read|manage`, `analytics.read`, `system.maintenance`.
- `super_admin` có mọi quyền ngầm; `admin` chỉ có quyền đã lưu; owner/user không có. `RolesGuard`: super_admin qua mọi `@Roles('admin')`.
- `POST /auth/login` và `GET /auth/profile` trả `permissions` **đã lưu** (không phải quyền hiệu lực) → FE phải tự áp `effectivePermissions` (chỉ role `admin`). BE xoá `permissions` khi đổi role.
- `GET /admin/permissions` → `{ permissions: string[] }` (`@Roles('admin')`, không cần permission).
- `PATCH /users/:id/permissions` body `{ permissions: string[] }` (thay toàn bộ; `[]` thu hồi hết; mỗi phần tử phải thuộc catalog, không trùng); chỉ `super_admin`; target không phải `admin` → 400; trả `SafeUser` (có `id`, không có `_id`).
- `GET /admin/restaurants` (`restaurants.read`, owner-scoped): query `page`, `limit≤100`, `search`, `status=all|open|closed|pending`; trả `{ data, meta, total, page, limit, totalPages }`.
- `GET /admin/menu-items` (`menu.read`, owner-scoped): query như `/dishes` (`limit≤100`, `restaurantId`…); owner hỏi quán không phải của mình → 403. Món có `restaurantId` populate `tenQuan`.
- `GET /admin/reviews` (`reviews.read`, không cho owner): giống `/reviews/all` (`data,total,page,limit,totalPages`).
- Sửa/xoá review người khác: `reviews.moderate`; `POST /reviews/migrate-sentiment`: `system.maintenance`.
- Nhà hàng: `POST` `restaurants.create` (admin thiếu `restaurants.approve` → quán tạo ra `pending`); `PATCH` `restaurants.update` + đổi `status|isVerified|isFeatured` cần `restaurants.approve` (chỉ khi giá trị thực sự đổi); `DELETE` `restaurants.delete` (không cho owner).
- Món: `POST /restaurants/:id/menu` `menu.create`, `PATCH|DELETE /restaurants/menu/:id` `menu.update|delete` (owner-scoped).
- Data quality: `POST /restaurants/data-quality/validate`, `GET /restaurants/admin/review-queue`, `GET /restaurants/:id/review-history` cần `data_quality.preview`; `PATCH /restaurants/:id/review` approve → `data_quality.approve`, reject → `data_quality.reject` (kiểm tra trong service).
- Users: `GET /users` `users.read`; `GET /users/:id` người khác cần `users.read`; `POST|DELETE /users` và `PATCH` người khác cần `users.manage`; admin chỉ tác động user/owner và chỉ gán user/owner; không ai tự đổi role/status/xoá mình.
- Contacts: `GET` `contacts.read`, `PATCH|DELETE` `contacts.manage`. Planning: `GET /itineraries/all` `itineraries.read`; sửa/xoá lộ trình của người khác `itineraries.manage` (người tạo luôn được).
- Không phát hiện điểm contract chưa rõ hoặc không tương thích → không cần dừng.

## 4. Admin FE đã code (worktree `wt-admin-rbac`, nhánh `feat/granular-admin-permissions`, HEAD vẫn `2ae18ed`, **chưa commit**)

Diff tracked: 8 file, +416/−180. File mới chưa track: 5.

| File | Thay đổi |
|---|---|
| `src/shared/lib/permissions.ts` (mới) | Catalog 22 quyền (bản sao từ BE); `normalizePermissions`, `effectivePermissions`, `hasPermission`, `hasAnyPermission`, `hasAllPermissions` (danh sách rỗng → false), `missingPermissions`; `ROUTE_ACCESS_RULES` + `findRouteAccessRule`, `canAccessRoute`, `missingRoutePermissions`; `canManageTargetUser(actor, target)`, `getAssignableRoles(actor)`, `canManagePermissions(actor, target)`, `isSameAccount`. |
| `src/shared/lib/auth.ts` | `AdminPortalUser.permissions`; bỏ `ADMIN_ONLY_ROUTE_PREFIXES`; `canAccessAdminRoute(pathname, user)` (trước nhận role); re-export helper; thêm `getApiErrorStatus`, `isForbiddenError`. |
| `src/shared/components/layout/AdminLayout.tsx` | Guard dùng `canAccessAdminRoute(pathname, user)`; sidebar lọc bằng cùng hàm (bỏ `adminOnly`); context thêm `permissions`, `can`, `canAny`, `canAll`; màn hình 403 nêu quyền thiếu (`data-testid="missing-permissions"`); làm mới `/auth/profile` nền 1 lần mỗi lần đổi trang (ref `refreshedPathRef`, chỉ `setCurrentUser` khi role/status/quyền hiệu lực đổi). |
| `src/shared/components/ui/ApiErrorNotice.tsx` (mới) | Khung lỗi API (có nút Thử lại). |
| `src/modules/users/permission-editor.ts` (mới) | Nhãn tiếng Việt; `parsePermissionCatalog`, `compareWithLocalCatalog`, `groupPermissionCatalog`, `togglePermission`, `setGroupPermissions`, `diffPermissions`, `buildPermissionsPayload`, `findPageAccessWarnings` (chỉ cảnh báo, không tự thêm quyền). |
| `src/modules/users/PermissionManagerDialog.tsx` (mới) | Dialog thuần hiển thị (import tương đối để test bằng `react-dom/server`): trạng thái `loading|ready|saving|error|forbidden`, nhóm checkbox, chọn cả nhóm, diff, cảnh báo, giữ form khi lưu lỗi. |
| `src/modules/users/PermissionManager.tsx` (mới) | Container: `GET /admin/permissions` + `GET /users/:id`; lưu bằng `PATCH /users/:id/permissions`; 403 → `forbidden`; catalog lệch → cảnh báo. |
| `src/app/users/page.tsx` | Nút "Phân quyền" (KeyRound) chỉ super_admin trên tài khoản admin; badge "N quyền"; quản lý theo `users.manage`; option role `admin` chỉ hiện khi được gán; không tự quản lý chính mình (nhãn "Bạn"); đổi role thì xoá `permissions` local. |
| `src/app/restaurants/page.tsx` | `GET /admin/restaurants`; nút theo `restaurants.create|update|delete|approve`; đổi trạng thái = owner hoặc (`update` + `approve`); lịch sử duyệt theo `data_quality.preview`; không gửi `status/isVerified/isFeatured` khi không có quyền; hiện lỗi tải. |
| `src/app/menu/page.tsx` | `GET /admin/menu-items`; danh sách quán từ `/admin/restaurants` khi có `restaurants.read` (owner luôn có), nếu không thì suy từ món; nút theo `menu.*`; hiện lỗi tải. |
| `src/app/reviews/page.tsx` | `GET /admin/reviews` (cả xuất CSV); sửa/ghim/xoá theo `reviews.moderate`; quét sentiment theo `system.maintenance`; hiện lỗi tải. |
| `src/app/contacts/page.tsx` | Nút xử lý/xoá theo `contacts.manage`; hiện lỗi tải. |
| `src/app/itineraries/page.tsx` | Nút xác nhận/huỷ/xoá theo `itineraries.manage` hoặc là người tạo; hiện lỗi tải. |

Luật route (`ROUTE_ACCESS_RULES`): `/restaurants` `restaurants.read` (owner được); `/menu` `menu.read` (owner được); `/reviews` `reviews.read`; `/data-quality` `data_quality.preview`; `/itineraries`, `/bookings` `itineraries.read`; `/contacts` `contacts.read`; `/users` `users.read`. Trang khác (`/`, `/ai-insights`, `/settings`) mở cho mọi role Portal.

Thay đổi hành vi cần người dùng biết:
- `canManageTargetUser` trả `false` cho chính mình (trước: `true`); BE vốn từ chối tự đổi role/status/xoá.
- Admin (có `users.manage`) chỉ còn gán `user`/`owner` (trước: thêm `admin`; BE #54 đã trả 403).
- Owner không còn vào `/reviews` (BE không có endpoint review cho owner; Q64).

## 5. Chưa làm

1. `src/app/data-quality/page.tsx` vẫn kiểm tra `isAdmin`; `ReviewQueuePanel` chưa ẩn nút Duyệt/Từ chối theo `data_quality.approve|reject`.
2. Dashboard `src/app/page.tsx`: vẫn gate bằng `isAdmin` (`/users`, `/itineraries/all` sẽ 403 với admin thiếu quyền); đếm quán qua `/restaurants?status=all` (nên dùng `/admin/restaurants` khi có quyền). `ai-insights` tương tự (đếm quán).
3. Test: `src/shared/lib/__tests__/auth.test.ts` chưa cập nhật theo chữ ký mới (20 lỗi `tsc`, nên `npm test` không biên dịch được). Chưa viết test cho `permissions.ts`, `permission-editor.ts`, `PermissionManagerDialog.tsx` (dự kiến: thêm file vào `tsconfig.test.json` `include` và đặt `"jsx": "react-jsx"` để render bằng `react-dom/server`; đã xác nhận `require('lucide-react')` và `react-dom/server` chạy được trong Node).
4. Chưa chạy `npm run build`; chưa E2E; chưa xem giao diện.
5. Chưa commit, push, PR.

## 6. Kiểm thử đã chạy (trên code dở dang, 2026-12-10)

| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | 20 lỗi, **tất cả** trong `src/shared/lib/__tests__/auth.test.ts` (test cũ gọi hàm bằng role string). Code ứng dụng: 0 lỗi. |
| `npm run lint` | 0 error, 12 warning (`no-img-element`, `exhaustive-deps`; mốc `main` chưa đo lại trong phiên này). |
| `npm test` | **FAIL** ở bước biên dịch (cùng 20 lỗi trên). Mốc `main`: 42/42. |
| `npm run build` | Chưa chạy. |
| E2E với BE #54 | Chưa chạy. |

## 7. Sao lưu code dở dang

- Code nằm trong working tree của `wt-admin-rbac` (chưa commit).
- Bản sao: `wt-admin-rbac/.temp/rbac-wip/tracked.patch` (`git diff`) và `untracked.tgz` (5 file mới). `.temp/` được gitignore; mất nếu xoá worktree.
- Không commit/push vì chưa qua kiểm thử (theo quy định bàn giao).

## 8. Kế hoạch E2E đề xuất (chưa làm)

- Dùng bộ `wt-be-rbac/.temp/rbac-e2e` (Mongo riêng `gw-rbac-e2e-mongo` :27119, Core :3911, Planning :3912; cần build `dist`). Admin FE chỉ có một base URL, nên cần proxy nhỏ (`/api/v1/itineraries*` → :3912, còn lại → :3911) và `NEXT_PUBLIC_API_URL` trỏ tới proxy.
- Điều khiển trình duyệt headless (Microsoft Edge; máy không có Chrome) qua CDP bằng WebSocket có sẵn trong Node 26: đăng nhập thật, mở URL trực tiếp, reload, kiểm tra sidebar/nút/403 cho 4 vai (super_admin, admin có quyền, admin không quyền, owner) và luồng cấp/thu hồi quyền.
- Dọn: `zsh down.sh && rm -f env.sh`; không đụng container `gastrowise-*`.
