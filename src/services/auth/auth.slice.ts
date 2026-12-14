import type IAuth from "@/types/auth";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { removeAccessToken, setAccessToken as setAccessTokenCookie } from "@/lib/token";

interface IAuthState {
  accessToken: string | null;
  emailVerify: string;
  isAuthenticated: boolean;
  userInfo: {
    _id: string;
    email: string;
    role: string;
    isActivated: string;
    userInfor: {
      _id: string;
      fullName: string;
      phoneNumber: string;
      dob: string;
      gender: string;
      address: {
        address: string;
        provinceName: string;
        districtName: string;
        wardName: string;
      }[];
    };
    createdAt: string;
    updatedAt: string;
  };
  role: string;
  staffPermissions: string[];
}

const initialState: IAuthState = {
  accessToken: null,
  emailVerify: "",
  isAuthenticated: false,
  userInfo: {
    _id: "",
    email: "",
    role: "",
    isActivated: "",
    userInfor: {
      _id: "",
      fullName: "",
      phoneNumber: "",
      dob: "",
      gender: "",
      address: [
        {
          address: "",
          provinceName: "",
          districtName: "",
          wardName: "",
        },
      ],
    },
    createdAt: "",
    updatedAt: "",
  },
  role: "",
  staffPermissions: [],
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Chưa bật isAuthenticated: trang login còn phải tải permissions/profile, rồi
    // mới dispatch setIsAuthenticated(true) để GuestRoute không redirect sớm.
    setLogin: (state, { payload }: PayloadAction<IAuth>) => {
      state.accessToken = payload.accessToken;
      state.role = payload.role;
      if (payload.accessToken) {
        setAccessTokenCookie(payload.accessToken);
      }
    },
    /** Access token vừa được refresh: đồng bộ lại state, giữ nguyên phiên đăng nhập */
    setAccessToken: (state, { payload }: PayloadAction<string>) => {
      state.accessToken = payload;
      state.isAuthenticated = true;
    },
    setLogout: () => {
      removeAccessToken();
      // Reset toàn bộ (gồm staffPermissions, emailVerify) để không lộ dữ liệu user cũ
      return initialState;
    },
    setEmailVerify(state, action) {
      state.emailVerify = action.payload;
    },
    setIsAuthenticated(state, action) {
      state.isAuthenticated = action.payload;
    },
    setRole(state, action) {
      state.role = action.payload;
    },
    setUserInfo(state, action) {
      state.userInfo = action.payload;
    },
    setPermission(state, action){
      state.staffPermissions = action.payload
    }
  },
});

export const {
  setLogin,
  setAccessToken,
  setLogout,
  setEmailVerify,
  setIsAuthenticated,
  setUserInfo,
  setRole,
  setPermission
} = authSlice.actions;

export default authSlice.reducer;
