
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

import {
  FaCheckCircle,
  FaCreditCard,
  FaMoneyBillWave,
  FaUser,
  FaMapMarkerAlt,
  FaShoppingBag,
  FaTruck,
  FaShieldAlt,
} from "react-icons/fa";

import {
  increaseQntInBuy,
  decreaseQntInBuy,
  removeBuyNow,
  setPayment,
  placeOrder,
  setCart,
} from "../store/CartSlice";

import API from "../api/axios";
import { showAlert } from "../store/Alert";

// Load Razorpay Checkout
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(true), {
        once: true,
      });

      existingScript.addEventListener("error", () => resolve(false), {
        once: true,
      });

      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Order() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { address, user } = useSelector((state) => state.user);

  const {
    buyNow,
    products: cartProducts = [],
    orderLoading,
  } = useSelector((state) => state.cart);

  const selectedMethod = useSelector((state) => state.cart.payment);

  const [isPaymentStarting, setIsPaymentStarting] = useState(false);

  const [selectedAddressId, setSelectedAddressId] = useState(
    address?.[0]?._id || ""
  );

  // Identify checkout type.
  const checkoutType =
    location.state?.checkoutType || (buyNow ? "buyNow" : null);

  const selectedProductIds = (
    location.state?.selectedProductIds || []
  ).map(String);

  const getProductId = (item) =>
    String(item?._id || item?.id || "");

  // Products to display and order.
  const checkoutItems =
    checkoutType === "buyNow"
      ? buyNow
        ? [buyNow]
        : []
      : checkoutType === "selected"
        ? cartProducts.filter((item) =>
          selectedProductIds.includes(getProductId(item))
        )
        : checkoutType === "cart"
          ? cartProducts
          : [];

  // Payment method.
  const activePaymentMethod =
    selectedMethod === "cod" ? "cod" : "online";

  // Convert old payment selections to Online Payment.
  useEffect(() => {
    if (selectedMethod !== "online" && selectedMethod !== "cod") {
      dispatch(setPayment("online"));
    }
  }, [selectedMethod, dispatch]);

  // Update selected address when saved addresses load.
  useEffect(() => {
    if (!address?.some((item) => item._id === selectedAddressId)) {
      setSelectedAddressId(address?.[0]?._id || "");
    }
  }, [address, selectedAddressId]);

  // Calculate discounted product price.
  const calculateItemPrice = (item) => {
    const price = Number(item?.price) || 0;
    const discount = Number(item?.discount) || 0;

    return Math.round(price - (price * discount) / 100);
  };

  // Calculate checkout totals.
  const subtotal = checkoutItems.reduce((total, item) => {
    const price = calculateItemPrice(item);
    const quantity = Number(item?.quantity) || 1;

    return total + price * quantity;
  }, 0);

  const totalQuantity = checkoutItems.reduce(
    (total, item) => total + (Number(item?.quantity) || 1),
    0
  );

  const deliveryCharge = 40;
  const totalPayable = subtotal + deliveryCharge;

  const date = new Date().toDateString();

  // Selected saved address.
  const addresses = address?.find(
    (item) => item._id === selectedAddressId
  );

  const shippingAddress = addresses
    ? {
      fullName: addresses.name,
      phone: user?.phone,
      addressLine: addresses.area,
      city: addresses.city,
      state: addresses.state,
      postalCode: addresses.pin,
      country: "India",
    }
    : null;

  // Refresh cart from backend after successful checkout.
  const refreshCart = async () => {
    try {
      const response = await API.get("/users/cart");

      const backendCart = (response.data.cart || [])
        .filter((entry) => entry.product)
        .map(({ product, quantity }) => ({
          ...product,
          quantity,
        }));

      dispatch(setCart(backendCart));
    } catch (error) {
      console.error("Unable to refresh cart:", error);
    }
  };

  // Clean up after successful order.
  const handleOrderSuccess = async (message) => {
    if (checkoutType === "buyNow") {
      dispatch(removeBuyNow());
    } else {
      await refreshCart();
    }

    dispatch(
      showAlert({
        message,
        type: "success",
      })
    );

    navigate("/summary");
  };

  // Remove Buy Now product.
  const deleteBuyNow = () => {
    dispatch(removeBuyNow());
    navigate("/cart");
  };

  // Payment options.
  const paymentMethod = [
    {
      id: "online",
      name: "Online Payment",
      description:
        "UPI, PhonePe, cards, net banking and more via Razorpay",
      icon: <FaCreditCard size={23} className="text-orange-500" />,
      accent: "bg-orange-50 dark:bg-orange-900/20",
    },
    {
      id: "cod",
      name: "Cash on Delivery",
      description: "Pay when your order arrives",
      icon: (
        <FaMoneyBillWave size={24} className="text-green-600" />
      ),
      accent: "bg-green-50 dark:bg-green-900/20",
    },
  ];

  // Prepare order data for backend.
  const getOrderData = () => {
    const commonData = {
      shippingAddress,
      paymentMethod: activePaymentMethod,
    };

    if (checkoutType === "buyNow") {
      return {
        ...commonData,
        checkoutType: "buyNow",
        productId: buyNow?._id || buyNow?.id,
        quantity: Number(buyNow?.quantity) || 1,
      };
    }

    if (checkoutType === "selected") {
      return {
        ...commonData,
        checkoutType: "selected",
        selectedProductIds,
      };
    }

    return {
      ...commonData,
      checkoutType: "cart",
    };
  };

  // Start Razorpay payment.
  const handlePay = async () => {
    if (isPaymentStarting || orderLoading) return;

    try {
      setIsPaymentStarting(true);

      const isLoaded = await loadRazorpay();

      if (!isLoaded) {
        throw new Error(
          "Unable to load payment gateway. Please try again."
        );
      }

      // Create order on backend.
      const result = await dispatch(
        placeOrder(getOrderData())
      ).unwrap();

      if (!result.razorpayKeyId || !result.razorpayOrderId) {
        throw new Error("Unable to create Razorpay order!");
      }

      const options = {
        key: result.razorpayKeyId,
        amount: result.amount,
        currency: result.currency,
        name: "Preetify",
        description: "Purchase from Preetify",
        order_id: result.razorpayOrderId,

        prefill: {
          name: shippingAddress.fullName,
          contact: shippingAddress.phone,
          email: user?.email || "",
        },

        theme: {
          color: "#f97316",
        },

        handler: async (response) => {
          try {
            // Verify payment on backend.
            const verification = await API.post(
              "/orders/verify-payment",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (verification.data.success) {
              await handleOrderSuccess(
                "Payment successful! Your order has been placed."
              );
            } else {
              throw new Error(
                verification.data.message ||
                "Payment verification failed."
              );
            }
          } catch (error) {
            console.error("Payment verification error:", error);

            dispatch(
              showAlert({
                message:
                  error.response?.data?.message ||
                  error.message ||
                  "Payment verification failed. Please contact support.",
                type: "error",
              })
            );
          } finally {
            setIsPaymentStarting(false);
          }
        },

        modal: {
          ondismiss: () => {
            setIsPaymentStarting(false);

            dispatch(
              showAlert({
                message:
                  "Payment was cancelled. You can try again.",
                type: "error",
              })
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Payment error:", error);

      dispatch(
        showAlert({
          message:
            error.message ||
            "Unable to start payment. Please try again.",
          type: "error",
        })
      );

      setIsPaymentStarting(false);
    }
  };

  // Place COD order or open Razorpay.
  const orderPlace = async () => {
    if (!shippingAddress || !shippingAddress.phone) {
      dispatch(
        showAlert({
          message:
            "Please select a valid delivery address and add your phone number!",
          type: "error",
        })
      );
      return;
    }

    if (!checkoutItems.length) {
      dispatch(
        showAlert({
          message: "No products available for checkout.",
          type: "error",
        })
      );
      return;
    }

    // Online payment.
    if (activePaymentMethod === "online") {
      await handlePay();
      return;
    }

    // COD order.
    try {
      await dispatch(placeOrder(getOrderData())).unwrap();

      await handleOrderSuccess("Order placed successfully!");
    } catch (error) {
      console.error("Order placement error:", error);

      dispatch(
        showAlert({
          message:
            error?.message || error || "Failed to place order!",
          type: "error",
        })
      );
    }
  };

  // No product selected.
  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen bg-main-bg flex flex-col justify-center items-center gap-4 px-4 text-main-text">
        <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center">
          <FaShoppingBag className="text-orange-500 text-3xl" />
        </div>

        <h2 className="text-xl font-semibold">
          No product selected for checkout
        </h2>

        <p className="text-sm text-gray-500 text-center">
          Please select a product before proceeding to checkout.
        </p>

        <button
          onClick={() => navigate("/cart")}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition"
        >
          Go to Cart
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-main-bg px-4 py-8 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">

        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-main-text">
            Complete your order
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Review your details and proceed with your purchase.
          </p>
        </div>

        {/* Checkout Progress */}
        <div className="flex items-center gap-3 mb-8 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm">
              <FaCheckCircle />
            </span>

            <span className="text-sm font-semibold text-main-text">
              Details
            </span>
          </div>

          <div className="h-px flex-1 bg-gray-300 dark:bg-gray-700" />

          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm">
              2
            </span>

            <span className="text-sm font-semibold text-main-text">
              Payment
            </span>
          </div>

          <div className="h-px flex-1 bg-gray-300 dark:bg-gray-700" />

          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 flex items-center justify-center text-sm">
              3
            </span>

            <span className="text-sm text-gray-500 dark:text-gray-400">
              Confirmation
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* LEFT SECTION */}
          <div className="lg:col-span-2 space-y-6">

            {/* Login Details */}
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="p-5 md:p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-600 flex items-center justify-center">
                      <FaUser />
                    </div>

                    <div>
                      <h2 className="font-semibold text-main-text text-left">
                        Login Details
                      </h2>

                      <p className="text-xs text-gray-500">
                        Your account information
                      </p>
                    </div>
                  </div>

                  <FaCheckCircle className="text-green-500 text-xl" />
                </div>

                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
                  <p className="font-semibold text-main-text">
                    {user?.name || user?.fullName || "Customer"}
                  </p>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {user?.email}
                  </p>
                </div>
              </div>
            </section>

            {/* Delivery Address */}
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="p-5 md:p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 text-orange-500 flex items-center justify-center">
                      <FaMapMarkerAlt />
                    </div>

                    <div>
                      <h2 className="font-semibold text-main-text text-left">
                        Delivery Address
                      </h2>

                      <p className="text-xs text-gray-500">
                        Select where you want your order delivered
                      </p>
                    </div>
                  </div>

                  {shippingAddress && (
                    <FaCheckCircle className="text-green-500 text-xl" />
                  )}
                </div>

                <div className="space-y-3">
                  {address?.length > 0 ? (
                    address.map((item) => {
                      const isSelected =
                        selectedAddressId === item._id;

                      return (
                        <label
                          key={item._id}
                          className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${isSelected
                              ? "border-orange-500 bg-orange-50/60 dark:bg-orange-900/10"
                              : "border-gray-200 dark:border-gray-700 hover:border-orange-300"
                            }`}
                        >
                          <input
                            type="radio"
                            name="deliveryAddress"
                            value={item._id}
                            checked={isSelected}
                            onChange={() =>
                              setSelectedAddressId(item._id)
                            }
                            className="mt-1 accent-orange-500"
                          />

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-main-text">
                                {item.name}
                              </p>

                              {isSelected && (
                                <span className="text-xs bg-orange-100 dark:bg-orange-900/40 text-orange-600 px-2 py-1 rounded-full">
                                  Selected
                                </span>
                              )}
                            </div>

                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                              {item.area}, {item.city}, {item.state},{" "}
                              {item.pin}
                            </p>
                          </div>

                          <FaMapMarkerAlt
                            className={
                              isSelected
                                ? "text-orange-500 mt-1"
                                : "text-gray-400 mt-1"
                            }
                          />
                        </label>
                      );
                    })
                  ) : (
                    <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-6 text-center">
                      <FaMapMarkerAlt className="text-2xl text-gray-400 mx-auto mb-3" />

                      <p className="text-sm text-red-500">
                        No saved addresses. Please add one from your Profile.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Order Summary */}
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                    <FaShoppingBag />
                  </div>

                  <div>
                    <h2 className="font-semibold text-main-text">
                      Order Summary
                    </h2>

                    <p className="text-xs text-gray-500">
                      {totalQuantity} {totalQuantity === 1 ? "item" : "items"} in your order
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  {checkoutItems.map((item) => {
                    const itemId = getProductId(item);
                    const itemPrice = calculateItemPrice(item);
                    const quantity = Number(item.quantity) || 1;

                    return (
                      <div
                        key={itemId}
                        className="flex flex-col sm:flex-row gap-5 border-b border-gray-100 dark:border-gray-700 last:border-0 pb-5 last:pb-0"
                      >
                        <div className="w-full sm:w-32 h-32 bg-gray-50 dark:bg-gray-900/50 rounded-xl flex items-center justify-center p-3 shrink-0">
                          <img
                            className="w-full h-full object-contain"
                            src={item.image}
                            alt={item.name}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-main-text text-lg">
                            {item.name}
                          </h3>

                          <p className="text-lg font-bold text-orange-500 mt-2">
                            ₹{itemPrice.toLocaleString("en-IN")}
                          </p>

                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                            Seller: INTERNATIONALSELLER
                          </p>

                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Delivery By - {date}
                          </p>

                          <div className="flex items-center justify-between sm:justify-center gap-4 mt-4">
                            {checkoutType === "buyNow" ? (
                              <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatch(decreaseQntInBuy())
                                  }
                                  disabled={quantity <= 1}
                                  className="w-10 h-9 text-main-text hover:bg-gray-100 dark:hover:bg-gray-700 font-semibold transition disabled:opacity-40"
                                >
                                  -
                                </button>

                                <span className="w-10 text-center text-sm font-semibold text-main-text">
                                  {quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatch(increaseQntInBuy())
                                  }
                                  disabled={quantity >= (Number(item.stock) || 1)}
                                  className="w-10 h-9 text-main-text hover:bg-gray-100 dark:hover:bg-gray-700 font-semibold transition disabled:opacity-40"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <span className="text-sm font-medium text-main-text bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg text-center flex items-center justify-center sm:mx-auto">
                                Quantity: {quantity}
                              </span>
                            )}

                            {checkoutType === "buyNow" && (
                              <button
                                type="button"
                                onClick={deleteBuyNow}
                                className="text-sm font-semibold text-red-500 hover:text-red-600 transition"
                              >
                                Remove item
                              </button>
                            )}
                          </div>

                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                            Item total:{" "}
                            <span className="font-semibold text-main-text">
                              ₹{(itemPrice * quantity).toLocaleString("en-IN")}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="p-5 md:p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 text-orange-500 flex items-center justify-center">
                    <FaCreditCard />
                  </div>

                  <div>
                    <h2 className="font-semibold text-main-text text-left">
                      Payment Method
                    </h2>

                    <p className="text-xs text-gray-500">
                      Choose how you would like to pay
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {paymentMethod.map((payment) => {
                    const isSelected =
                      activePaymentMethod === payment.id;

                    return (
                      <button
                        type="button"
                        key={payment.id}
                        onClick={() =>
                          dispatch(setPayment(payment.id))
                        }
                        className={`relative flex items-center gap-4 p-4 rounded-xl border-2 text-left transition ${isSelected
                            ? "border-orange-500 bg-orange-50/60 dark:bg-orange-900/10"
                            : "border-gray-200 dark:border-gray-700 hover:border-orange-300"
                          }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center ${payment.accent}`}
                        >
                          {payment.icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-main-text">
                            {payment.name}
                          </p>

                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {payment.description}
                          </p>
                        </div>

                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected
                              ? "border-orange-500"
                              : "border-gray-300 dark:border-gray-600"
                            }`}
                        >
                          {isSelected && (
                            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                          )}
                        </span>

                        {isSelected && (
                          <span className="absolute top-2 right-2 text-orange-500 text-xs">
                            <FaCheckCircle />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-start gap-2 mt-5 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                  <FaCheckCircle className="text-green-600 mt-0.5 shrink-0" />

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Online payments are securely processed through Razorpay.
                    You can choose from the available payment methods there.
                  </p>
                </div>
              </div>
            </section>

            {/* Place Order Button - Desktop */}
            <div className="hidden lg:block">
              <button
                onClick={orderPlace}
                disabled={orderLoading || isPaymentStarting}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 rounded-xl shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPaymentStarting
                  ? "Opening Razorpay..."
                  : orderLoading
                    ? "Placing Order..."
                    : activePaymentMethod === "cod"
                      ? "Place Order"
                      : `Pay ₹${totalPayable.toLocaleString("en-IN")}`}
              </button>
            </div>
          </div>

          {/* RIGHT SECTION - PRICE DETAILS */}
          <aside className="lg:sticky lg:top-6">
            <div className="bg-white dark:bg-gray-700 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="p-5 md:p-6">
                <h2 className="text-lg font-bold text-main-text">
                  Price Details
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Price breakdown for your order
                </p>

                <div className="mt-6 space-y-4 text-sm">
                  <div className="flex justify-between gap-3 text-gray-500 dark:text-gray-400">
                    <span>
                      Price ({totalQuantity} {totalQuantity === 1 ? "item" : "items"})
                    </span>

                    <span className="font-medium text-main-text">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-gray-500 dark:text-gray-400">
                    <span>Delivery Charge</span>

                    <span className="font-medium text-main-text">
                      ₹{deliveryCharge}
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-300 dark:border-gray-600 my-5" />

                <div className="flex justify-between items-center gap-3">
                  <span className="font-semibold text-main-text">
                    Total Payable
                  </span>

                  <span className="text-2xl font-bold text-orange-500">
                    ₹{totalPayable.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="mt-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/10">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-500">
                    <FaShieldAlt />

                    <span className="text-sm font-semibold">
                      Safe and Secure Checkout
                    </span>
                  </div>

                  <p className="text-xs text-green-700/80 dark:text-green-500/80 mt-2 leading-relaxed">
                    Your order and payment information are protected.
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <FaTruck className="text-orange-500" />
                  Delivery By - {date}
                </div>

                {/* Place Order Button - Mobile */}
                <button
                  onClick={orderPlace}
                  disabled={orderLoading || isPaymentStarting}
                  className="lg:hidden w-full mt-6 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPaymentStarting
                    ? "Opening Razorpay..."
                    : orderLoading
                      ? "Placing Order..."
                      : activePaymentMethod === "cod"
                        ? "Place Order"
                        : `Pay ₹${totalPayable.toLocaleString("en-IN")}`}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Order;
