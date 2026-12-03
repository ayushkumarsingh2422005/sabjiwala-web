import { Schema, models, model, type InferSchemaType } from "mongoose";

const AddressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    landmark: { type: String, default: "" },
    city: { type: String, default: "Indore" },
    pincode: { type: String, default: "" },
    zone: { type: String, default: "" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type AddressDoc = InferSchemaType<typeof AddressSchema> & { _id: string };

export const Address = models.Address || model("Address", AddressSchema);
