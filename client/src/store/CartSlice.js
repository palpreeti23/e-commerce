
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../api/axios";

const getProductId = (product) =>
  String(product?._id || product?.id || "");

const getStoredData = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const saveBuyNow = (product) => {
  localStorage.setItem("buyNowItem", JSON.stringify(product));
};

export const placeOrder = createAsyncThunk(
  "cart/placeOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await API.post("/orders", orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to place order!"
      );
    }
  }
);

const initialState = {
  products: [],
  orders: getStoredData("orders", []),
  buyNow: getStoredData("buyNowItem", null),
  payment: getStoredData("payment", null),

  orderLoading: false,
  orderError: null,
  currentOrder: null,
};

const CartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    // Always replace the Redux cart with the latest backend cart.
    setCart: (state, action) => {
      state.products = Array.isArray(action.payload)
        ? action.payload
        : [];
    },

    // Use only if you need to update the Redux cart locally.
    addToCart: (state, action) => {
      const product = action.payload;
      const id = getProductId(product);

      if (!id) return;

      const existingItem = state.products.find(
        (item) => getProductId(item) === id
      );

      if (existingItem) {
        existingItem.quantity = (Number(existingItem.quantity) || 1) + 1;
      } else {
        state.products.push({ ...product, quantity: 1 });
      }
    },

    removeFromCart: (state, action) => {
      const id = String(action.payload);

      state.products = state.products.filter(
        (item) => getProductId(item) !== id
      );
    },

    increaseQuantity: (state, action) => {
      const id = String(action.payload);

      const item = state.products.find(
        (product) => getProductId(product) === id
      );

      if (item) {
        item.quantity = (Number(item.quantity) || 1) + 1;
      }
    },

    decreaseQuantity: (state, action) => {
      const id = String(action.payload);

      const item = state.products.find(
        (product) => getProductId(product) === id
      );

      if (item && Number(item.quantity) > 1) {
        item.quantity -= 1;
      }
    },

    clearCart: (state) => {
      state.products = [];
    },

    setBuyNow: (state, action) => {
      state.buyNow = {
        ...action.payload,
        quantity: 1,
      };

      saveBuyNow(state.buyNow);
    },

    increaseQntInBuy: (state) => {
      if (state.buyNow) {
        state.buyNow.quantity += 1;
        saveBuyNow(state.buyNow);
      }
    },

    decreaseQntInBuy: (state) => {
      if (state.buyNow && state.buyNow.quantity > 1) {
        state.buyNow.quantity -= 1;
        saveBuyNow(state.buyNow);
      }
    },

    removeBuyNow: (state) => {
      state.buyNow = null;
      saveBuyNow(null);
    },

    setPayment: (state, action) => {
      state.payment = action.payload;
      localStorage.setItem("payment", JSON.stringify(action.payload));
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.orderLoading = true;
        state.orderError = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.orderLoading = false;
        state.currentOrder = action.payload?.order || null;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.orderLoading = false;
        state.orderError = action.payload || "Failed to place order!";
      });
  },
});

export const {
  setCart,
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  setBuyNow,
  removeBuyNow,
  increaseQntInBuy,
  decreaseQntInBuy,
  setPayment,
} = CartSlice.actions;

export default CartSlice.reducer;
