# pages/DetailBuilding

Không phải trang có route: chỉ chứa **modal chi tiết tòa nhà** `BuildingDetailModal` (`components/DetailBuildingComponent.tsx`, ~700 dòng), không có `index.tsx`. Được import từ `pages/MyRoom/MyRoom.tsx` và `pages/PostDetail/PostDetailResident.tsx`.

## Props
`buildingId`, `open`, `onOpenChange`. Mọi query dùng `skip: !open || !buildingId` (chỉ gọi khi mở).

## Nội dung / luồng
- Thông tin tòa nhà, dịch vụ, nội quy, danh sách đánh giá, và form đánh giá (rating + comment + ảnh).
- State: `isRatingOpen`, `rating`, `comment`, `images` (File mới), `oldImages`/`imagesToDelete` (ảnh cũ khi sửa), `ratingToDelete`.
- Đánh giá của mình xác định bằng `ratings.find(r => r.user._id === state.auth.userInfo._id)` (`useSelector` thẳng, không qua `useAuth`); đã có đánh giá thì form chuyển sang sửa.

## Service
- `services/building`: `useGetBuildingByIdQuery`
- `services/building-services`: `useGetBuildingservicesQuery({ buildingId })`
- `services/regulation`: `useGetRegulationsQuery({ buildingId })`
- `services/building-rating/rating.service.ts`: `useGetBuildingRatingsQuery`, `useCreateOrUpdateRatingMutation`, `useDeleteMyRatingMutation`

## Lưu ý
- Không dùng `<Permission>`. Sửa modal này ảnh hưởng cả MyRoom lẫn PostDetail.
