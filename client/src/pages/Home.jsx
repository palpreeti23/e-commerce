
import React, { useEffect, useState } from "react";
import {
  MainBanner,
  ProductList,
  ProductRow,
  Footer,
} from "../components";

import PRow from "../components/PRow";
import API from "../api/axios";

function Home() {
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
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Get one product from each category
  const categoryProducts = [
    ...new Map(
      products.map((product) => [product.category, product])
    ).values(),
  ];

  // Get four products for the featured collection
  const featuredProducts = products.slice(19, 24 );


  return (
    <main className="flex-1 w-full overflow-x-hidden bg-[#f8f9fc] dark:bg-gray-950">
      <div className="w-full">

        {/* Hero Banner */}
        <section className="w-full">
          <MainBanner />
        </section>

        {/* Shop Our Top Categories */}
        <section className="relative bg-white dark:bg-gray-900 py-10 md:py-14 mx-4 sm:mx-8 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm mt-6">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-orange-500 mb-2 text-left">
                  Explore Preetify
                </p>

                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-whit text-left">
                  Shop Our Top Categories
                </h2>

                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mt-2 text-left">
                  Find something you'll love, all in one place.
                </p>
              </div>

              <span className="text-sm text-gray-400 dark:text-gray-500">
                Curated collections for you
              </span>
            </div>

            <div className="rounded-2xl bg-white dark:bg-gray-800/70 border border-gray-100 dark:border-gray-700 p-2 sm:p-4">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <div className="w-9 h-9 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Loading your shopping experience...
                  </p>
                </div>
              ) : error ? (
                <div className="text-center py-14">
                  <p className="text-red-500 font-medium">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-4 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition"
                  >
                    Try Again
                  </button>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-14">
                  <p className="text-gray-500 dark:text-gray-400">
                    No products are available right now.
                  </p>
                </div>
              ) : (
                <ProductList products={categoryProducts} />
              )}
            </div>
          </div>
        </section>

        {/* Promotional Banner */}
        {!loading && !error && products.length > 0 && (
          <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 md:mt-12">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#f8e9df] via-[#f5eee8] to-[#eee4dd] dark:from-gray-800 dark:via-gray-800 dark:to-gray-900 min-h-[220px] md:min-h-[280px] flex items-center">
              
              <div className="relative z-10 px-7 py-10 sm:px-12 md:px-16 max-w-2xl">
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-orange-600 dark:text-orange-400 mb-3">
                  The Preetify Edit
                </p>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
                  A Little Something
                  <br />
                  For Your Wardrobe
                </h2>

                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-4 max-w-md">
                  Discover styles you'll love and find your next favourite look.
                </p>

                <a
                  href="#featured-collection"
                  className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-lg bg-gray-900 hover:bg-orange-600 dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-sm font-semibold transition-all duration-300"
                >
                  Explore Collection
                  <span>→</span>
                </a>
              </div>

              <div className="absolute right-0 top-0 h-full w-1/3 opacity-20 dark:opacity-10">
                <div className="absolute -right-16 -top-20 w-64 h-64 rounded-full border-[35px] border-orange-400" />
                <div className="absolute right-12 bottom-[-100px] w-64 h-64 rounded-full border-[35px] border-orange-300" />
              </div>
            </div>
          </section>
        )}

        {/* Shopping Rows */}
        {!loading && !error && products.length > 0 && (
          <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-8 py-8 md:py-12 space-y-10 md:space-y-14">

            {/* Keep Shopping For */}
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden py-5 md:py-7">
              <div className="px-5 md:px-7 mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-1 h-6 bg-orange-500 rounded-full" />
                  <span className="text-xs font-bold tracking-widest uppercase text-orange-500">
                    Your shopping journey
                  </span>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white text-left">
                  Keep Shopping For
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-left">
                  Pick up where you left off.
                </p>
              </div>

              <ProductRow />
            </section>

            {/* Featured Collection Grid */}
            <section
              id="featured-collection"
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden py-6 md:py-8"
            >
              <div className="px-5 md:px-7 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-1 h-6 bg-orange-500 rounded-full" />
                  <span className="text-xs font-bold tracking-widest uppercase text-orange-500">
                    Selected for you
                  </span>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white text-left">
                  Featured Collection
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-left">
                  Explore some of our latest additions.
                </p>
              </div>

              <div className="px-3 sm:px-5">
                <ProductList products={featuredProducts} />
              </div>
            </section>

            {/* Fashion Collection */}
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden py-5 md:py-7">
              <div className="px-5 md:px-7 mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-1 h-6 bg-orange-500 rounded-full" />
                  <span className="text-xs font-bold tracking-widest uppercase text-orange-500">
                    Trending collection
                  </span>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white text-left">
                  Best Sellers in Clothing & Accessories
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-left">
                  Refresh your style with popular picks.
                </p>
              </div>

              <ProductRow list="Fashion" />
            </section>

            {/* More Picks */}
            <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden py-5 md:py-7">
              <div className="px-5 md:px-7 mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-1 h-6 bg-orange-500 rounded-full" />
                  <span className="text-xs font-bold tracking-widest uppercase text-orange-500">
                    Handpicked for you
                  </span>
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-whiteb text-left">
                  More Top Picks For You
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-left">
                  Discover more products worth exploring.
                </p>
              </div>

              <PRow />
            </section>
          </div>
        )}

        {/* Shopping Benefits */}
        <section className="bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800 py-8 md:py-10">
          <div className="max-w-[1400px] mx-auto px-5 grid grid-cols-1 sm:grid-cols-3 gap-7">

            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-500 text-xl">
                🚚
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  Convenient Shopping
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Shop from the comfort of home
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 text-xl">
                🔒
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  Secure Payments
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Secure online payment options
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 text-xl">
                ✨
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  Discover More
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Explore products you'll love
                </p>
              </div>
            </div>

          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}

export default Home;
