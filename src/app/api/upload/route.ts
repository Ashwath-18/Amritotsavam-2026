import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";
import { uploadImageFile } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return jsonError("No image file provided.", 400);
    }

    const url = await uploadImageFile(file);
    return jsonOk({ url }, "Image uploaded successfully");
  } catch (error) {
    console.error("[UPLOAD/POST]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to upload image.",
      400
    );
  }
}
