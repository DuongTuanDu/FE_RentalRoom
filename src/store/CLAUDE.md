# store

`store.ts`: Redux store gốc (RTK + redux-persist). Export `store`, `persistor`, `RootState`, `AppDispatch`.

## Cấu trúc

- Reducer: `auth` (persisted, từ `services/auth/auth.slice`) + `[xxxApi.reducerPath]` của **mọi** service RTK Query (~30 api, gồm `packageSubscriptionApi`, `ratingApi`, `dashboardApi`, `analysisApi`…).
- Middleware: `getDefaultMiddleware({serializableCheck.ignoredActions: persist/PERSIST, persist/REHYDRATE}).concat(<xxxApi>.middleware…, socketMiddleware)`. `socketMiddleware` (`@/middleware/socket.middleware`) nằm giữa danh sách, sau `notificationApi.middleware`.
- `persistConfig`: key `auth`, `localStorage`, whitelist `isAuthenticated, role, userInfo, staffPermissions` (KHÔNG có `accessToken`).

## Thêm service mới (3 chỗ trong file này)

1. `import { xxxApi } from ...`
2. thêm `[xxxApi.reducerPath]: xxxApi.reducer`
3. thêm `xxxApi.middleware` vào `.concat(...)`. Thiếu 2 hoặc 3 → cache/refetch không hoạt động.

## Lưu ý

- `middleware: (getDefaultMiddleware: any)` làm mất kiểu thunk, nên nơi dispatch thunk ngoài component phải ép `store.dispatch as any` (xem `lib/auth-session.ts`).
- `store.ts` import service, còn `lib/api-client.ts` không import store (callback qua `registerAuthHandlers`) để tránh vòng phụ thuộc.
- Import service trong file lẫn đường dẫn tương đối và alias `@/`; cả hai đều chạy.
- `PersistGate` + `bootstrapAuth` nằm ở `main.tsx`; đăng xuất `persistor.flush()` trước khi hard redirect.
