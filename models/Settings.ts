import { Schema, models, model, type InferSchemaType } from "mongoose";

const SettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    minOrder: { type: Number, default: 99 },
    deliveryFee: { type: Number, default: 30 },
    codFee: { type: Number, default: 20 },
    serviceAreas: { type: String, default: "Indore — North, Central, South" },
    telegramChatId: { type: String, default: "" },
    businessName: { type: String, default: "Nakai Organic" },
  },
  { timestamps: true },
);

export type SettingsDoc = InferSchemaType<typeof SettingsSchema> & {
  _id: string;
};

export const Settings = models.Settings || model("Settings", SettingsSchema);
