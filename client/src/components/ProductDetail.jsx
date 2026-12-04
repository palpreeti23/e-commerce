
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiShoppingCart,
  FiHeart,
  FiShield,
  FiTruck,
  FiRefreshCw,
} from "react-icons/fi";

import ProductRow from "./ProductRow";
import { setBuyNow, setCart } from "../store/CartSlice";
import { showAlert } from "../store/Alert";
import {
  fetchWishlist,
  addWishlistItem,
  removeWishlistItem,
} from "../store/WishListSlice";
import API from "../api/axios";

function ProductDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [productInfo, setProductInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [updatingWishlist, setUpdatingWishlist] = useState(false);

  const wishList = useSelector(
    (state) => state.wishlist.item || []
  );

  const isAuthenticated = useSelector(
    (state) => state.user.isAuthenticated
  );

  const getProductId = (product) =>
    String(product?._id || product?.id || "");

  const productKey = getProductId(productInfo);

  // Redirect unauthenticated users
  const requireLogin = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return false;
    }

    return true;
  };

  // Check authentication errors from backend
  const isAuthError = (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message?.toLowerCase() || "";

    return (
      status === 401 ||
      status === 403 && message.includes("authentication") ||
      message.includes("authentication required")
    );
  };

  // Fetch product details
  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(
          `/products/product/${id}`
        );

        if (isMounted) {
          setProductInfo(response.data.product);
        }
      } catch (error) {
        console.error(
          "Failed to fetch product:",
          error.response?.data || error
        );

        if (isMounted) {
          setError(
            error.response?.data?.message ||
              "Unable to load this product. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Fetch wishlist when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlist());
    }
  }, [dispatch, isAuthenticated]);

  // Refresh cart from backend
  const refreshCart = async () => {
    const response = await API.get("/users/cart");

    const backendCart = (response.data.cart || [])
      .filter((entry) => entry.product)
      .map(({ product, quantity }) => ({
        ...product,
        quantity,
      }));

    dispatch(setCart(backendCart));

    return backendCart;
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-[70vh] bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-500 mt-4">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error || !productInfo) {
    return (
      <div className="min-h-[70vh] bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="max-w-md text-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Product unavailable
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            {error || "This product could not be found."}
          </p>

          <button
            onClick={() => navigate("/")}
            className="mt-6 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition"
          >
            Back to shopping
          </button>
        </div>
      </div>
    );
  }

  const wishlisted = wishList.some(
    (item) => getProductId(item) === productKey
  );

  const price = Number(productInfo.price) || 0;
  const discount = Number(productInfo.discount) || 0;

  const finalPrice = Math.round(
    price - (price * discount) / 100
  );

  const stock = Number(productInfo.stock);
  const inStock = stock > 0;

  const highlights =
    productInfo.highlights?.length > 0
      ? productInfo.highlights
      : productInfo.highlight || [];

  // Add product to cart
  const handleAddToCart = async () => {
    if (addingToCart) return;
    if (!requireLogin()) return;

    if (!inStock) {
      dispatch(
        showAlert({
          message: "This product is currently out of stock.",
          type: "error",
        })
      );
      return;
    }

    if (!productKey) {
      dispatch(
        showAlert({
          message: "Product ID is missing. Please refresh the page.",
          type: "error",
        })
      );
      return;
    }

    try {
      setAddingToCart(true);

      await API.post(`/users/cart/product/${productKey}`);

      await refreshCart();

      dispatch(
        showAlert({
          message: "Product added to your cart!",
          type: "success",
        })
      );
    } catch (error) {
      console.error(
        "Add to cart error:",
        error.response?.status,
        error.response?.data || error
      );

      if (isAuthError(error)) {
        navigate("/login");
        return;
      }

      if (error.response?.status === 409) {
        try {
          const latestCart = await refreshCart();

          const alreadyInCart = latestCart.some(
            (item) => getProductId(item) === productKey
          );

          if (alreadyInCart) {
            dispatch(
              showAlert({
                message:
                  error.response?.data?.message ||
                  "This product is already in your cart.",
                type: "error",
              })
            );
            return;
          }
        } catch (refreshError) {
          console.error("Could not refresh cart:", refreshError);
        }
      }

      dispatch(
        showAlert({
          message:
            error.response?.data?.message ||
            "Unable to add this product to your cart.",
          type: "error",
        })
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // Buy Now
  const handleBuyNow = () => {
    if (!requireLogin()) return;

    if (!inStock) {
      dispatch(
        showAlert({
          message: "This product is currently out of stock.",
          type: "error",
        })
      );
      return;
    }

    dispatch(setBuyNow(productInfo));
    navigate("/order");
  };

  // Add or remove product from wishlist
  const handleWishlist = async () => {
    if (updatingWishlist) return;
    if (!requireLogin()) return;

    if (!productKey) {
      dispatch(
        showAlert({
          message: "Product ID is missing. Please refresh the page.",
          type: "error",
        })
      );
      return;
    }

    try {
      setUpdatingWishlist(true);

      if (wishlisted) {
        await API.delete(
          `/users/wishlist/product/${productKey}`
        );

        dispatch(removeWishlistItem(productKey));

        dispatch(
          showAlert({
            message: "Removed from wishlist!",
            type: "success",
          })
        );
      } else {
        const response = await API.post(
          `/users/wishlist/product/${productKey}`
        );

        dispatch(
          addWishlistItem(response.data.product || productInfo)
        );

        dispatch(
          showAlert({
            message: "Added to wishlist!",
            type: "success",
          })
        );
      }
    } catch (error) {
      console.error(
        "Wishlist update error:",
        error.response?.status,
        error.response?.data || error
      );

      if (isAuthError(error)) {
        navigate("/login");
        return;
      }

      if (error.response?.status === 409) {
        dispatch(fetchWishlist());

        dispatch(
          showAlert({
            message: "This product is already in your wishlist.",
            type: "success",
          })
        );

        return;
      }

      dispatch(
        showAlert({
          message:
            error.response?.data?.message ||
            "Unable to update your wishlist. Please try again.",
          type: "error",
        })
      );
    } finally {
      setUpdatingWishlist(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        {/* Product section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-4 sm:p-7 lg:p-10 shadow-sm">

          {/* Product image */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl min-h-[300px] sm:min-h-[430px] flex items-center justify-center p-6 sm:p-10 relative">
            {discount > 0 && (
              <span className="absolute top-4 left-4 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                {discount}% OFF
              </span>
            )}

            <img
              src={productInfo.image}
              alt={productInfo.name}
              className="max-h-[420px] w-full object-contain"
            />
          </div>

          {/* Product information */}
          <div className="flex flex-col justify-center py-2">
            <p className="text-xs font-bold uppercase tracking-widest text-orange-500 text-left">
              {productInfo.category || "Featured Product"}
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mt-3 text-left">
              {productInfo.name}
            </h1>

            {/* Price */}
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                ₹{finalPrice.toLocaleString("en-IN")}
              </span>

              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    ₹{price.toLocaleString("en-IN")}
                  </span>

                  <span className="text-sm font-semibold text-green-600 bg-green-50 dark:bg-green-500/10 px-2.5 py-1 rounded-lg">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="mt-3 w-full text-left">
              {inStock ? (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400 justify-start">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  In stock

                  {stock <= 10 && (
                    <span className="text-orange-500 font-medium">
                      · Only {stock} left
                    </span>
                  )}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-500">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  Currently out of stock
                </span>
              )}
            </div>

            {/* Description */}
            <div className="border-t border-gray-100 dark:border-gray-800 mt-6 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wide text-gray-800 dark:text-gray-200 text-left">
                Product Description
              </h2>

              <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-7 mt-3 text-left">
                {productInfo.description}
              </p>
            </div>

            {/* Highlights */}
            {highlights.length > 0 && (
              <div className="mt-5">
                <h2 className="text-sm font-bold text-gray-800 dark:text-gray-200 text-left">
                  Product Highlights
                </h2>

                <ul className="mt-3 space-y-2">
                  {highlights.map((highlight, index) => (
                    <li
                      key={`${highlight}-${index}`}
                      className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400"
                    >
                      <span className="text-orange-500 mt-0.5">
                        ✓
                      </span>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <button
                onClick={handleAddToCart}
                disabled={!inStock || addingToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white py-3.5 px-5 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiShoppingCart size={19} />
                {addingToCart ? "Adding..." : "Add to Cart"}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={!inStock}
                className="flex-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-200 py-3.5 px-5 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {/* Wishlist button */}
            <button
              onClick={handleWishlist}
              disabled={updatingWishlist}
              className={`w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-xl border font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed ${
                wishlisted
                  ? "border-red-200 bg-red-50 text-red-500 dark:border-red-500/20 dark:bg-red-500/10"
                  : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-orange-400 hover:text-orange-500"
              }`}
            >
              <FiHeart
                size={18}
                className={wishlisted ? "fill-current" : ""}
              />

              {updatingWishlist
                ? "Updating..."
                : wishlisted
                  ? "Remove from Wishlist"
                  : "Add to Wishlist"}
            </button>

            {/* Service information */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FiTruck className="text-orange-500 shrink-0" size={18} />
                <span>Delivery available</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FiShield className="text-orange-500 shrink-0" size={18} />
                <span>Secure payment</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FiRefreshCw className="text-orange-500 shrink-0" size={18} />
                <span>Easy order support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Similar products */}
        <div className="mt-12 sm:mt-16">
          <ProductRow
            list={productInfo.category}
            heading="You May Also Like"
          />
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
