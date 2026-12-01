
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import DBConnect from "./db/db.js";
import Product from "./models/product.models.js";
import uploadToCloudinary from "./utils/uploadToCloudinary.js";
import products from "../../client/src/data/products.js";

console.log("Total products found:", products.length);

async function migrateProducts() {
  const failedProducts = [];
  let migratedCount = 0;
  let skippedCount = 0;

  try {
    await DBConnect();

    for (const item of products) {
      try {
        console.log(`\nMigrating: ${item.title}`);

        // Check if product already exists
        const existingProduct = await Product.findOne({
          name: item.title.toLowerCase(),
          category: item.category,
        });

        if (existingProduct) {
          console.log(`Already exists, skipping: ${item.title}`);
          skippedCount++;
          continue;
        }

        // Download product image
        const imageResponse = await fetch(item.image);

        if (!imageResponse.ok) {
          throw new Error(
            `Image download failed: ${imageResponse.status}`,
          );
        }

        const imageBuffer = Buffer.from(
          await imageResponse.arrayBuffer(),
        );

        // Upload image to Cloudinary
        const cloudinaryResponse =
          await uploadToCloudinary(imageBuffer);

        // Save product in MongoDB
        await Product.create({
          name: item.title,
          description: item.description,
          price: item.price,
          image: cloudinaryResponse.secure_url,
          category: item.category,
          rating: item.rating ?? 0,
          discount: item.discount ?? 0,
          highlight: item.highlight ?? [],
          stock: 0,
        });

        console.log(`Successfully migrated: ${item.title}`);
        migratedCount++;
      } catch (error) {
        console.error(`Failed: ${item.title}`, error.message);

        failedProducts.push({
          title: item.title,
          error: error.message,
        });

        continue;
      }
    }

    console.log("\n========== MIGRATION SUMMARY ==========");
    console.log("Total products:", products.length);
    console.log("Successfully migrated:", migratedCount);
    console.log("Already existed:", skippedCount);
    console.log("Failed:", failedProducts.length);

    if (failedProducts.length > 0) {
      console.log("\nProducts that need attention:");

      failedProducts.forEach((item) => {
        console.log(`- ${item.title}: ${item.error}`);
      });
    }
  } catch (error) {
    console.error("Migration error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\nDatabase connection closed.");
  }
}

migrateProducts();
