
import React from "react";
import StarRating from "./StarRating";
import { FiShoppingCart, FiHeart } from "react-icons/fi";
import { AiFillHeart } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { addToCart } from "../store/CartSlice";
import {
  addWishlistItem,
  removeWishlistItem,
  resetWishlistStatus,
  fetchWishlist,
} from "../store/WishListSlice";
import { showAlert } from "../store/Alert";
import API from "../api/axios";

function ProductCard({ product, className = "w-[260px]" }) {
  const dispatch = useDispatch();

  const wishList = useSelector(
    (state) => state.wishlist.item || []
  );

  const isAuthenticated = useSelector(
    (state) => state.user.isAuthenticated
  );

  const productId = String(product?._id || product?.id || "");

  const wishlisted = wishList.some(
    (item) => String(item._id || item.id) === productId
  );

  const discount = Number(product?.discount) || 0;
  const price = Number(product?.price) || 0;

  const finalPrice = Math.round(
    price - (price * discount) / 100
  );

  const handleAddToCart = () => {
    dispatch(addToCart(product));

    dispatch(
      showAlert({
        message: "Added to the cart!",
        type: "success",
      })
    );
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      dispatch(
        showAlert({
          message: "Please login to use your wishlist.",
          type: "error",
        })
      );
      return;
    }

    if (!productId) return;

    try {
      if (wishlisted) {
        await API.delete(
          `/users/wishlist/product/${productId}`
        );

        dispatch(removeWishlistItem(productId));

        dispatch(
          showAlert({
            message: "Removed from wishlist!",
            type: "success",
          })
        );
      } else {
        const response = await API.post(
          `/users/wishlist/product/${productId}`
        );

        dispatch(addWishlistItem(response.data.product));

        dispatch(
          showAlert({
            message: "Added to wishlist!",
            type: "success",
          })
        );
      }
    } catch (error) {
      console.error("Wishlist error:", error);

      if (error.response?.status === 409) {
        dispatch(resetWishlistStatus());
        dispatch(fetchWishlist());
      }

      dispatch(
        showAlert({
          message:
            error.response?.data?.message ||
            "Could not update wishlist. Please try again.",
          type: "error",
        })
      );
    }
  };

  return (
    <div className={`${className} flex-shrink-0 group`}>
      <div className="h-full flex flex-col overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">

        {/* Product Image */}
        <div className="relative h-[230px] bg-gray-50 dark:bg-gray-800/70 p-5">

          {discount > 0 && (
            <span className="absolute top-3 left-3 z-10 rounded-md bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white">
              {discount}% OFF
            </span>
          )}

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              wishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-gray-900 shadow-sm hover:scale-110 transition-transform cursor-pointer"
          >
            {wishlisted ? (
              <AiFillHeart
                size={20}
                className="text-orange-500"
              />
            ) : (
              <FiHeart
                size={19}
                className="text-gray-500 dark:text-gray-300"
              />
            )}
          </button>

          <Link
            to={`/product/${product._id}`}
            className="flex h-full w-full items-center justify-center"
          >
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
            />
          </Link>
        </div>

        {/* Product Information */}
        <div className="flex flex-1 flex-col items-start p-4">

          <Link
            to={`/product/${product._id}`}
            className="w-full"
          >
            <h2 className="min-h-[40px] line-clamp-2 text-left text-[15px] font-semibold leading-5 text-gray-800 dark:text-gray-100 hover:text-orange-500 transition-colors">
              {product.name}
            </h2>
          </Link>

          <div className="mt-2 text-left">
            <StarRating
              rating={product.rating}
              className="text-sm"
            />
          </div>

          {/* Price */}
          <div className="mt-3 flex items-center justify-start gap-2 flex-wrap">
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              ₹{finalPrice.toLocaleString("en-IN")}
            </span>

            {discount > 0 && (
              <span className="text-sm text-gray-400 line-through">
                ₹{price.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-3 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 active:scale-[0.98] transition-all cursor-pointer"
          >
            <FiShoppingCart size={17} />
            Add to Cart
          </button>

        </div>
      </div>
    </div>
  );
}

export default ProductCard;
