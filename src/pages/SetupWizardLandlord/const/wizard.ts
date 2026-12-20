import type {
  SetupWizardRequest,
  SetupWizardRoomTemplate,
  SetupWizardServiceName,
} from "@/types/building";

/** Giới hạn khớp với backend (BuildingController.setupWizard) */
export const WIZARD_LIMITS = {
  maxFloors: 50,
  maxStartLevel: 100,
  maxRoomsPerFloor: 100,
  maxTotalRooms: 1000,
  maxTenants: 20,
};

export const ROOM_TEMPLATES: {
  value: SetupWizardRoomTemplate;
  title: string;
  example: string;
}[] = [
  { value: "{floor}{seq:02}", title: "Số tầng + số phòng", example: "101, 102, 201..." },
  { value: "{block}{floor}{seq:02}", title: "Có chữ dãy/khu phía trước", example: "A101, A102, A201..." },
  { value: "{floor}.{seq:02}", title: "Có dấu chấm giữa tầng và phòng", example: "1.01, 1.02, 2.01..." },
  { value: "P{floor}{seq:02}", title: "Có chữ P phía trước", example: "P101, P102, P201..." },
];

export const SERVICE_OPTIONS: {
  name: SetupWizardServiceName;
  label: string;
  hint: string;
  defaultFee: number;
  defaultChargeType: ServiceChargeType;
}[] = [
  { name: "internet", label: "Internet / Wifi", hint: "Thường 50.000 - 150.000 đ mỗi phòng", defaultFee: 100000, defaultChargeType: "perRoom" },
  { name: "cleaning", label: "Vệ sinh / Rác", hint: "Thường 20.000 - 50.000 đ mỗi phòng", defaultFee: 30000, defaultChargeType: "perRoom" },
  { name: "parking", label: "Gửi xe", hint: "Thường 50.000 - 150.000 đ mỗi người", defaultFee: 100000, defaultChargeType: "perPerson" },
  { name: "security", label: "An ninh / Bảo vệ", hint: "Có thể để miễn phí (đã gồm trong tiền phòng)", defaultFee: 0, defaultChargeType: "included" },
];

export type ServiceChargeType = "perRoom" | "perPerson" | "included";

export const CHARGE_TYPE_LABELS: Record<ServiceChargeType, string> = {
  perRoom: "Theo phòng",
  perPerson: "Theo người",
  included: "Miễn phí (đã gồm trong tiền phòng)",
};

export const STEPS = [
  { title: "Tòa nhà", description: "Tên, địa chỉ, giá điện nước" },
  { title: "Tầng & phòng", description: "Số tầng, số phòng, cách đặt tên" },
  { title: "Giá phòng", description: "Giá thuê, diện tích, số người" },
  { title: "Dịch vụ", description: "Wifi, rác, gửi xe..." },
  { title: "Xác nhận", description: "Xem lại và tạo" },
];

/** Gợi ý giá nước theo cách tính */
export const WATER_PRICE_SUGGEST = { byNumber: "20000", byPerson: "100000" };

export interface WizardServiceState {
  enabled: boolean;
  chargeType: ServiceChargeType;
  fee: string;
}

/** Mọi ô nhập giữ dạng chuỗi để ô trống không bị hiểu thành 0 */
export interface WizardState {
  name: string;
  address: string;
  ePrice: string;
  wIndexType: "byNumber" | "byPerson";
  wPrice: string;
  floorCount: string;
  startLevel: string;
  perFloor: string;
  template: SetupWizardRoomTemplate;
  block: string;
  price: string;
  area: string;
  maxTenants: string;
  services: Record<SetupWizardServiceName, WizardServiceState>;
}

export const createInitialState = (): WizardState => ({
  name: "",
  address: "",
  ePrice: "3500",
  wIndexType: "byNumber",
  wPrice: WATER_PRICE_SUGGEST.byNumber,
  floorCount: "3",
  startLevel: "1",
  perFloor: "5",
  template: "{floor}{seq:02}",
  block: "A",
  price: "",
  area: "",
  maxTenants: "2",
  services: {
    internet: { enabled: true, chargeType: "perRoom", fee: "100000" },
    cleaning: { enabled: true, chargeType: "perRoom", fee: "30000" },
    parking: { enabled: false, chargeType: "perPerson", fee: "100000" },
    security: { enabled: false, chargeType: "included", fee: "0" },
  },
});

/** Giống renderRoomNumber ở backend (chỉ dùng để xem trước nhanh) */
export const renderRoomNumber = (
  template: SetupWizardRoomTemplate,
  { block, floor, seq }: { block: string; floor: number; seq: number },
) =>
  template
    .replace(/\{block\}/g, block)
    .replace(/\{floor\}/g, String(floor))
    .replace(/\{seq:02\}/g, String(seq).padStart(2, "0"));

