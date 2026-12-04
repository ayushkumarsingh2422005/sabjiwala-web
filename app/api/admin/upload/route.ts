import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require";
import { uploadImage } from "@/lib/cloudinary";

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "file is required" },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const dataUri = `data:${file.type || "image/jpeg"};base64,${base64}`;
    const uploaded = await uploadImage(dataUri);

    if ("mocked" in uploaded && uploaded.mocked) {
      return NextResponse.json({
        ok: true,
        mocked: true,
        url: uploaded.url,
        message: "Cloudinary not configured — using placeholder",
      });
    }

    return NextResponse.json({
      ok: true,
      url: uploaded.url,
      publicId: "publicId" in uploaded ? uploaded.publicId : undefined,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
