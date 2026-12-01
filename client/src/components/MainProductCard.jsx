
import React from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";

function MainProductCard({ product }) {
  return (
    <div className="w-[240px] h-[320px] flex-shrink-0 mt-6 group">
      <Link
        to={`/product/${product._id}`}
        className="block w-full h-full"
      >
        <div className="relative w-full h-full rounded-2xl overflow-hidden bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

          {/* Image Section */}
          <div className="h-[235px] bg-gray-50 dark:bg-gray-800/70 flex items-center justify-center p-5 overflow-hidden">
            <img
              src={product.image}
              alt={product.name || product.category || "Product"}
              loading="lazy"
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* Details Section */}
          <div className="px-4 py-4 flex items-center justify-between gap-3 border-t border-gray-100 dark:border-gray-800">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-500 mb-1 text-left">
                {product.category}
              </p>

              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 capitalize truncate text-left">
                {product.name || product.category}
              </h2>
            </div>

            <div className="w-9 h-9 shrink-0 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300">
              <FaArrowRight size={13} />
            </div>
          </div>

        </div>
      </Link>
    </div>
  );
}

export default MainProductCard;
