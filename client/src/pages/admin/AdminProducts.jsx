import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiX,
  FiPackage,
  FiRefreshCw,
  FiStar,
  FiUploadCloud,
} from "react-icons/fi";
import API from "../../api/axios";

const initialForm = {
  name: "",
  description: "",
  price: "",
  discount: "",
  stock: "",
  category: "",
  highlights: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-orange-950";

const labelClass =
  "mb-2 block text-left text-sm font-semibold text-gray-700 dark:text-gray-200";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");

  // Fetch products
  const fetchProducts = async () => {
    try {
      setError("");
      setLoading(true);

      const response = await API.get("/products/");
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Clean up temporary image preview URLs
  const clearPreviewUrl = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
  };

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Search products
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return products;

    return products.filter((product) =>
      [
        product.name,
        product.category,
        product.description,
        ...(Array.isArray(product.highlights)
          ? product.highlights
          : []),
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [products, search]);

  // Open add product form
  const openAddForm = () => {
    clearPreviewUrl();

    setEditingProduct(null);
    setForm({ ...initialForm });
    setImage(null);
    setPreview("");
    setFormError("");
    setShowForm(true);
  };

  // Open edit product form
  const openEditForm = (product) => {
    clearPreviewUrl();

    setEditingProduct(product);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      discount: product.discount ?? 0,
      stock: product.stock ?? "",
      category: product.category || "",
      highlights: Array.isArray(product.highlights)
        ? product.highlights.join("\n")
        : "",
    });

    setImage(null);
    setPreview(product.image || "");
    setFormError("");
    setShowForm(true);
  };

  // Close form
  const closeForm = () => {
    if (saving) return;

    clearPreviewUrl();

    setShowForm(false);
    setEditingProduct(null);
    setForm({ ...initialForm });
    setImage(null);
    setPreview("");
    setFormError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setFormError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setFormError("Image size should be less than 5 MB.");
      e.target.value = "";
      return;
    }

    clearPreviewUrl();

    const objectUrl = URL.createObjectURL(selectedFile);
    previewUrlRef.current = objectUrl;

    setFormError("");
    setImage(selectedFile);
    setPreview(objectUrl);
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const price = Number(form.price);
    const stock = Number(form.stock);
    const discount = form.discount === "" ? 0 : Number(form.discount);

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      form.price === "" ||
      form.stock === ""
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError(
        "Stock must be a whole number and cannot be negative."
      );
      return;
    }

    if (
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100
    ) {
      setFormError("Discount must be between 0 and 100.");
      return;
    }

    if (!editingProduct && !image) {
      setFormError("Please upload a product image.");
      return;
    }

    // Convert textarea lines into an array
    const validHighlights = form.highlights
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const formData = new FormData();

    formData.append("name", form.name.trim());
    formData.append("description", form.description.trim());
    formData.append("price", String(price));
    formData.append("discount", String(discount));
    formData.append("stock", String(stock));
    formData.append("category", form.category.trim());
    formData.append("highlights", JSON.stringify(validHighlights));

    if (image) {
      formData.append("image", image);
    }

    try {
      setSaving(true);

      if (editingProduct) {
        await API.patch(
          `/products/product/${editingProduct._id}`,
          formData
        );
      } else {
        await API.post("/products/product", formData);
      }

      clearPreviewUrl();

      setShowForm(false);
      setEditingProduct(null);
      setForm({ ...initialForm });
      setImage(null);
      setPreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchProducts();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
        "Something went wrong while saving the product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete product
  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      await API.delete(`/products/product/${product._id}`);

      setProducts((previous) =>
        previous.filter((item) => item._id !== product._id)
      );
    } catch (err) {
      window.alert(
        err.response?.data?.message || "Unable to delete product."
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="text-left">
          <p className="text-sm font-medium text-orange-500">
            Store management
          </p>

          <h1 className="mt-1 text-2xl font-bold">Products</h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage your store products, prices and inventory.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          <FiPlus size={18} />
          Add Product
        </button>
      </div>

      {/* Search and count */}
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredProducts.length} of {products.length} products
        </div>

        <div className="relative w-full sm:max-w-sm">
          <FiSearch
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-orange-400 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
      </div>

      {/* Product list */}
      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center text-gray-500 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <FiRefreshCw
            className="mx-auto mb-3 animate-spin"
            size={24}
          />
          Loading products...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
          {error}

          <button
            onClick={fetchProducts}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <FiPackage
            className="mx-auto mb-4 text-gray-400"
            size={36}
          />

          <h3 className="font-semibold">
            {search ? "No matching products" : "No products yet"}
          </h3>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {search
              ? "Try searching with a different name, category or highlight."
              : "Add your first product to your store."}
          </p>

          {!search && (
            <button
              onClick={openAddForm}
              className="mt-5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Add your first product
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-gray-800/60">
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Discount</th>
                <th className="px-5 py-4">Stock</th>
              
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product._id}
                  className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-14 rounded-xl border border-gray-100 object-cover dark:border-gray-700"
                      />

                      <div className="max-w-[220px]">
                        <p className="truncate font-semibold">
                          {product.name}
                        </p>

                        <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {product.category || "—"}
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    {Number(product.discount) > 0 ? (
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600 dark:bg-green-950/40 dark:text-green-400">
                        {product.discount}% OFF
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${product.stock === 0
                          ? "bg-red-100 text-red-600"
                          : product.stock <= 5
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                    >
                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} available`}
                    </span>
                  </td>

          

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditForm(product)}
                        title="Edit product"
                        className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-orange-950"
                      >
                        <FiEdit2 size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(product)}
                        title="Delete product"
                        className="rounded-lg border border-gray-200 p-2.5 text-red-500 transition hover:border-red-200 hover:bg-red-50 dark:border-gray-700 dark:hover:bg-red-950"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="text-left">
                <h2 className="text-xl font-bold">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Enter the product details below.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {/* Image upload */}
              <div className="text-left">
                <label className={labelClass}>
                  Product Image {!editingProduct && "*"}
                </label>

                <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-gray-200 p-5 dark:border-gray-700 sm:flex-row">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Product preview"
                      className="h-28 w-28 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-gray-100 text-gray-400 dark:bg-gray-800">
                      <FiPackage size={36} />
                    </div>
                  )}

                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium">
                      {image
                        ? image.name
                        : editingProduct
                          ? "Current product image"
                          : "Upload a product image"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      JPG, PNG or WEBP. Maximum size: 5 MB.
                    </p>

                    <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-100 dark:bg-orange-950/40 dark:text-orange-400">
                      <FiUploadCloud size={15} />
                      Choose Image

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    {editingProduct && (
                      <p className="mt-2 text-xs text-gray-400">
                        Leave empty to keep the existing image.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Product name and category */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="text-left">
                  <label className={labelClass}>Product Name *</label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    className={inputClass}
                  />
                </div>

                <div className="text-left">
                  <label className={labelClass}>Category *</label>

                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Fashion, Electronics"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="text-left">
                <label className={labelClass}>Description *</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe your product..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* Product highlights */}
              <div className="rounded-xl border border-gray-200 p-5 text-left dark:border-gray-700">
                <div className="mb-3">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <FiStar className="text-orange-500" size={16} />
                    Product Highlights
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                    Add the important features of your product. Enter each
                    highlight on a new line. You can copy and paste multiple
                    highlights at once.
                  </p>
                </div>

                <textarea
                  name="highlights"
                  value={form.highlights}
                  onChange={handleChange}
                  rows={6}
                  placeholder={`Premium textured pattern
Classic spread collar
Full button-down closure
Long sleeves with button cuffs
Versatile black color
Perfect for casual and evening wear`}
                  className={`${inputClass} resize-y leading-7`}
                />

                <p className="mt-2 text-xs text-gray-400">
                  {
                    form.highlights
                      .split(/\r?\n/)
                      .filter((item) => item.trim()).length
                  }{" "}
                  highlights added
                </p>
              </div>

              {/* Price, discount and stock */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="text-left">
                  <label className={labelClass}>Price (₹) *</label>

                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    placeholder="Enter price"
                    className={inputClass}
                  />
                </div>

                <div className="text-left">
                  <label className={labelClass}>Discount (%)</label>

                  <input
                    type="number"
                    name="discount"
                    value={form.discount}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="1"
                    placeholder="e.g. 20"
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Optional. Enter 0 if no discount applies.
                  </p>
                </div>

                <div className="text-left">
                  <label className={labelClass}>Available Stock *</label>

                  <input
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    placeholder="Enter quantity"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Error */}
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30">
                  {formError}
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end dark:border-gray-800">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;