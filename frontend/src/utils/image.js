const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
]);

const MAX_RAW_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB raw upload limit
const AVATAR_SIZE = 256;

/**
 * Validate, center-crop to a square, resize to 256x256, and compress an uploaded
 * image file into a compact JPEG data URL suitable for profile avatars.
 */
export function compressAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Please select an image file."));
      return;
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      reject(new Error("Please choose a PNG, JPG, WebP, or GIF image."));
      return;
    }

    if (file.size > MAX_RAW_SIZE_BYTES) {
      reject(new Error("Image must be smaller than 5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("The selected file is not a valid image."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Image processing is not supported in this browser."));
          return;
        }

        // Fill subtle warm background in case source PNG has transparency
        ctx.fillStyle = "#E6F0EC";
        ctx.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);

        // Center-crop source image to square
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = (img.naturalHeight - side) / 2;

        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
