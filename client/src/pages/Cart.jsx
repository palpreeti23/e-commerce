import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  FiArrowRight,
  FiCheckCircle,
  FiLock,
  FiShoppingBag,
  FiShoppingCart,
  FiTrash2,
} from "react-icons/fi";

import CartComponent from "../components/Cart";
import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  setCart,
} from "../store/CartSlice";

import API from "../api/axios";
import { showAlert } from "../store/Alert";

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItem = useSelector((state) => state.cart.products || []);

  const [selectedIds, setSelectedIds] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);

  const productId = (item) =>
  String(item?._id || item?.id || "");

  // Fetch the latest cart from MongoDB.
  useEffect(() => {
    let isMounted = true;

    const fetchCart = async () => {
      try {
        const response = await API.get("/users/cart");

        const backendCart = (response.data.cart || [])
          .filter((entry) => entry.product)
          .map(({ product, quantity }) => ({
            ...product,
            quantity,
          }));

        if (isMounted) {
          dispatch(setCart(backendCart));
          setSelectedIds([]);
        }
      } catch (error) {
        console.error(
          "Failed to fetch cart:",
          error.response?.data || error
        );

        if (isMounted) {
          dispatch(
            showAlert({
              message:
                error.response?.data?.message ||
                "Unable to refresh your cart.",
              type: "error",
            })
          );
        }
      } finally {
        if (isMounted) setCartLoading(false);
      }
    };

    fetchCart();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const calculatePrice = (item) => {
    const price = Number(item.price) || 0;
    const discount = Number(item.discount) || 0;

    return Math.round(price - (price * discount) / 100);
  };

  const selectedItems = useMemo(
    () =>
      cartItem.filter((item) =>
        selectedIds.includes(productId(item))
      ),
    [cartItem, selectedIds]
  );

  const allSelected =
    cartItem.length > 0 &&
    cartItem.every((item) =>
      selectedIds.includes(productId(item))
    );

  const selectedSubtotal = selectedItems.reduce(
    (sum, item) =>
      sum + calculatePrice(item) * (Number(item.quantity) || 1),
    0
  );

  const selectedQuantity = selectedItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const cartSubtotal = cartItem.reduce(
    (sum, item) =>
      sum + calculatePrice(item) * (Number(item.quantity) || 1),
    0
  );

  const totalItems = cartItem.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const toggleSelection = (id) => {
    const normalizedId = String(id);

    setSelectedIds((previous) =>
      previous.includes(normalizedId)
        ? previous.filter((item) => item !== normalizedId)
        : [...previous, normalizedId]
    );
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cartItem.map(productId));
    }
  };
const handleQuantityChange = async (item, change) => {
  const id = productId(item);

  if (!id) return;

  const currentQuantity = Number(item.quantity) || 1;
  const nextQuantity = currentQuantity + change;

  if (nextQuantity < 1) return;

  if (item.stock != null && nextQuantity > Number(item.stock)) {
    dispatch(
      showAlert({
        message: `Only ${item.stock} units are available.`,
        type: "error",
      })
    );
    return;
  }

  try {
    await API.patch(`/users/cart/product/${id}`, {
      quantity: nextQuantity,
    });

    if (change > 0) {
      dispatch(increaseQuantity(id));
    } else {
      dispatch(decreaseQuantity(id));
    }
  } catch (error) {
    console.error(
      "Quantity update error:",
      error.response?.status,
      error.response?.data || error
    );

    dispatch(
      showAlert({
        message:
          error.response?.data?.message ||
          "Unable to update product quantity.",
        type: "error",
      })
    );
  }
};

