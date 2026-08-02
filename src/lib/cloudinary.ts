/**
 * Unsigned Cloudinary uploads from the browser.
 * Configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and an unsigned upload preset;
 * without them the add-property form keeps working with local object URLs.
 */

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

export async function uploadImage(file: File): Promise<UploadedImage> {
  if (!isCloudinaryConfigured) {
    // Demo mode — preview locally so the flow is still testable.
    return {
      url: URL.createObjectURL(file),
      publicId: `local/${file.name}`,
      width: 0,
      height: 0,
    };
  }

  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", uploadPreset!);
  body.append("folder", "cloudaise/properties");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body },
  );

  if (!res.ok) throw new Error(`Cloudinary upload failed (${res.status})`);

  const json = await res.json();
  return {
    url: json.secure_url as string,
    publicId: json.public_id as string,
    width: json.width as number,
    height: json.height as number,
  };
}

/** Build a transformed delivery URL for an already-uploaded asset. */
export function cldUrl(
  publicId: string,
  { width = 1200, height, quality = "auto", crop = "fill" } = {} as {
    width?: number;
    height?: number;
    quality?: string;
    crop?: string;
  },
): string {
  if (!cloudName) return publicId;
  const parts = [`f_auto`, `q_${quality}`, `c_${crop}`, `w_${width}`];
  if (height) parts.push(`h_${height}`);
  return `https://res.cloudinary.com/${cloudName}/image/upload/${parts.join(",")}/${publicId}`;
}
