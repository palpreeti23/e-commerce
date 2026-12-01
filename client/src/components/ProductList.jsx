import React from "react";
import MainProductCard from "./MainProductCard";

function ProductList({ products }) {
const product = products?.slice(0, 5) || [];
  return (
    <div className="flex flex-col">
      <div className="w-full flex flex-wrap gap-2 justify-around ">
        {product?.map((productInfo) => (
          <MainProductCard key={productInfo._id} product={productInfo} />
        ))}
      </div>
    </div>
  );
}

export default ProductList;
