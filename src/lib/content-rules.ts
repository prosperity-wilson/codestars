export const PUBLIC_CONTENT_MAX_BYTES = 10 * 1024 * 1024;
export const PUBLIC_CONTENT_TTL_SECONDS = 300;
export const GALLERY_IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp";
export const NEWS_ATTACHMENT_ACCEPT = ".pdf,.docx,.png";

const galleryTypes: Record<string, readonly string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
};

const newsTypes: Record<string, readonly string[]> = {
  "application/pdf": ["pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "image/png": ["png"],
};

function extension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

function validateFile(file: Pick<File, "name" | "size" | "type">, types: Record<string, readonly string[]>, message: string) {
  if (!types[file.type]?.includes(extension(file.name))) throw new Error(message);
  if (file.size <= 0 || file.size > PUBLIC_CONTENT_MAX_BYTES) throw new Error("Each file must be non-empty and no larger than 10 MB.");
}

function matches(bytes: Uint8Array, signature: readonly number[]) {
  return signature.every((byte, index) => bytes[index] === byte);
}

export async function validateGalleryImageContents(file: File): Promise<void> {
  validateFile(file, galleryTypes, "Choose a JPG, PNG or WebP image only.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const valid = file.type === "image/jpeg"
    ? matches(bytes, [0xff, 0xd8, 0xff])
    : file.type === "image/png"
      ? matches(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      : matches(bytes, [0x52, 0x49, 0x46, 0x46]) && matches(bytes.slice(8), [0x57, 0x45, 0x42, 0x50]);
  if (!valid) throw new Error("The image contents do not match its file type.");
}

export async function validateNewsAttachmentContents(file: File): Promise<void> {
  validateFile(file, newsTypes, "Choose a PDF, DOCX or PNG attachment only.");
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const signature = file.type === "application/pdf"
    ? [0x25, 0x50, 0x44, 0x46, 0x2d]
    : file.type === "image/png"
      ? [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
      : [0x50, 0x4b, 0x03, 0x04];
  if (!matches(bytes, signature)) throw new Error("The attachment contents do not match its file type.");
}

export function uploadExtension(fileName: string): string {
  return extension(fileName);
}
