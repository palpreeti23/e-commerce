
import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    FiGrid,
    FiUsers,
    FiPackage,
    FiShoppingBag,
    FiLogOut,
    FiHome,
} from "react-icons/fi";
import { useDispatch } from "react-redux";
import { logout } from "../store/UserSlice";

function AdminLayout() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const navItems = [
        { name: "Dashboard", path: "/admin", icon: FiGrid },
        { name: "Products", path: "/admin/products", icon: FiPackage },
        { name: "Orders", path: "/admin/orders", icon: FiShoppingBag },
        { name: "Customers", path: "/admin/users", icon: FiUsers },
    ];

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive
            ? "bg-orange-500 text-white shadow-sm"
            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
        }`;

    return (
        <div className="flex min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-white">
            <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <div className="mb-10 ">
                    <div className="w-32 font-['Saira_Stencil'] text-3xl font-semibold">
                        preet<span className="text-orange-500">ify</span>
                    </div>

                    <p className="mt-1 text-sm text-gray-500 text-left ml-2">
                        Admin Panel
                    </p>
                </div>
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400 text-left">
                    Management
                </p>

                <nav className="flex flex-col gap-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/admin"}
                                className={linkClass}
                            >
                                <Icon size={18} />
                                {item.name}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="mt-auto flex flex-col gap-2 border-t border-gray-200 pt-5 dark:border-gray-800">
                    <NavLink to="/" className={linkClass}>
                        <FiHome size={18} />
                        View Store
                    </NavLink>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950"
                    >
                        <FiLogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="ml-64 min-h-screen min-w-0 flex-1 p-6 md:p-8">
                <Outlet />
            </main>
        </div>
    );
}

export default AdminLayout;
