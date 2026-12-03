import { v2 as cloudinary } from "cloudinary";
import { getEnv } from "@/lib/env";

let configured = false;

function ensureConfigured() {
  if (configured) return;
  const env = getEnv();
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export function isCloudinaryConfigured() {
  const env = getEnv();
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET &&
      !env.CLOUDINARY_CLOUD_NAME.includes("dummy"),
  );
}

/** Upload a local/remote image URL or base64 data URI */
export async function uploadImage(
  source: string,
  publicId?: string,
): Promise<{ url: string; publicId: string } | { mocked: true; url: string }> {
  if (!isCloudinaryConfigured()) {
    return {
      mocked: true,
      url: source.startsWith("http") || source.startsWith("/") ? source : "/products/tomato.jpg",
    };
  }

  ensureConfigured();
  const env = getEnv();
  const result = await cloudinary.uploader.upload(source, {
    folder: env.CLOUDINARY_FOLDER,
    public_id: publicId,
    overwrite: true,
  });

  return { url: result.secure_url, publicId: result.public_id };
}

export { cloudinary };
