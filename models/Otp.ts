import { Schema, models, model, type InferSchemaType } from "mongoose";

const OtpSchema = new Schema(
  {
    phone: { type: String, required: true, index: true },
    codeHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "admin", "partner"],
      default: "customer",
    },
    expiresAt: { type: Date, required: true, index: true },
    attempts: { type: Number, default: 0 },
  },
  { timestamps: true },
);

OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type OtpDoc = InferSchemaType<typeof OtpSchema> & { _id: string };

export const Otp = models.Otp || model("Otp", OtpSchema);
