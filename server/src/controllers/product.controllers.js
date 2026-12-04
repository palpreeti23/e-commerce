
import Product from "../models/product.models.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

// Parse and validate product highlights
const parseHighlights = (value) => {
  if (value === undefined || value === null || value === "") {
    return [];
  }

  let parsedHighlights;

  try {
    parsedHighlights =
      typeof value === "string" ? JSON.parse(value) : value;
  } catch {
    throw new Error("Invalid highlights format!");
  }

  if (!Array.isArray(parsedHighlights)) {
    throw new Error("Highlights must be an array!");
  }

  return parsedHighlights
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
};

// Parse and validate discount percentage
const parseDiscount = (value) => {
  if (value === undefined || value === null || value === "") {
    return 0;
  }

  const discount = Number(value);

  if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
    throw new Error("Discount must be between 0 and 100!");
  }

  return discount;
};

// Add product
async function addProduct(req, res) {
  try {
    const {
      name,
      description,
      price,
      stock,
      category,
      discount,
      highlights,
    } = req.body;

    if (
      !name?.trim() ||
      !description?.trim() ||
      price === undefined ||
      price === "" ||
      stock === undefined ||
      stock === "" ||
      !category?.trim() ||
      !req.file
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product details and image!",
      });
    }

    const productPrice = Number(price);
    const productStock = Number(stock);
    const productDiscount = parseDiscount(discount);

    if (
      !Number.isFinite(productPrice) ||
      productPrice <= 0 ||
      !Number.isInteger(productStock) ||
      productStock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid price and stock!",
      });
    }

    const productHighlights = parseHighlights(highlights);

    const uploadedImage = await uploadToCloudinary(req.file.buffer);

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: productPrice,
      discount: productDiscount,
      stock: productStock,
      category: category.trim(),
      image: uploadedImage.secure_url,
      highlights: productHighlights,
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully!",
      product,
    });
  } catch (error) {
    console.error("Error adding product", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Error adding product!",
    });
  }
}

// Get all products
async function getAllProduct(req, res) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Fetched all products successfully!",
      products,
    });
  } catch (error) {
    console.log("Error getting all product", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching all products!",
    });
  }
}

// Get single product
async function getSingleProduct(req, res) {
  try {
    const id = req.params.id;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Fetched the product successfully!",
      product,
    });
  } catch (error) {
    console.log("Error getting the product", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching the product!",
    });
  }
}

// Update product
async function updateProduct(req, res) {
  try {
    const id = req.params.id;
    const updateForm = {};

    const allowedFields = [
      "name",
      "description",
      "price",
      "discount",
      "stock",
      "category",
    ];

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        if (key === "price" || key === "discount" || key === "stock") {
          updateForm[key] =
            req.body[key] === "" && key === "discount"
              ? 0
              : Number(req.body[key]);
        } else {
          if (typeof req.body[key] !== "string") {
            return res.status(400).json({
              success: false,
              message: `Invalid ${key} format!`,
            });
          }

          updateForm[key] = req.body[key].trim();
        }
      }
    }

    // Update highlights separately
    if (req.body.highlights !== undefined) {
      updateForm.highlights = parseHighlights(req.body.highlights);
    }

    // Validate price
    if (
      updateForm.price !== undefined &&
      (!Number.isFinite(updateForm.price) || updateForm.price <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid product price!",
      });
    }

    // Validate discount
    if (
      updateForm.discount !== undefined &&
      (!Number.isFinite(updateForm.discount) ||
        updateForm.discount < 0 ||
        updateForm.discount > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount must be between 0 and 100!",
      });
    }

    // Validate stock
    if (
      updateForm.stock !== undefined &&
      (!Number.isInteger(updateForm.stock) || updateForm.stock < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid stock!",
      });
    }

    // Upload new image if provided
    if (req.file) {
      const uploadedImage = await uploadToCloudinary(req.file.buffer);
      updateForm.image = uploadedImage.secure_url;
    }

    const product = await Product.findByIdAndUpdate(id, updateForm, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Updated the product successfully!",
      product,
    });
  } catch (error) {
    console.error("Error updating product", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Error updating the product!",
    });
  }
}

// Delete product
async function deleteProduct(req, res) {
  try {
    const id = req.params.id;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Deleted the product successfully!",
      product,
    });
  } catch (error) {
    console.error("Error deleting product", error);

    return res.status(500).json({
      success: false,
      message: "Error deleting product!",
    });
  }
}

export {
  addProduct,
  getAllProduct,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
