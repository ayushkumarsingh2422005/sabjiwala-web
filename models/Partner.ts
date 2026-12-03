import { Schema, models, model, type InferSchemaType } from "mongoose";

const PartnerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    zone: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type PartnerDoc = InferSchemaType<typeof PartnerSchema> & { _id: string };

export const Partner = models.Partner || model("Partner", PartnerSchema);
