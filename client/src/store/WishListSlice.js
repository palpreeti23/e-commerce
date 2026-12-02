
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../api/axios";

const getProductId = (product) =>
  String(product?._id || product?.id || "");

export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get("/users/wishlist");
      return response.data.wishlist || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch wishlist"
      );
    }
  }
);

const WishListSlice = createSlice({
  name: "wishlist",

  initialState: {
    item: [],
    status: "idle",
    error: null,
  },

  reducers: {
    setWishlist: (state, action) => {
      state.item = action.payload || [];
    },

    addWishlistItem: (state, action) => {
      const product = action.payload;
      const productId = getProductId(product);

      const exists = state.item.some(
        (item) => getProductId(item) === productId
      );

      if (!exists) {
        state.item.push(product);
      }
    },

    removeWishlistItem: (state, action) => {
      const productId = String(action.payload);

      state.item = state.item.filter(
        (item) => getProductId(item) !== productId
      );
    },

    clearWishlist: (state) => {
      state.item = [];
      state.status = "idle";
      state.error = null;
    },

    resetWishlistStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.item = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Something went wrong";
      });
  },
});

export const {
  setWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
  resetWishlistStatus,
} = WishListSlice.actions;

export default WishListSlice.reducer;
