
import { createSlice } from "@reduxjs/toolkit";

const getProductId = (product) => product._id || product.id;

const WishListSlice = createSlice({
  name: "wishlist",
  initialState: {
    item: JSON.parse(localStorage.getItem("wishlist")) || [],
  },
  reducers: {
    toggleWishList: (state, action) => {
      const product = action.payload;

      const exist = state.item.find(
        (items) => getProductId(items) === getProductId(product)
      );

      if (exist) {
        state.item = state.item.filter(
          (items) => getProductId(items) !== getProductId(product)
        );
      } else {
        state.item.push(product);
      }

      localStorage.setItem("wishlist", JSON.stringify(state.item));
    },
  },
});

export const { toggleWishList } = WishListSlice.actions;
export default WishListSlice.reducer;
