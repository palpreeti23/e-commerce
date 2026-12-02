
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiPackage,
  FiShoppingBag,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiArrowUpRight,
} from "react-icons/fi";
import API from "../../api/axios";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await API.get("/admin/dashboard");
        setStats(response.data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Customers",
      value: stats?.totalUser,
      icon: FiUsers,
      color: "bg-blue-100 text-blue-600",
      path: "/admin/users",
    },
    {
      title: "Total Products",
      value: stats?.totalProduct,
      icon: FiPackage,
      color: "bg-purple-100 text-purple-600",
      path: "/admin/products",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrder,
      icon: FiShoppingBag,
      color: "bg-orange-100 text-orange-600",
      path: "/admin/orders",
    },
    {
      title: "Total Revenue",
      value: stats?.totalRevenue,
      icon: FiDollarSign,
      color: "bg-green-100 text-green-600",
      currency: true,
      path: "/admin/orders",
    },
    {
      title: "Pending Orders",
      value: stats?.pendingOrders,
      icon: FiClock,
      color: "bg-yellow-100 text-yellow-700",
      path: "/admin/orders?status=placed",
    },
    {
      title: "Delivered Orders",
      value: stats?.deliveredOrders,
      icon: FiCheckCircle,
      color: "bg-emerald-100 text-emerald-600",
      path: "/admin/orders?status=delivered",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="mt-1 text-4xl font-bold">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Here's an overview of your store.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm dark:bg-gray-900">
          Loading dashboard...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {error}
          <button
            onClick={() => window.location.reload()}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <button
                key={card.title}
                type="button"
                onClick={() => navigate(card.path)}
                className="group rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-orange-400 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-orange-500"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {card.title}
                  </p>

                  <div className="flex items-center gap-2">
                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon size={20} />
                    </div>

                    <FiArrowUpRight
                      size={18}
                      className="text-gray-300 transition group-hover:text-orange-500"
                    />
                  </div>
                </div>

                <h2 className="mt-5 text-2xl font-bold">
                  {card.currency
                    ? `₹${Number(card.value || 0).toLocaleString("en-IN")}`
                    : Number(card.value || 0).toLocaleString("en-IN")}
                </h2>

                <p className="mt-2 text-xs text-gray-400">
                  Click to view details
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
