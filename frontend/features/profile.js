import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  value: {},
};

export const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setprofile: (state, action) => {
      state.value = action.payload;
    },
  },
});

export const { setprofile } = profileSlice.actions;

export default profileSlice.reducer;
