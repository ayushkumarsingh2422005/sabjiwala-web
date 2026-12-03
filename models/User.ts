import { Schema, models, model, type InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    phone: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "admin", "partner"],
      default: "customer",
      index: true,
    },
    passwordHash: { type: String, default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: string };

export const User = models.User || model("User", UserSchema);
