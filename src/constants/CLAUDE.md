# constants

Chỉ có `CreateBuilding.ts`: schema zod `createBuildingSchema` + type `CreateBuildingFormValues` (tên, địa chỉ, `eIndexType`/`wIndexType` ∈ `byNumber|byPerson|included`, `ePrice`/`wPrice` ≥ 0, `description`).

## Lưu ý

- Hiện không có file nào import `constants/CreateBuilding` (đã grep) – có thể là code chết; form tạo tòa nhà trong `pages/BuildingManageLandlord` / `BuildingManagement` tự quản lý validate. Kiểm tra lại trước khi dựa vào hoặc xóa.
- Hằng số theo page nằm ở `pages/<Page>/const/` (vd `PostManageLandlord/const/data`), không phải đây.
