import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "..", "Config", "config.env") });

const products = [
  { productId: "1", name: "IPHONE 13", price: 2000, image: "/images/product/iphoneimg.jfif", category: "Smartphones", description: "Apple iPhone 13 smartphone.", stock: 50 },
  { productId: "2", name: "SAMSUNG", price: 1050, image: "/images/product/samsungS23.jpg", category: "Smartphones", description: "Samsung S23 smartphone.", stock: 50 },
  { productId: "3", name: "VIVO X-100", price: 1000, image: "/images/product/vivo.jfif", category: "Smartphones", description: "Vivo X-100 smartphone.", stock: 50 },
  { productId: "4", name: "REDMI NOTE 12", price: 2030, image: "/images/product/redmi.jfif", category: "Smartphones", description: "Redmi Note 12 smartphone.", stock: 50 },
  { productId: "5", name: "HP LAPTOP 15", price: 7000, image: "/images/product/hplaptop.jfif", category: "Laptops", description: "HP Laptop 15.", stock: 50 },
  { productId: "6", name: "MAC BOOK AIR M2", price: 6000, image: "/images/product/macbookairm2.jpg", category: "Laptops", description: "Apple MacBook Air M2 laptop.", stock: 50 },
  { productId: "7", name: "ASUS", price: 5500, image: "/images/product/asus.jfif", category: "Laptops", description: "ASUS laptop.", stock: 50 },
  { productId: "8", name: "DELL XPS 13", price: 6400, image: "/images/product/dellxps13.jpg", category: "Laptops", description: "Dell XPS 13 laptop.", stock: 50 },
  { productId: "9", name: "APPLE IPAD", price: 3300, image: "/images/product/appletab.jfif", category: "Tablets", description: "Apple iPad tablet.", stock: 50 },
  { productId: "10", name: "GALAXY IPAD", price: 3000, image: "/images/product/galaxytab.jfif", category: "Tablets", description: "Samsung Galaxy tablet.", stock: 50 },
  { productId: "11", name: "ASUS IPAD", price: 2200, image: "/images/product/asustab.jfif", category: "Tablets", description: "ASUS tablet.", stock: 50 },
  { productId: "12", name: "HAWAI IPAD", price: 2400, image: "/images/product/hawaitab.jfif", category: "Tablets", description: "Huawei tablet.", stock: 50 },
  { productId: "13", name: "BOAT", price: 500, image: "/images/product/boat.jpg", category: "Audio", description: "boAt audio accessory.", stock: 50 },
  { productId: "14", name: "MOXIS", price: 400, image: "/images/product/moxiev20.jpg", category: "Audio", description: "Moxis audio accessory.", stock: 50 },
  { productId: "15", name: "LEAF HEADPHONE", price: 450, image: "/images/product/leafs.jfif", category: "Audio", description: "Leaf headphones.", stock: 50 },
  { productId: "16", name: "SONY HEADPHONE", price: 390, image: "/images/product/sony.jfif", category: "Audio", description: "Sony headphones.", stock: 50 },
];

async function seedProducts() {
  if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is not configured in backend/Config/config.env");
  }

  await mongoose.connect(process.env.MONGO_URL);
  console.log("Connected to MongoDB");

  for (const item of products) {
    await Product.updateOne(
      { productId: item.productId },
      { $set: item },
      { upsert: true, runValidators: true }
    );
  }

  console.log(`Upserted ${products.length} products successfully.`);
  await mongoose.disconnect();
}

seedProducts().catch(async (err) => {
  console.error("Seed error:", err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
