export type PackageType = "trial" | "paid";

export interface IPackage {
  _id: string;
  name: string;
  price: number;
  durationDays: number;
  roomLimit: number;
  type: PackageType;
  isActive: boolean;
  description: string;
  createdBy: string;
  createdAt: string;
  __v: number;
  /** Chỉ có khi admin gọi GET /admin/packages: số lượt đăng ký của gói. */
  subscriptionCount?: number;
}

export interface GetPackagesResponse {
  success: boolean;
  data: IPackage[];
}
