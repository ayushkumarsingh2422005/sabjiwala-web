import { Schema, models, model, type InferSchemaType } from "mongoose";

const ProductSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["vegetable", "seed"], required: true, index: true },
    unit: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    organic: { type: Boolean, default: true },
    description: { type: String, default: "" },
    images: [{ type: String }],
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof ProductSchema> & { _id: string };

export const Product = models.Product || model("Product", ProductSchema);