const handleRemove = async (id) => {
  if (!id) return;

  try {
    await API.delete(`/users/cart/product/${id}`);

    dispatch(removeFromCart(id));

    setSelectedIds((previous) =>
      previous.filter((item) => item !== String(id))
    );

    dispatch(
      showAlert({
        message: "Product removed from your cart.",
        type: "success",
      })
    );
  } catch (error) {
    console.error(
      "Remove cart item error:",
      error.response?.status,
      error.response?.data || error
    );

    dispatch(
      showAlert({
        message:
          error.response?.data?.message ||
          "Unable to remove product.",
        type: "error",
      })
    );
  }
};

  const buySelected = () => {
    if (selectedIds.length === 0) {
      dispatch(
        showAlert({
          message: "Please select at least one product.",
          type: "error",
        })
      );
      return;
    }

    navigate("/order", {
      state: {
        checkoutType: "selected",
        selectedProductIds: selectedIds,
      },
    });
  };

  const buyAll = () => {
    if (cartItem.length === 0) return;

    navigate("/order", {
      state: {
        checkoutType: "cart",
      },
    });
  };

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-500 mt-4 text-sm">
            Loading your cart...
          </p>
        </div>
      </div>
    );
  }

  if (!cartItem.length) {
    return (
      <div className="min-h-[75vh] bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-8 sm:p-10 text-center shadow-sm">
          <div className="w-20 h-20 rounded-full bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center mx-auto">
            <FiShoppingCart
              size={34}
              className="text-orange-500"
            />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-6">
            Your cart is empty
          </h2>

          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 leading-6">
            Looks like you haven't added anything to your cart yet.
            Explore our collection and find something you love.
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-7 inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-xl font-semibold transition"
          >
            <FiShoppingBag />
            Start Shopping
            <FiArrowRight />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Page heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            {/* <p className="text-sm font-semibold text-orange-500 uppercase tracking-wider">
              Your Shopping Bag
            </p> */}

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mt-2 text-left">
              Shopping Cart
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Review your items before proceeding to checkout.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 px-4 py-2.5 rounded-xl">
            <FiShoppingCart className="text-orange-500" />
            <span>
              <strong className="text-gray-900 dark:text-white">
                {totalItems}
              </strong>{" "}
              items in your cart
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl px-4 sm:px-5 py-4">
              <label className="flex items-center gap-3 cursor-pointer text-sm font-semibold text-gray-800 dark:text-gray-200">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 accent-orange-500 cursor-pointer"
                />
                Select all products
              </label>

              <span className="text-xs sm:text-sm text-gray-500">
                {selectedIds.length} selected
              </span>
            </div>

            {cartItem.map((item) => (
              <CartComponent
                key={productId(item)}
                item={item}
                selected={selectedIds.includes(productId(item))}
                onSelect={toggleSelection}
                onQuantityChange={handleQuantityChange}
                onRemove={handleRemove}
              />
            ))}
          </div>

          {/* Order summary */}
          <aside className="lg:sticky lg:top-6">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 sm:px-6 py-5 border-b border-gray-100 dark:border-gray-800">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Order Summary
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Your selected items and total
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between gap-4 text-gray-500">
                    <span>All cart items ({totalItems})</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ₹{cartSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 text-gray-500">
                    <span>Selected items ({selectedQuantity})</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      ₹{selectedSubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 dark:border-gray-700 my-5" />

                <div className="flex justify-between items-center gap-3">
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    Selected subtotal
                  </span>

                  <span className="text-2xl font-bold text-orange-500">
                    ₹{selectedSubtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  Shipping and other applicable charges are calculated at checkout.
                </p>

                <button
                  onClick={buySelected}
                  disabled={selectedIds.length === 0}
                  className="w-full mt-6 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white py-3.5 rounded-xl font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Proceed with selected
                  <FiArrowRight />
                </button>

                <button
                  onClick={buyAll}
                  className="w-full mt-3 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:border-orange-500 hover:text-orange-500 py-3.5 rounded-xl font-semibold transition"
                >
                  Buy all items
                </button>

                <div className="mt-6 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-100 dark:border-green-500/20 p-4">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold text-sm">
                    <FiLock />
                    Secure Checkout
                  </div>

                  <p className="text-xs text-green-700/80 dark:text-green-400/80 mt-2 leading-5">
                    Your checkout is protected. Choose Cash on Delivery or online payment through Razorpay.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-5">
                  <FiCheckCircle className="text-green-500" />
                  <span>Prices shown include product discounts</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate("/")}
              className="w-full mt-4 text-sm text-gray-500 hover:text-orange-500 font-medium transition"
            >
              Continue shopping
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Cart;