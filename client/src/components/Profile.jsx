
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  FaUser,
  FaRegHeart,
  FaSignOutAlt,
  FaRegTrashAlt,
  FaShoppingBag,
  FaMapMarkerAlt,
  FaEnvelope,
  FaEdit,
  FaArrowRight,
} from "react-icons/fa";import { clearWishlist } from "../store/WishListSlice";
import { logout, login, setAddresses } from "../store/UserSlice";
import AddressForm from "./AddressForm";
import API from "../api/axios";

// Keep this component outside Profile to prevent input focus loss.
function ProfileField({
  label,
  value,
  field,
  type = "text",
  onChange,
  placeholder,
  editMode,
  setEditMode,
  users,
  loading,
  updateProfileHandler,
  resetFields,
}) {
  const isEditing = editMode === field;

  return (
    <div className="py-5 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-center justify-between gap-3 mb-3">
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </label>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              resetFields();
              setEditMode(field);
            }}
            className="flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:text-orange-600 transition"
          >
            <FaEdit size={13} />
            Edit
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type={type}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            autoFocus
            className="flex-1 min-w-0 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-white outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition"
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={updateProfileHandler}
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              onClick={() => {
                resetFields();
                setEditMode(null);
              }}
              className="px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-600 dark:text-gray-400 break-words">
          {value || "Not added"}
        </p>
      )}
    </div>
  );
}

