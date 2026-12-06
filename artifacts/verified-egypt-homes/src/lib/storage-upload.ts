function contentTypeFor(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.toLowerCase().split(".").pop();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "mp4") return "video/mp4";
  if (extension === "webm") return "video/webm";
  if (extension === "mov") return "video/quicktime";
  return "application/octet-stream";
}

async function errorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === "string") return body.error;
  } catch {
    // Use the user-facing fallback for non-JSON errors.
  }
  return fallback;
}

export async function uploadListingMedia(file: File): Promise<string> {
  const contentType = contentTypeFor(file);
  const request = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name || "listing-media", size: file.size, contentType }),
  });
  if (!request.ok) throw new Error(await errorMessage(request, "The upload could not be started."));
  const upload = await request.json() as { uploadURL?: string; objectPath?: string };
  if (!upload.uploadURL || !upload.objectPath) throw new Error("The upload service returned an invalid address.");

  const stored = await fetch(upload.uploadURL, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });
  if (!stored.ok) throw new Error("The media file could not be uploaded.");

  const completed = await fetch("/api/storage/uploads/complete", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ objectPath: upload.objectPath }),
  });
  if (!completed.ok) throw new Error(await errorMessage(completed, "The uploaded media could not be verified."));
  const result = await completed.json() as { objectPath?: string };
  if (!result.objectPath) throw new Error("The upload service did not confirm the media file.");
  return result.objectPath;
}
