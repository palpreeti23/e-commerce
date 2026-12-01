
import React, { useEffect, useMemo, useState } from "react";
import { ProductCardList, ProductRow } from "../components";
import { useSelector } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { FaShoppingBag, FaSearch, FaBoxOpen } from "react-icons/fa";
import API from "../api/axios";

function ItemsPage() {
  const outletContext = useOutletContext() || {};
  const searchQuery = outletContext.searchQuery ?? "";
  const setSearchQuery = outletContext.setSearchQuery ?? (() => {});

  const selectCategory = useSelector((state) => state.filter.category);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");
        setProducts(response.data.products || []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
        setError("Unable to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectCategory !== "All") {
      setSearchQuery("");
    }
  }, [selectCategory, setSearchQuery]);

  const finalproduct = useMemo(() => {
    let filteredProducts = [...products];

    if (selectCategory !== "All") {
      filteredProducts = filteredProducts.filter(
        (product) => product.category === selectCategory
      );
    }

    if (searchQuery.trim() !== "") {
      filteredProducts = filteredProducts.filter((product) =>
        product.name?.toLowerCase().includes(searchQuery.toLowerCase().trim())
      );
    }

    return filteredProducts;
  }, [products, selectCategory, searchQuery]);

  let itemCat = "";

  if (selectCategory === "Fashion") {
    itemCat = "Books";
  } else if (selectCategory === "Books") {
    itemCat = "Home & Kitchen";
  } else if (selectCategory === "Electronics") {
    itemCat = "Fashion";
  } else if (selectCategory !== "All") {
    itemCat = "Electronics";
  }

  return (
    <main className="flex-1 min-h-screen bg-[#f7f8fc] dark:bg-gray-950">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 md:py-9">

        {/* Page Heading */}
        <section className="mb-7 md:mb-9">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* <div className="w-12 h-12 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm flex items-center justify-center">
                <FaShoppingBag className="text-orange-500 text-xl" />
              </div> */}

              <div className="text-left">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                  {searchQuery
                    ? "Search Results"
                    : selectCategory === "All"
                      ? "Explore Products"
                      : selectCategory}
                </h1>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {searchQuery
                    ? `Showing results for "${searchQuery}"`
                    : "Find something you'll love."}
                </p>
              </div>
            </div>

            {!loading && !error && (
              <div className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-sm text-gray-600 dark:text-gray-300 shadow-sm">
                <FaBoxOpen className="text-gray-400" />
                <span className="font-semibold text-gray-900 dark:text-white">
                  {finalproduct.length}
                </span>
                {finalproduct.length === 1 ? "Product" : "Products"}
              </div>
            )}
          </div>
        </section>

        {/* Products Section */}
        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">

          <div className="px-5 md:px-7 py-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white text-left">
                {searchQuery
                  ? "Matching Products"
                  : selectCategory === "All"
                    ? "All Products"
                    : `${selectCategory} Collection`}
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Browse our collection and discover your favourites.
              </p>
            </div>
          </div>

          <div className="p-4 md:p-6">
            {/* Loading */}
            {loading && (
              <div className="py-16 text-center">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Loading products...
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="py-12 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Product List */}
            {!loading && !error && (
              finalproduct.length > 0 ? (
                <ProductCardList products={finalproduct} />
              ) : (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-5">
                    {searchQuery ? (
                      <FaSearch className="text-2xl text-gray-400" />
                    ) : (
                      <FaBoxOpen className="text-2xl text-gray-400" />
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    No products found
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
                    {searchQuery
                      ? "We couldn't find any products matching your search. Try a different keyword."
                      : "There are currently no products in this category."}
                  </p>
                </div>
              )
            )}
          </div>
        </section>

        {/* Recommended Products */}
        {!loading &&
          !error &&
          selectCategory !== "All" &&
          searchQuery === "" &&
          itemCat && (
            <section className="mt-7 md:mt-9 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="px-5 md:px-7 py-5 border-b border-gray-100 dark:border-gray-800 text-left">
                <h2 className="font-bold text-gray-900 dark:text-white">
                  You Also Might Be Interested In
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Explore more from other collections.
                </p>
              </div>

              <div className="p-4 md:p-6">
                <ProductRow list={itemCat} />
              </div>
            </section>
          )}
      </div>
    </main>
  );
}

export default ItemsPage;