function Profile() {
  const users = useSelector((state) => state.user.user) || {};
  const address = useSelector((state) => state.user.address) || [];

  const [fullName, setFullName] = useState(users.fullName || "");
  const [username, setUsername] = useState(users.username || "");
  const [phone, setPhone] = useState(users.phone || "");

  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const resetFields = () => {
    setFullName(users.fullName || "");
    setUsername(users.username || "");
    setPhone(users.phone || "");
  };

  // Update profile.
  const updateProfileHandler = async () => {
    try {
      setLoading(true);

      const response = await API.patch("/users/profile", {
        fullName,
        username,
        phone,
      });

      dispatch(login(response.data.user));

      setFullName(response.data.user.fullName || "");
      setUsername(response.data.user.username || "");
      setPhone(response.data.user.phone || "");

      setEditMode(null);

      alert("Profile updated successfully!");
    } catch (error) {
      console.error(
        "Profile update failed:",
        error.response?.data?.message || error.message
      );

      alert(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // Logout.
  const handleLogout = async () => {
    try {
      await API.post("/auth/logout");

      dispatch(logout());
      dispatch(clearWishlist());
      navigate("/login");
    } catch (error) {
      console.error(
        "Logout failed:",
        error.response?.data?.message || error.message
      );
    }
  };

  // Delete saved address.
  const deleteAddressHandler = async (addressId) => {
    try {
      const response = await API.delete(
        `/users/profile/address/${addressId}`
      );

      dispatch(setAddresses(response.data.addresses));

      alert("Address deleted successfully!");
    } catch (error) {
      console.error(
        "Address deletion failed:",
        error.response?.data?.message || error.message
      );

      alert(
        error.response?.data?.message || "Failed to delete address!"
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] dark:bg-gray-950 py-8 md:py-12 px-4 sm:px-6 lg:px-10">
      <div className="max-w-7xl mx-auto">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">

          {/* LEFT COLUMN */}
          <div className="space-y-6">

            {/* Profile Card */}
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="px-6 py-7">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 shrink-0 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <FaUser className="text-orange-500 dark:text-orange-500 text-3xl" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white break-words">
                      {users.fullName || users.username || "Welcome"}
                    </h2>

                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 break-all">
                      {users.email}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Saved Addresses
                      </p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                        {address.length}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-700 flex items-center justify-center">
                      <FaMapMarkerAlt className="text-gray-500 dark:text-gray-300" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Account Navigation */}
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-bold text-gray-900 dark:text-white">
                  My Shopping
                </h2>
              </div>

              <div className="p-2">
                <Link
                  to="/wishlist"
                  className="flex items-center justify-between gap-3 p-4 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/10 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                      <FaRegHeart className="text-red-500 text-lg" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white text-left">
                        My Wishlist
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Products you've liked
                      </p>
                    </div>
                  </div>

                  <FaArrowRight className="text-gray-400 group-hover:text-orange-500 transition" />
                </Link>

                <Link
                  to="/cart"
                  className="flex items-center justify-between gap-3 p-4 rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/10 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                      <FaShoppingBag className="text-orange-500 text-lg" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white text-left">
                        My Cart
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Products in your cart
                      </p>
                    </div>
                  </div>

                  <FaArrowRight className="text-gray-400 group-hover:text-orange-500 transition" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between gap-3 p-4 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 transition group text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                      <FaSignOutAlt className="text-red-500 text-lg" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                        Logout
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Sign out of your account
                      </p>
                    </div>
                  </div>

                  <FaArrowRight className="text-gray-400 group-hover:text-red-500 transition" />
                </button>
              </div>
            </section>

            {/* Saved Addresses */}
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="p-5 flex items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">
                    Saved Addresses
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Manage your delivery locations
                  </p>
                </div>

                <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <FaMapMarkerAlt className="text-gray-500 dark:text-gray-300" />
                </div>
              </div>

              <div className="p-4 space-y-3">
                {address.length > 0 ? (
                  address.map((item) => (
                    <div
                      key={item._id}
                      className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-9 h-9 shrink-0 rounded-lg bg-white dark:bg-gray-700 flex items-center justify-center">
                            <FaMapMarkerAlt className="text-gray-500 dark:text-gray-300" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
                              {item.name}
                            </h3>

                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed break-words">
                              {item.area}, {item.city}, {item.state},{" "}
                              {item.pin}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteAddressHandler(item._id)}
                          title="Delete address"
                          className="shrink-0 p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                        >
                          <FaRegTrashAlt size={15} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-7">
                    <FaMapMarkerAlt className="text-3xl text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      You haven't added any addresses yet.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowAdd(true)}
                  className="w-full py-3 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-semibold transition"
                >
                  + Add New Address
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-2">
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

              {/* Information Header */}
              <div className="p-5 md:p-7 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <FaUser className="text-gray-600 dark:text-gray-300 text-xl" />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white text-left">
                      Personal Information
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Update your personal details and contact information.
                    </p>
                  </div>
                </div>
              </div>

              {/* Profile Fields */}
              <div className="px-5 md:px-7 py-3">
                <ProfileField
                  label="Full Name"
                  field="fullName"
                  value={fullName}
                  onChange={setFullName}
                  placeholder="Enter your full name"
                  editMode={editMode}
                  setEditMode={setEditMode}
                  users={users}
                  loading={loading}
                  updateProfileHandler={updateProfileHandler}
                  resetFields={resetFields}
                />

                <ProfileField
                  label="Username"
                  field="username"
                  value={username}
                  onChange={setUsername}
                  placeholder="Enter your username"
                  editMode={editMode}
                  setEditMode={setEditMode}
                  users={users}
                  loading={loading}
                  updateProfileHandler={updateProfileHandler}
                  resetFields={resetFields}
                />

                <ProfileField
                  label="Phone Number"
                  field="phone"
                  type="tel"
                  value={phone}
                  onChange={setPhone}
                  placeholder="Enter your phone number"
                  editMode={editMode}
                  setEditMode={setEditMode}
                  users={users}
                  loading={loading}
                  updateProfileHandler={updateProfileHandler}
                  resetFields={resetFields}
                />

                {/* Email - Read Only */}
                <div className="py-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Email Address
                    </label>

                    <span className="text-xs font-medium px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                      Read Only
                    </span>
                  </div>

                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-4 py-3">
                    <FaEnvelope className="text-gray-400 shrink-0" />
                    <p className="text-sm text-gray-600 dark:text-gray-400 break-all">
                      {users.email || "No email available"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Neutral Shopping Banner */}
            <section className="mt-6 bg-gradient-to-r from-orange-300 to-orange-600 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 md:p-8 text-white overflow-hidden relative">
              <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full border-[25px] border-white/10" />
              <div className="absolute right-20 -bottom-16 w-40 h-40 rounded-full bg-white/10" />

              <div className="relative z-10">
                <p className="text-xs uppercase tracking-[0.2em] font-semibold text-slate-300">
                  Welcome to Preetify
                </p>

                <h2 className="text-xl md:text-2xl font-bold mt-3">
                  Your shopping, your way.
                </h2>

                <p className="text-sm text-slate-200 mt-2 max-w-md leading-relaxed">
                  Explore products, manage your wishlist and keep your
                  delivery information up to date.
                </p>

                <Link
                  to="/"
                  className="inline-flex items-center gap-2 mt-6 bg-white text-slate-800 hover:bg-slate-100 px-5 py-3 rounded-xl text-sm font-bold transition"
                >
                  Continue Shopping
                  <FaArrowRight size={12} />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <AddressForm onClose={() => setShowAdd(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
