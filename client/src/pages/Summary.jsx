
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBoxOpen, FaArrowRight, FaShoppingBag } from "react-icons/fa";
import API from "../api/axios";

function Summary() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await API.get("/orders/my-orders");
        setOrders(response.data.orders || []);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
        setError("Unable to load your purchase history.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] dark:bg-gray-950 py-8 md:py-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            {/* <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
              <FaShoppingBag className="text-orange-500 text-lg" />
            </div> */}

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white text-left">
                Purchase History
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Keep track of your orders and purchases.
              </p>
            </div>
          </div>
        </div>

        {/* Orders Container */}
        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

          <div className="px-5 md:px-7 py-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">
                Your Orders
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {orders.length} {orders.length === 1 ? "order" : "orders"} placed
              </p>
            </div>

            <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
              <FaBoxOpen className="text-gray-500 dark:text-gray-300 text-lg" />
            </div>
          </div>

          <div className="p-4 md:p-6">

            {/* Loading */}
            {loading && (
              <div className="py-16 text-center">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Loading your orders...
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="py-12 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty Orders */}
            {!loading && !error && orders.length === 0 && (
              <div className="py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-5">
                  <FaShoppingBag className="text-2xl text-gray-400" />
                </div>

                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  No orders yet
                </h3>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
                  Looks like you haven't made your first purchase. Explore our
                  collection and find something you love.
                </p>

                <Link
                  to="/"
                  className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition"
                >
                  Start Shopping
                  <FaArrowRight size={12} />
                </Link>
              </div>
            )}

            {/* Order List */}
            {!loading && !error && orders.length > 0 && (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden hover:border-gray-200 dark:hover:border-gray-600 hover:shadow-md transition"
                  >
                    {/* Order Header */}
                    <div className="px-4 md:px-5 py-3 bg-gray-50 dark:bg-gray-800/70 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-700">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Order Date
                        </p>
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-1">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Order ID:{" "}
                        <span className="font-medium text-gray-700 dark:text-gray-300">
                          #{order._id?.slice(-8).toUpperCase()}
                        </span>
                      </p>
                    </div>

                    {/* Products */}
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                      {order.items?.map((item, index) => (
                        <Link
                          to={`/order/${order._id}`}
                          key={item._id || item.product || index}
                          className="flex items-center gap-4 p-4 md:p-5 hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition group"
                        >
                          {/* Product Image */}
                          <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl bg-gray-100 dark:bg-gray-800 overflow-hidden flex items-center justify-center">
                            <img
                              className="w-full h-full object-contain p-2"
                              src={item.image}
                              alt={item.name || "Ordered product"}
                            />
                          </div>

                          {/* Product Details */}
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm md:text-base font-semibold text-gray-900 dark:text-white group-hover:text-orange-500 transition line-clamp-2">
                              {item.name}
                            </h3>

                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                              Quantity: {item.quantity}
                            </p>

                            {item.price != null && (
                              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-2">
                                ₹{Number(item.price).toLocaleString("en-IN")}
                              </p>
                            )}
                          </div>

                          {/* View Details */}
                          <div className="shrink-0 flex items-center gap-2 text-gray-400 group-hover:text-orange-500 transition">
                            <span className="hidden sm:inline text-xs font-semibold">
                              View Details
                            </span>
                            <FaArrowRight size={13} />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                <p className="text-center text-xs text-gray-400 dark:text-gray-500 pt-4">
                  You've reached the end of your purchase history.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Summary;
