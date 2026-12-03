import { Schema, models, model, type InferSchemaType } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    type: { type: String, enum: ["vegetable", "seed", "all"], default: "all" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type CategoryDoc = InferSchemaType<typeof CategorySchema> & {
  _id: string;
};

export const Category = models.Category || model("Category", CategorySchema);
