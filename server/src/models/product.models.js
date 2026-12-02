import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: { type: Number, min: 0 , default:0},
    rating: {
  type: Number,
  min: 0,
  max: 5,
  default: 0,
},
discount: {
  type: Number,
  min: 0,
  max: 100,
  default: 0,
},
highlights: {
  type: [String],
  default: [],
},
    image: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);
export default Product;
