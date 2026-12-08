import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface UserState {
  uid: string | null;
  email: string | null;
  loading: boolean;
}

const initialState: UserState = { uid: null, email: null, loading: true };

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<{ uid: string; email: string | null }>) {
      state.uid = action.payload.uid;
      state.email = action.payload.email;
      state.loading = false;
    },
    clearUser(state) {
      state.uid = null;
      state.email = null;
      state.loading = false;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;