import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { products as mockProducts } from "../lib/mock-data";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing in .env.local");

  await mongoose.connect(uri);
  console.log("Connected:", uri);

  const { User } = await import("../models/User");
  const { Product } = await import("../models/Product");
  const { Category } = await import("../models/Category");
  const { Settings } = await import("../models/Settings");
  const { Partner } = await import("../models/Partner");

  const adminPhone = (process.env.ADMIN_PHONE || "9999999999").replace(/\D/g, "").slice(-10);
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "Nakai Organic Admin";

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const admin = await User.findOneAndUpdate(
    { phone: adminPhone },
    {
      phone: adminPhone,
      name: adminName,
      role: "admin",
      passwordHash,
      active: true,
    },
    { upsert: true, new: true },
  );
  console.log("Admin:", admin.phone);

  const partnerPhone = "9811122233";
  let partnerUser = await User.findOne({ phone: partnerPhone });
  if (!partnerUser) {
    partnerUser = await User.create({
      phone: partnerPhone,
      name: "Vikram Singh",
      role: "partner",
      active: true,
    });
  }
  await Partner.findOneAndUpdate(
    { userId: partnerUser._id },
    {
      userId: partnerUser._id,
      name: "Vikram Singh",
      phone: partnerPhone,
      zone: "North Indore",
      active: true,
    },
    { upsert: true },
  );
  console.log("Partner:", partnerPhone);

  await Category.findOneAndUpdate(
    { slug: "vegetables" },
    { name: "Vegetables", slug: "vegetables", type: "vegetable", active: true },
    { upsert: true },
  );
  await Category.findOneAndUpdate(
    { slug: "seeds" },
    { name: "Seeds", slug: "seeds", type: "seed", active: true },
    { upsert: true },
  );

  for (const p of mockProducts) {
    await Product.findOneAndUpdate(
      { slug: p.slug },
      {
        slug: p.slug,
        name: p.name,
        type: p.type,
        unit: p.unit,
        price: p.price,
        stock: p.stock,
        organic: p.organic,
        description: p.description,
        images: [p.image],
        active: true,
      },
      { upsert: true },
    );
  }
  console.log(`Products upserted: ${mockProducts.length}`);

  await Settings.findOneAndUpdate(
    { key: "global" },
    {
      key: "global",
      minOrder: 99,
      deliveryFee: 30,
      codFee: 20,
      serviceAreas: "Indore — North, Central, South",
      businessName: "Nakai Organic",
    },
    { upsert: true },
  );

  console.log("Seed complete.");
  console.log("Demo OTP (BREVO_MOCK): 123456");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
