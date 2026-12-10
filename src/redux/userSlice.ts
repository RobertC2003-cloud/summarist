import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type Plan = "basic" | "premium" | "premium-plus";

interface UserState {
  uid: string | null;
  email: string | null;
  plan: Plan;
  loading: boolean;
}

const initialState: UserState = {
  uid: null,
  email: null,
  plan: "basic",
  loading: true,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<{ uid: string; email: string | null }>) {
      state.uid = action.payload.uid;
      state.email = action.payload.email;
      state.loading = false;
    },
    setPlan(state, action: PayloadAction<Plan>) {
      state.plan = action.payload;
    },
    clearUser(state) {
      state.uid = null;
      state.email = null;
      state.plan = "basic";
      state.loading = false;
    },
  },
});

export const { setUser, setPlan, clearUser } = userSlice.actions;
export default userSlice.reducer;