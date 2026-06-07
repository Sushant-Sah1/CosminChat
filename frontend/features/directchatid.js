import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  value: {},
};

export const directchatidSlice = createSlice({
  name: "directchatid",
  initialState,
  reducers: {
    setdirectchatid: (state, action) => {
      state.value = action.payload;
    },
  },
});

export const { setdirectchatid } = directchatidSlice.actions;

export default directchatidSlice.reducer;
