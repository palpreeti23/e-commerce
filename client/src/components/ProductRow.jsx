
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";

function ProductRow({ list, heading }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");
        setProducts(response.data.products);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      }
    };

    fetchProducts();
  }, []);

  let displayProduct = [];

  if (!list || list === "All") {
    displayProduct = products.slice(10, 16);
  } else {
    displayProduct = products
      .filter((item) => item.category === list)
      .slice(0, 5);
  }

  if (displayProduct.length === 0) return null;

  return (
    <div className="w-full flex flex-col h-auto bg-main-bg text-main-text shadow-md shadow-gray-100 dark:shadow-gray-800">
      <p className="text-2xl font-medium my-2 py-2 md:text-left text-center px-8 ">
        {heading}
      </p>

      <div className="w-full flex items-center justify-around gap-2 flex-wrap space-y-8">
        {displayProduct.map((product) => (
          <div
            key={product._id}
            className={`${list ? "w-[230px]" : ""} w-[200px] h-auto flex-shrink-0 flex flex-wrap`}
          >
            <div className="bg-main-bg rounded-lg pb-2 shadow shadow-gray-200 dark:shadow-gray-800">
              <div className="flex flex-col">
                <Link to={`/product/${product._id}`}>
                  <div className="text-left">
                    <img
                      className={`${list ? "w-60" : ""} w-50 h-50 object-cover rounded-xl`}
                      src={product.image}
                      alt={product.name}
                    />
                    <h2 className="text-lg font-medium px-2">
                      {product.name}
                    </h2>
                  </div>

                  <p className="flex px-2">
                    See More →
                  </p>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductRow;
