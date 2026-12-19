# pages/PostPage

Danh sách bài đăng công khai (khách, người thuê). Route `/posts` trong `routes/common/home.route.tsx` (import trực tiếp). Click thẻ → `/posts/<slug>-<id>` (`pages/PostDetail/PostDetailResident`).

## File

| File | Việc |
| --- | --- |
| `index.tsx` | re-export `PostsPage` |
| `PostPage.tsx` | Ô tìm kiếm, tab, lưới `PostCard`, infinite scroll |

## Luồng / state

- `useGetPostsResidentsQuery({page, limit: 12, keyword})`; `searchKeyword` debounce 500ms → `debouncedKeyword`; đổi keyword/tab thì `setPage(1)`.
- Infinite scroll: `IntersectionObserver` trên `lastPostElementRef`; khi chạm đáy và `accumulatedPosts.length < data.pagination.total` thì `page + 1`. Bài các trang được cộng dồn vào `accumulatedPosts` (loại trùng theo `_id`).
- Tab: mảng `tabs` chỉ có `all` và `viewed`. Logic lọc có nhánh `new` (7 ngày gần nhất) nhưng tab "new" không hiển thị trong UI. `viewed` lọc client theo `useViewedPosts` (localStorage key `viewedPosts`, tối đa 12 bài, `hooks/useViewedPosts.ts`).
- `PostCard` (`components/PostCard.tsx`) lo điều hướng; trang truyền `formatDate/formatPrice` (hooks) và `addViewedPost`.

## Service

- `services/post/post.service.ts`: `getPostsResidents` (GET `/posts?page&limit&keyword`, tag `Post`). Type `types/post.ts`. Không có `<Permission>`.

## Lưu ý

- Tab `viewed` chỉ lọc trong những bài đã tải (accumulated), nên bài đã xem nhưng chưa nằm trong các trang đã cuộn sẽ không hiện.
- `accumulatedPosts` rỗng thì fallback `data.data`, nên khi tìm ra 0 kết quả mà bài cũ còn trong state có thể hiển thị lại dữ liệu cũ cho tới khi response về (chưa xác minh bằng chạy thật).
