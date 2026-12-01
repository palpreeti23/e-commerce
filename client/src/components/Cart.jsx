
import React from "react";
import { Link } from "react-router-dom";
import { FiMinus, FiPlus, FiTrash2, FiCheck } from "react-icons/fi";

function Cart({
  item,
  selected = false,
  onSelect,
  onQuantityChange,
  onRemove,
}) {
  if (!item) return null;

  const productId = String(item._id || item.id || "");
  const price = Number(item.price) || 0;
  const discount = Number(item.discount) || 0;
  const quantity = Number(item.quantity) || 1;
  const stock = item.stock == null ? null : Number(item.stock);

  const finalPrice = Math.round(price - (price * discount) / 100);
  const isInStock = stock === null || stock > 0;
  const canIncrease = stock === null || quantity < stock;

  const handleSelect = () => {
    if (productId && typeof onSelect === "function") {
      onSelect(productId);
    }
  };

  const handleQuantity = (change) => {
    if (typeof onQuantityChange === "function") {
      onQuantityChange(item, change);
    }
  };

  const handleRemove = () => {
    if (productId && typeof onRemove === "function") {
      onRemove(productId);
    }
  };

  return (
    <article
      className={`bg-white dark:bg-gray-900 border rounded-2xl p-4 sm:p-5 shadow-sm transition ${
        selected
          ? "border-orange-400 ring-1 ring-orange-400/20"
          : "border-gray-200 dark:border-gray-800"
      }`}
    >
      <div className="flex gap-3 sm:gap-5">
        <button
          type="button"
          onClick={handleSelect}
          aria-label={`Select ${item.name || "product"}`}
          aria-pressed={selected}
          className={`w-5 h-5 mt-1 shrink-0 rounded-md border flex items-center justify-center transition ${
            selected
              ? "bg-orange-500 border-orange-500 text-white"
              : "border-gray-300 dark:border-gray-600 hover:border-orange-500"
          }`}
        >
          {selected && <FiCheck size={13} />}
        </button>

        <Link
          to={`/product/${productId}`}
          className="w-24 h-28 sm:w-36 sm:h-36 shrink-0 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center p-2"
        >
          <img
            src={item.image}
            alt={item.name || "Product"}
            className="w-full h-full object-contain"
          />
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <Link
                to={`/product/${productId}`}
                className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white hover:text-orange-500 transition line-clamp-2"
              >
                {item.name}
              </Link>

              <p
                className={`text-xs font-medium mt-2 ${
                  isInStock
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-500"
                }`}
              >
                {isInStock ? "In stock" : "Out of stock"}
              </p>
            </div>

            <div className="mt-2 sm:mt-0 sm:text-right shrink-0">
              <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                ₹{finalPrice.toLocaleString("en-IN")}
              </p>

              {discount > 0 && (
                <div className="flex sm:justify-end items-center gap-2 mt-1">
                  <span className="text-xs text-gray-400 line-through">
                    ₹{price.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs font-semibold text-green-600">
                    {discount}% off
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() => handleQuantity(-1)}
                aria-label="Decrease quantity"
                className="w-9 h-9 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <FiMinus size={14} />
              </button>

              <span className="w-10 text-center text-sm font-semibold text-gray-900 dark:text-white">
                {quantity}
              </span>

              <button
                type="button"
                disabled={!canIncrease || !isInStock}
                onClick={() => handleQuantity(1)}
                aria-label="Increase quantity"
                className="w-9 h-9 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <FiPlus size={14} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-red-500 hover:text-red-600 transition"
            >
              <FiTrash2 size={15} />
              Remove
            </button>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 mt-4 pt-3 flex justify-between items-center">
            <span className="text-xs text-gray-500">Item total</span>
            <span className="text-sm font-bold text-gray-800 dark:text-gray-200">
              ₹{(finalPrice * quantity).toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export default Cart;
