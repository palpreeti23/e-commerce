
import React, { useEffect, useMemo, useState } from "react";
import {
    FiSearch,
    FiRefreshCw,
    FiEye,
    FiX,
    FiPackage,
    FiShoppingBag,
    FiMapPin,
    FiCreditCard,
    FiArrowRight,
} from "react-icons/fi";
import API from "../../api/axios";
import { useSearchParams } from "react-router-dom";

const nextStatus = {
    placed: "processing",
    processing: "shipped",
    shipped: "delivered",
};

const statusStyles = {
    placed: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
};

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingOrderId, setUpdatingOrderId] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

    const validStatuses = [
        "all",
        "placed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
    ];

    const [statusFilter, setStatusFilter] = useState(() => {
        const status = searchParams.get("status");
        return validStatuses.includes(status) ? status : "all";
    });



    useEffect(() => {
        const status = searchParams.get("status");

        setStatusFilter(
            validStatuses.includes(status) ? status : "all"
        );
    }, [searchParams]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/orders");
            setOrders(response.data.orders || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch orders."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const query = search.trim().toLowerCase();

            const matchesSearch =
                !query ||
                order._id?.toLowerCase().includes(query) ||
                order.shippingAddress?.fullName?.toLowerCase().includes(query) ||
                order.shippingAddress?.phone?.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "all" ||
                order.orderStatus === statusFilter;

            const matchesPayment =
                paymentFilter === "all" ||
                order.paymentStatus === paymentFilter;

            return matchesSearch && matchesStatus && matchesPayment;
        });
    }, [orders, search, statusFilter, paymentFilter]);

    const handleUpdateStatus = async (order) => {
        const newStatus = nextStatus[order.orderStatus];

        if (!newStatus) return;

        if (
            order.paymentMethod === "online" &&
            order.paymentStatus !== "paid"
        ) {
            window.alert("This online order has not been paid yet.");
            return;
        }

        const confirmed = window.confirm(
            `Change order status from "${order.orderStatus}" to "${newStatus}"?`
        );

        if (!confirmed) return;

        try {
            setUpdatingOrderId(order._id);

            const response = await API.patch(
                `/orders/${order._id}/status`,
                { orderStatus: newStatus }
            );

            const updatedOrder = response.data.order;

            setOrders((previous) =>
                previous.map((item) =>
                    item._id === updatedOrder._id ? updatedOrder : item
                )
            );

            setSelectedOrder((previous) =>
                previous?._id === updatedOrder._id
                    ? updatedOrder
                    : previous
            );
        } catch (err) {
            window.alert(
                err.response?.data?.message ||
                "Unable to update order status."
            );
        } finally {
            setUpdatingOrderId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatPrice = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN")}`;

    const getPaymentLabel = (order) => {
        if (order.paymentMethod === "cod") {
            return order.paymentStatus === "paid"
                ? "Paid (COD)"
                : "Cash on Delivery";
        }

        return order.paymentStatus || "Pending";
    };

    const totalRevenue = orders
        .filter(
            (order) =>
                (order.paymentMethod === "online" &&
                    order.paymentStatus === "paid") ||
                (order.paymentMethod === "cod" &&
                    order.orderStatus === "delivered")
        )
        .reduce(
            (total, order) => total + Number(order.totalAmount || 0),
            0
        );

    const pendingCount = orders.filter(
        (order) => order.orderStatus === "placed"
    ).length;

    const deliveredCount = orders.filter(
        (order) => order.orderStatus === "delivered"
    ).length;

    return (
        <div className="mx-auto max-w-7xl">
            {/* Page heading */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="text-left" >
                    <p className="text-sm font-medium text-orange-500">
                        Store management
                    </p>
                    <h1 className="mt-1 text-2xl font-bold">Orders</h1>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Manage customer orders and delivery status.
                    </p>
                </div>

                <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    <FiRefreshCw className={loading ? "animate-spin" : ""} />
                    Refresh Orders
                </button>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Total Orders
                        </p>
                        <FiShoppingBag className="text-orange-500" size={20} />
                    </div>
                    <h2 className="mt-3 text-2xl font-bold">{orders.length}</h2>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Pending Orders
                        </p>
                        <FiPackage className="text-yellow-600" size={20} />
                    </div>
                    <h2 className="mt-3 text-2xl font-bold">{pendingCount}</h2>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Recognized Revenue
                        </p>
                        <span className="text-lg font-semibold text-green-600">₹</span>
                    </div>
                    <h2 className="mt-3 text-2xl font-bold">
                        {formatPrice(totalRevenue)}
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                        Includes paid online and delivered COD orders
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-5 flex flex-col gap-3 lg:flex-row">
                <div className="relative flex-1">
                    <FiSearch
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        size={18}
                    />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by order ID, customer name or phone..."
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-orange-400 dark:border-gray-700 dark:bg-gray-900"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        const value = e.target.value;
                        setStatusFilter(value);

                        setSearchParams((previous) => {
                            const params = new URLSearchParams(previous);

                            if (value === "all") {
                                params.delete("status");
                            } else {
                                params.set("status", value);
                            }

                            return params;
                        });
                    }}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400 dark:border-gray-700 dark:bg-gray-900"
                >
                    <option value="all">All Order Statuses</option>
                    <option value="placed">Placed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400 dark:border-gray-700 dark:bg-gray-900"
                >
                    <option value="all">All Payment Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                </select>
            </div>

            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                Showing {filteredOrders.length} of {orders.length} orders
            </p>

            {/* Orders table */}
            {loading ? (
                <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <FiRefreshCw
                        className="mx-auto mb-3 animate-spin"
                        size={24}
                    />
                    Loading orders...
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
                    {error}
                    <button
                        onClick={fetchOrders}
                        className="ml-2 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <FiShoppingBag
                        className="mx-auto mb-4 text-gray-400"
                        size={36}
                    />
                    <h3 className="font-semibold">No orders found</h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Try changing your search or filters.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-gray-800/60">
                            <tr>
                                <th className="px-5 py-4">Order</th>
                                <th className="px-5 py-4">Customer</th>
                                <th className="px-5 py-4">Date</th>
                                <th className="px-5 py-4">Amount</th>
                                <th className="px-5 py-4">Payment</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredOrders.map((order) => {
                                const followingStatus = nextStatus[order.orderStatus];

                                const canUpdate =
                                    Boolean(followingStatus) &&
                                    !(
                                        order.paymentMethod === "online" &&
                                        order.paymentStatus !== "paid"
                                    );

                                return (
                                    <tr
                                        key={order._id}
                                        className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold">
                                                #{order._id.slice(-8).toUpperCase()}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                {order.items?.length || 0} item(s)
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium">
                                                {order.shippingAddress?.fullName || "—"}
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                {order.shippingAddress?.phone || "—"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="px-5 py-4 font-semibold">
                                            {formatPrice(order.totalAmount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="capitalize">
                                                {order.paymentMethod || "—"}
                                            </p>
                                            <p className="mt-1 text-xs capitalize text-gray-500 dark:text-gray-400">
                                                {order.paymentStatus || "pending"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[order.orderStatus] ||
                                                    "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {order.orderStatus}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    title="View order details"
                                                    className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                                >
                                                    <FiEye size={16} />
                                                </button>

                                                {canUpdate && (
                                                    <button
                                                        onClick={() => handleUpdateStatus(order)}
                                                        disabled={updatingOrderId === order._id}
                                                        title={`Move to ${followingStatus}`}
                                                        className="flex items-center gap-2 rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold capitalize text-white transition hover:bg-orange-600 disabled:opacity-50"
                                                    >
                                                        {updatingOrderId === order._id
                                                            ? "Updating..."
                                                            : followingStatus}
                                                        <FiArrowRight size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Order details modal */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            setSelectedOrder(null);
                        }
                    }}
                >
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5 dark:border-gray-800 dark:bg-gray-900">
                            <div>
                                <h2 className="text-xl font-bold">Order Details</h2>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Order #{selectedOrder._id.slice(-8).toUpperCase()}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <div className="space-y-6 p-6">
                            {/* Order summary */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Order Date
                                    </p>
                                    <p className="mt-2 text-sm font-semibold">
                                        {formatDate(selectedOrder.createdAt)}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Order Status
                                    </p>
                                    <span
                                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[selectedOrder.orderStatus] ||
                                            "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        {selectedOrder.orderStatus}
                                    </span>
                                </div>
                            </div>

                            {/* Customer and shipping address */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                    <FiMapPin className="text-orange-500" />
                                    Shipping Details
                                </h3>

                                <div className="rounded-xl border border-gray-100 p-4 text-sm dark:border-gray-800">
                                    <p className="font-semibold">
                                        {selectedOrder.shippingAddress?.fullName || "—"}
                                    </p>
                                    <p className="mt-1 text-gray-500 dark:text-gray-400">
                                        {selectedOrder.shippingAddress?.phone || "—"}
                                    </p>
                                    <p className="mt-3 leading-6 text-gray-600 dark:text-gray-300">
                                        {selectedOrder.shippingAddress?.addressLine}
                                        <br />
                                        {selectedOrder.shippingAddress?.city},{" "}
                                        {selectedOrder.shippingAddress?.state} -{" "}
                                        {selectedOrder.shippingAddress?.postalCode}
                                        <br />
                                        {selectedOrder.shippingAddress?.country}
                                    </p>
                                </div>
                            </div>

                            {/* Products */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                    <FiPackage className="text-orange-500" />
                                    Ordered Products
                                </h3>

                                <div className="space-y-3">
                                    {selectedOrder.items?.map((item, index) => (
                                        <div
                                            key={`${item.product || item.name}-${index}`}
                                            className="flex items-center gap-4 rounded-xl border border-gray-100 p-3 dark:border-gray-800"
                                        >
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-16 w-16 rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                                                    <FiPackage size={22} />
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold">
                                                    {item.name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>

                                            <p className="text-sm font-semibold">
                                                {formatPrice(
                                                    Number(item.price || 0) *
                                                    Number(item.quantity || 0)
                                                )}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Payment and totals */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                                    <FiCreditCard className="text-orange-500" />
                                    Payment Summary
                                </h3>

                                <div className="space-y-3 rounded-xl bg-gray-50 p-4 text-sm dark:bg-gray-800">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500 dark:text-gray-400">
                                            Subtotal
                                        </span>
                                        <span>{formatPrice(selectedOrder.subtotal)}</span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-500 dark:text-gray-400">
                                            Delivery charge
                                        </span>
                                        <span>{formatPrice(selectedOrder.shippingFee)}</span>
                                    </div>

                                    <div className="flex justify-between border-t border-gray-200 pt-3 font-bold dark:border-gray-700">
                                        <span>Total Amount</span>
                                        <span className="text-orange-500">
                                            {formatPrice(selectedOrder.totalAmount)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between pt-2">
                                        <span className="text-gray-500 dark:text-gray-400">
                                            Payment method
                                        </span>
                                        <span className="capitalize">
                                            {selectedOrder.paymentMethod}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-gray-500 dark:text-gray-400">
                                            Payment status
                                        </span>
                                        <span className="capitalize">
                                            {getPaymentLabel(selectedOrder)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Update status */}
                            {nextStatus[selectedOrder.orderStatus] && (
                                <button
                                    onClick={() => handleUpdateStatus(selectedOrder)}
                                    disabled={
                                        updatingOrderId === selectedOrder._id ||
                                        (selectedOrder.paymentMethod === "online" &&
                                            selectedOrder.paymentStatus !== "paid")
                                    }
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold capitalize text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {updatingOrderId === selectedOrder._id
                                        ? "Updating..."
                                        : selectedOrder.paymentMethod === "online" &&
                                            selectedOrder.paymentStatus !== "paid"
                                            ? "Awaiting Online Payment"
                                            : `Update to ${nextStatus[selectedOrder.orderStatus]}`}
                                    <FiArrowRight size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminOrders;
