
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ProductCard } from "../components";
import { FiHeart, FiShoppingBag } from "react-icons/fi";
import { fetchWishlist } from "../store/WishListSlice";

function WishList() {
  const dispatch = useDispatch();

  const wishlistItem = useSelector(
    (state) => state.wishlist.item || []
  );

  const status = useSelector(
    (state) => state.wishlist.status
  );

  const error = useSelector(
    (state) => state.wishlist.error
  );

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const hasItems = wishlistItem.length > 0;

  return (
    <div className="w-full min-h-screen bg-main-bg px-4 py-8 sm:px-6 lg:px-10">
      <div className="max-w-7xl mx-auto">

        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-main-text text-left">
              My Wishlist
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Your favorite products, all in one place.
            </p>
          </div>

          {hasItems && (
            <div className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
              <FiHeart className="text-orange-500" />

              <span className="text-sm font-semibold text-main-text">
                {wishlistItem.length}{" "}
                {wishlistItem.length === 1 ? "Item" : "Items"}
              </span>
            </div>
          )}
        </div>

        {/* Loading */}
        {status === "loading" || status === "idle" ? (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 min-h-[350px] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />

            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              Loading your wishlist...
            </p>
          </div>
        ) : status === "failed" ? (
          /* Error */
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 min-h-[350px] flex flex-col items-center justify-center text-center px-6">
            <FiHeart className="text-red-400 text-4xl mb-4" />

            <h2 className="text-xl font-bold text-main-text mb-2">
              Couldn't load your wishlist
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              {error || "Something went wrong. Please try again."}
            </p>

            <button
              type="button"
              onClick={() => dispatch(fetchWishlist())}
              className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : hasItems ? (
          /* Wishlist Products */
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-4 sm:p-6">

            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-semibold text-main-text text-left">
                  Saved Products
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Products you have saved for later.
                </p>
              </div>

              <FiShoppingBag className="text-gray-400 text-xl" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {wishlistItem.map((product) => (
                <ProductCard
                  key={product._id || product.id}
                  product={product}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Empty Wishlist */
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm min-h-[420px] flex flex-col items-center justify-center text-center px-6 py-12">

            <div className="w-20 h-20 rounded-full bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center mb-5">
              <FiHeart className="text-orange-500 text-4xl" />
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-main-text mb-2">
              Your wishlist is empty
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-6">
              You haven't saved any products yet. Explore our collection and
              add your favorite products to your wishlist.
            </p>

            <Link
              to="/itemspage"
              className="mt-7 inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <FiShoppingBag />
              Explore Products
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default WishList;
