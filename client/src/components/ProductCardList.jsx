
import React from "react";
import ProductCard from "./ProductCard";

function ProductCardList({ products = [] }) {
  if (!products.length) return null;

  return (
    <div className="w-full px-4 py-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 justify-items-center">
        {products.map((product) => (
          <ProductCard
            key={product._id || product.id}
            product={product}
            className="w-full max-w-[280px]"
          />
        ))}
      </div>
    </div>
  );
}

export default ProductCardList;

