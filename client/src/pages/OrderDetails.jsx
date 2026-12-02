
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios";

function OrderDetails() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await API.get(`/orders/${orderId}`);
        setOrder(response.data.order);
      } catch (error) {
        console.error("Failed to fetch order:", error);
        setError("Unable to load order details.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-main-bg flex justify-center items-center">
        <p className="text-main-text">Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-main-bg flex justify-center items-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-main-bg flex flex-col justify-center items-center gap-4">
        <p className="text-main-text text-lg">Order not found.</p>
        <Link to="/summary" className="text-blue-500 hover:underline">
          Back to Purchase History
        </Link>
      </div>
    );
  }

  const statusStyles = {
    placed: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    processing: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
    shipped: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    delivered: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    cancelled: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  };

  const statusClass =
    statusStyles[order.orderStatus] ||
    "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200";

  return (
    <div className="min-h-screen bg-main-bg py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            {/* <Link
              to="/summary"
              className="text-sm text-blue-500 hover:underline"
            >
              ← Back to Purchase History
            </Link> */}

            <h1 className="text-2xl sm:text-3xl font-bold text-main-text mt-3">
              Order Details
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Placed on {new Date(order.createdAt).toDateString()}
            </p>
          </div>

          <span
            className={`w-fit px-4 py-2 rounded-full text-sm font-semibold capitalize ${statusClass}`}
          >
            {order.orderStatus}
          </span>
        </div>

        {/* Order ID */}
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-6">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
            ORDER ID
          </p>
          <p className="text-sm font-medium text-main-text break-all">
            {order._id}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Section */}
          <div className="lg:col-span-2 space-y-6">

            {/* Ordered Products */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="text-lg font-semibold text-main-text mb-4">
                Ordered Items ({order.items.length})
              </h2>

              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={item._id || item.product || index}
                    className="flex flex-col sm:flex-row gap-4 border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="w-full sm:w-28 h-28 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain p-2"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-center">
                      <h3 className="font-semibold text-main-text text-base">
                        {item.name}
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Quantity: {item.quantity}
                      </p>

                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Price per item: ₹{item.price}
                      </p>

                      <p className="font-semibold text-main-text mt-2">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="text-lg font-semibold text-main-text mb-4">
                Delivery Address
              </h2>

              <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
                <p className="font-semibold text-main-text">
                  {order.shippingAddress.fullName}
                </p>

                <p>{order.shippingAddress.addressLine}</p>

                <p>
                  {order.shippingAddress.city},{" "}
                  {order.shippingAddress.state} -{" "}
                  {order.shippingAddress.postalCode}
                </p>

                <p>{order.shippingAddress.country}</p>

                <p className="pt-2">
                  <span className="font-medium">Phone: </span>
                  {order.shippingAddress.phone}
                </p>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="text-lg font-semibold text-main-text mb-4">
                Payment Information
              </h2>

              <div className="flex flex-col sm:flex-row sm:justify-between gap-3 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Payment Method
                  </p>
                  <p className="font-medium text-main-text mt-1">
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Online Payment"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Payment Status
                  </p>
                  <p className="font-medium text-main-text capitalize mt-1">
                    {order.paymentStatus}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Price Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 sticky top-6">
              <h2 className="text-lg font-semibold text-main-text mb-5">
                Price Summary
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal}</span>
                </div>

                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Shipping Fee</span>
                  <span>₹{order.shippingFee}</span>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex justify-between font-bold text-main-text text-base">
                    <span>Total Amount</span>
                    <span>₹{order.totalAmount}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  ORDER STATUS
                </p>
                <p className="font-semibold text-main-text capitalize mt-1">
                  {order.orderStatus}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetails;
