
import React, { useEffect, useState } from "react";
import API from "../api/axios";
import ProductCard from "./ProductCard";
import { FiArrowRight } from "react-icons/fi";

function PRow({ list, heading }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");

        if (isMounted) {
          setProducts(response.data.products || []);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const displayProducts =
    !list || list === "All"
      ? products.slice(0, 8)
      : products
          .filter(
            (item) =>
              item.category?.toLowerCase() === list.toLowerCase()
          )
          .slice(0, 8);

  if (loading) {
    return (
      <section className="w-full px-5 py-8">
        <div className="h-7 w-48 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
        <div className="mt-5 flex gap-5 overflow-hidden">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-[340px] w-[230px] shrink-0 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!displayProducts.length) return null;

  return (
    <section className="w-full py-1">

      {/* Section Heading */}
      <div className="mb-5 flex items-center justify-between px-5 sm:px-8">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-main-text">
            {heading}
          </h2>

          {/* <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Explore our collection
          </p> */}
        </div>

        <span className="hidden sm:flex items-center gap-1 text-sm font-medium text-gray-500 dark:text-gray-400">
          Scroll to explore
          <FiArrowRight size={16} />
        </span>
      </div>

      {/* Horizontal Product Carousel */}
      <div className="flex gap-5 overflow-x-auto px-5 sm:px-8 pb-5 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {displayProducts.map((product) => (
          <div
            key={product._id || product.id}
            className="snap-start"
          >
            <ProductCard
              product={product}
              className="w-[220px] sm:w-[235px]"
            />
          </div>
        ))}
      </div>

    </section>
  );
}

export default PRow;
