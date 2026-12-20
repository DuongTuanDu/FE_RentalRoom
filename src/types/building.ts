// interface mô tả một building đơn lẻ
export interface IBuilding {
  _id: string;
  name: string;
  address: string;
  landlordId: {
    _id: string;
    email: string;
    userInfo: {
      _id: string;
      fullName: string;
      phoneNumber: string;
    };
  };
  description?: string;
  eIndexType: "byNumber" | "byPerson" | "included";
  ePrice: number;
  wIndexType: "byNumber" | "byPerson" | "included";
  wPrice: number;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

// interface cho response chung của API getBuildings
export interface IBuildingResponse {
  data: IBuilding[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateBuildingRequest {
  name: string;
  address: string;
  eIndexType: "byNumber" | "byPerson" | "included";
  ePrice: number;
  wIndexType: "byNumber" | "byPerson" | "included";
  wPrice: number;
  description?: string;
}

export interface CreateQuickBuildingRequest {
  name: string;
  address: string;
  floors: {
    count: number;
    startLevel: number;
    description?: string;
  };
  rooms: {
    perFloor: number;
    seqStart: number;
    defaults: {
      area: number;
      price: number;
      maxTenants: number;
      status: "available" | "rented" | "maintenance";
      description?: string;
      eStart: number;
      wStart: number;
    };
  };
  wIndexType: "byNumber" | "byPerson" | "included";
  wPrice: number;
  eIndexType: "byNumber" | "byPerson" | "included";
  ePrice: number;
  dryRun?: boolean;
}

export interface CreateBuildingResponse {
  success: boolean;
  data: IBuilding;
  message: string;
}

export interface IImportExcelRequest {
  file: File;
  parts?: "auto" | string; 
  onDupFloor?: "skip" | "error";
  onDupRoom?: "skip" | "error";
}

export interface IImportExcelResponse {
  message: string;
  results?: {
    buildingsCreated: number;
    floorsCreated: number;
    roomsCreated: number;
  }
}

/** Wizard thiết lập tòa trọ: POST /landlords/buildings/setup-wizard (chỉ chủ trọ) */
export type SetupWizardRoomTemplate =
  | "{floor}{seq:02}"
  | "{block}{floor}{seq:02}"
  | "{floor}.{seq:02}"
  | "P{floor}{seq:02}";

export type SetupWizardServiceName =
  | "internet"
  | "parking"
  | "cleaning"
  | "security";

export interface SetupWizardService {
  name: SetupWizardServiceName;
  label?: string;
  chargeType: "perRoom" | "perPerson" | "included";
  fee: number;
}

export interface SetupWizardRequest {
  name: string;
  address: string;
  ePrice: number;
  wIndexType: "byNumber" | "byPerson";
  wPrice: number;
  floors: { count: number; startLevel: number };
  rooms: {
    perFloor: number;
    roomNumberTemplate: SetupWizardRoomTemplate;
    block?: string;
    defaults: { price: number; area?: number; maxTenants: number };
  };
  services: SetupWizardService[];
  dryRun?: boolean;
}

export interface SetupWizardPreviewResponse {
  dryRun: true;
  preview: {
    floors: { level: number; roomNumbers: string[] }[];
    totalFloors: number;
    totalRooms: number;
  };
}

export interface SetupWizardCreateResponse {
  message: string;
  data: {
    buildingId: string;
    buildingName: string;
    floorsCreated: number;
    roomsCreated: number;
    servicesCreated: number;
  };
}