const isBlank = (v: string) => v.trim() === "";
const toInt = (v: string) => (isBlank(v) ? NaN : Number(v));

export const numbers = (s: WizardState) => {
  const floorCount = toInt(s.floorCount);
  const perFloor = toInt(s.perFloor);
  const startLevel = toInt(s.startLevel);
  const totalRooms =
    Number.isInteger(floorCount) && Number.isInteger(perFloor)
      ? floorCount * perFloor
      : 0;
  return { floorCount, perFloor, startLevel, totalRooms };
};

export type StepErrors = Partial<Record<string, string>>;

/** Kiểm tra từng bước, trả về lỗi theo tên ô */
export const validateStep = (step: number, s: WizardState): StepErrors => {
  const e: StepErrors = {};
  const money = (v: string) => (isBlank(v) ? NaN : Number(v));

  if (step === 0) {
    if (isBlank(s.name)) e.name = "Vui lòng nhập tên tòa nhà";
    else if (s.name.trim().length > 200) e.name = "Tên tối đa 200 ký tự";
    if (isBlank(s.address)) e.address = "Vui lòng nhập địa chỉ";
    if (!(money(s.ePrice) >= 0)) e.ePrice = "Vui lòng nhập giá điện";
    if (!(money(s.wPrice) >= 0)) e.wPrice = "Vui lòng nhập giá nước";
  }

  if (step === 1) {
    const { floorCount, perFloor, startLevel, totalRooms } = numbers(s);
    if (!Number.isInteger(floorCount) || floorCount < 1 || floorCount > WIZARD_LIMITS.maxFloors)
      e.floorCount = `Nhập số tầng từ 1 đến ${WIZARD_LIMITS.maxFloors}`;
    if (!Number.isInteger(startLevel) || startLevel < 0 || startLevel > WIZARD_LIMITS.maxStartLevel)
      e.startLevel = `Nhập tầng từ 0 đến ${WIZARD_LIMITS.maxStartLevel}`;
    if (!Number.isInteger(perFloor) || perFloor < 1 || perFloor > WIZARD_LIMITS.maxRoomsPerFloor)
      e.perFloor = `Nhập số phòng từ 1 đến ${WIZARD_LIMITS.maxRoomsPerFloor}`;
    if (!e.floorCount && !e.perFloor && totalRooms > WIZARD_LIMITS.maxTotalRooms)
      e.perFloor = `Mỗi lần tạo tối đa ${WIZARD_LIMITS.maxTotalRooms} phòng`;
    if (s.template.includes("{block}") && !/^[A-Za-z0-9]{1,3}$/.test(s.block.trim()))
      e.block = "Nhập 1-3 chữ cái hoặc chữ số, ví dụ A";
  }

  if (step === 2) {
    if (!(money(s.price) > 0)) e.price = "Vui lòng nhập giá thuê";
    if (!isBlank(s.area) && !(Number(s.area) > 0)) e.area = "Diện tích phải lớn hơn 0";
    const mt = toInt(s.maxTenants);
    if (!Number.isInteger(mt) || mt < 1 || mt > WIZARD_LIMITS.maxTenants)
      e.maxTenants = `Nhập từ 1 đến ${WIZARD_LIMITS.maxTenants} người`;
  }

  if (step === 3) {
    for (const opt of SERVICE_OPTIONS) {
      const sv = s.services[opt.name];
      if (sv.enabled && sv.chargeType !== "included" && !(money(sv.fee) >= 0))
        e[`service_${opt.name}`] = "Vui lòng nhập giá";
    }
  }

  return e;
};

export const toRequest = (s: WizardState): SetupWizardRequest => {
  const { floorCount, perFloor, startLevel } = numbers(s);
  return {
    name: s.name.trim(),
    address: s.address.trim(),
    ePrice: Number(s.ePrice),
    wIndexType: s.wIndexType,
    wPrice: Number(s.wPrice),
    floors: { count: floorCount, startLevel },
    rooms: {
      perFloor,
      roomNumberTemplate: s.template,
      ...(s.template.includes("{block}") ? { block: s.block.trim().toUpperCase() } : {}),
      defaults: {
        price: Number(s.price),
        ...(s.area.trim() ? { area: Number(s.area) } : {}),
        maxTenants: Number(s.maxTenants),
      },
    },
    services: SERVICE_OPTIONS.filter((o) => s.services[o.name].enabled).map((o) => {
      const sv = s.services[o.name];
      return {
        name: o.name,
        label: o.label,
        chargeType: sv.chargeType,
        fee: sv.chargeType === "included" ? 0 : Number(sv.fee),
      };
    }),
  };
};

/** Bản nháp giữ trong phiên (lỡ tay rời trang vẫn còn) */
export const DRAFT_KEY = "rental_setup_wizard_draft";
