
import React, { useEffect, useState } from "react";
import { AiOutlineHeart } from "react-icons/ai";
import {
  FiShoppingCart,
  FiSun,
  FiMoon,
  FiChevronDown,
  FiSearch,
  FiMenu,
  FiX,
  FiHome,
  FiClipboard,
} from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";

import { useDispatch, useSelector } from "react-redux";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { setCategory } from "../../store/CategorySlice";
import { ToggleTheme } from "../../store/ThemeSlice";

function Header({ setSearchQuery }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Dynamic categories
  const [categories, setCategories] = useState(["All"]);

  const isAuthenticated = useSelector(
    (state) => state.user.isAuthenticated
  );

  const theme = useSelector((state) => state.theme.mode);

  const cartItems = useSelector(
    (state) => state.cart.products || []
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist.item || []
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  const wishlistCount = wishlistItems.length;

  // Fetch dynamic categories from existing products API
  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const API_URL =
          import.meta.env.VITE_API_URL ||
          "http://localhost:3000/api";

        const response = await fetch(
          `${API_URL}/products/`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.products)) {
          const uniqueCategories = [
            ...new Map(
              data.products
                .map((product) => product.category?.trim())
                .filter(Boolean)
                .map((category) => [
                  category.toLowerCase(),
                  category,
                ])
            ).values(),
          ].sort((a, b) => a.localeCompare(b));

          setCategories(["All", ...uniqueCategories]);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error fetching categories:", error);
        }
      }
    };

    fetchCategories();

    return () => {
      controller.abort();
    };
  }, [location.pathname]);

  // Theme
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );
  }, [theme]);

  // Search
  const submitHandle = (e) => {
    e.preventDefault();

    const search = query.trim();

    if (setSearchQuery) {
      setSearchQuery(search);
    }

    dispatch(setCategory("All"));
    navigate("/itemspage");

    setQuery("");
    setOpen(false);
  };

  // Category selection
  const handleCategory = (category) => {
    dispatch(setCategory(category));

    if (setSearchQuery) {
      setSearchQuery("");
    }

    setQuery("");
    setCatOpen(false);
    setMobileCatOpen(false);
    setOpen(false);

    navigate("/itemspage");
  };

  // Theme toggle
  const handleTheme = () => {
    dispatch(ToggleTheme());
  };

  const iconLinkClass = ({ isActive }) =>
    `relative flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
      isActive
        ? "text-orange-500"
        : "text-gray-600 hover:text-orange-500 dark:text-gray-300 dark:hover:text-orange-400"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
      isActive
        ? "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
        : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
    }`;

  return (
    <>
      <header className="fixed top-0 left-0 z-50 w-full border-b border-gray-200/80 bg-white/95 shadow-sm backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/95">
        <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link to="/">
            <div className="w-32 font-['Saira_Stencil'] font-semibold text-3xl">
              preet<span className="text-orange-500">ify</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden min-w-0 flex-1 items-center gap-6 lg:flex">

            {/* Dynamic Categories Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setCatOpen(!catOpen)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-orange-500 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Categories

                <FiChevronDown
                  className={`transition-transform duration-200 ${
                    catOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {catOpen && (
                <div className="absolute left-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategory(category)}
                      className="w-full rounded-lg px-4 py-2.5 text-left text-sm text-gray-700 transition hover:bg-orange-50 hover:text-orange-600 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-orange-400"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Search */}
            <form
              onSubmit={submitHandle}
              className="flex min-w-[180px] max-w-2xl flex-1 items-center"
            >
              <div className="flex w-full items-center rounded-xl border border-gray-200 bg-gray-50 transition focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 dark:border-gray-700 dark:bg-gray-900 dark:focus-within:ring-orange-500/10">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full bg-transparent px-4 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-400 dark:text-white"
                />

                <button
                  type="submit"
                  className="mr-1.5 flex h-9 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-orange-500 hover:text-white dark:text-gray-300"
                  aria-label="Search"
                >
                  <FiSearch size={19} />
                </button>
              </div>
            </form>

            {/* Authenticated Actions */}
            {isAuthenticated && (
              <div className="ml-auto flex shrink-0 items-center justify-end gap-5 xl:gap-6">

                {/* Wishlist */}
                <NavLink
                  to="/wishlist"
                  className={iconLinkClass}
                  title="Wishlist"
                >
                  <span className="relative">
                    <AiOutlineHeart size={21} />

                    {wishlistCount > 0 && (
                      <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white">
                        {wishlistCount}
                      </span>
                    )}
                  </span>

                  <span>Wishlist</span>
                </NavLink>

                {/* Cart */}
                <NavLink
                  to="/cart"
                  className={iconLinkClass}
                  title="Cart"
                >
                  <span className="relative">
                    <FiShoppingCart size={20} />

                    {cartCount > 0 && (
                      <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white">
                        {cartCount}
                      </span>
                    )}
                  </span>

                  <span>Cart</span>
                </NavLink>

                {/* Profile */}
                <NavLink
                  to="/profile"
                  className={iconLinkClass}
                  title="Profile"
                >
                  <FaUserCircle size={19} />
                  <span>Profile</span>
                </NavLink>

                {/* Orders */}
                <NavLink
                  to="/summary"
                  className={iconLinkClass}
                  title="My Orders"
                >
                  <FiClipboard size={20} />
                  <span>Orders</span>
                </NavLink>

                {/* Theme Toggle */}
                <button
                  type="button"
                  onClick={handleTheme}
                  title="Toggle Theme"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-orange-500 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-orange-400"
                >
                  {theme === "dark" ? (
                    <FiSun size={20} />
                  ) : (
                    <FiMoon size={20} />
                  )}
                </button>
              </div>
            )}

            {/* Guest Actions */}
            {!isAuthenticated && (
              <div className="ml-auto flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={handleTheme}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-orange-500 dark:text-gray-300 dark:hover:bg-gray-800"
                  title="Toggle Theme"
                >
                  {theme === "dark" ? (
                    <FiSun size={20} />
                  ) : (
                    <FiMoon size={20} />
                  )}
                </button>

                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 transition hover:text-orange-500 dark:text-gray-200"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile / Tablet Actions */}
          <div className="ml-auto flex items-center gap-3 lg:hidden">

            {isAuthenticated && (
              <NavLink
                to="/cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                title="Cart"
              >
                <FiShoppingCart size={21} />

                {cartCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white">
                    {cartCount}
                  </span>
                )}
              </NavLink>
            )}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
              aria-label="Toggle menu"
            >
              {open ? <FiX size={23} /> : <FiMenu size={23} />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Menu */}
        {open && (
          <div className="max-h-[calc(100vh-64px)] overflow-y-auto border-t border-gray-200 bg-white px-4 py-5 shadow-lg dark:border-gray-800 dark:bg-gray-950 lg:hidden">

            {/* Mobile Search */}
            <form
              onSubmit={submitHandle}
              className="mb-5 flex items-center rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
            >
              <FiSearch className="ml-4 text-gray-400" />

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 dark:text-white"
              />

              <button
                type="submit"
                className="mr-1.5 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-600"
              >
                Search
              </button>
            </form>

            {/* Mobile Navigation - Logged-in Users */}
            {isAuthenticated && (
              <div className="grid grid-cols-2 gap-2">

                <NavLink
                  to="/"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <FiHome size={19} />
                  Home
                </NavLink>

                <NavLink
                  to="/wishlist"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <AiOutlineHeart size={20} />
                  Wishlist

                  {wishlistCount > 0 && (
                    <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                      {wishlistCount}
                    </span>
                  )}
                </NavLink>

                <NavLink
                  to="/cart"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <FiShoppingCart size={19} />
                  Cart

                  {cartCount > 0 && (
                    <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                      {cartCount}
                    </span>
                  )}
                </NavLink>

                <NavLink
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <FaUserCircle size={19} />
                  Profile
                </NavLink>

                <NavLink
                  to="/summary"
                  onClick={() => setOpen(false)}
                  className={mobileLinkClass}
                >
                  <FiClipboard size={19} />
                  My Orders
                </NavLink>
              </div>
            )}

            {/* Dynamic Mobile Categories - Everyone */}
            <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setMobileCatOpen(!mobileCatOpen)}
                className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
              >
                Categories

                <FiChevronDown
                  className={`transition-transform ${
                    mobileCatOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileCatOpen && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategory(category)}
                      className="rounded-lg bg-gray-50 px-3 py-2.5 text-left text-sm text-gray-700 transition hover:bg-orange-50 hover:text-orange-600 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-orange-400"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Guest Login / Signup */}
            {!isAuthenticated && (
              <div className="mt-4 flex flex-col gap-3">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-gray-200 px-4 py-3 text-center text-sm font-semibold text-gray-700 transition hover:border-orange-400 hover:text-orange-500 dark:border-gray-700 dark:text-gray-200"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Theme Toggle */}
            <div className="mt-5 border-t border-gray-200 pt-4 dark:border-gray-800">
              <button
                type="button"
                onClick={handleTheme}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                {theme === "dark" ? (
                  <>
                    <FiSun size={20} />
                    Switch to Light Mode
                  </>
                ) : (
                  <>
                    <FiMoon size={20} />
                    Switch to Dark Mode
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Header Space */}
      <div className="h-16" />
    </>
  );
}

export default Header;
