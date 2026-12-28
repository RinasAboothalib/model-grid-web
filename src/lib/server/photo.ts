import sharp from "sharp"

/** Re-encoding also rejects non-images and strips location data. Null means it wasn't an image. */
export async function toWebp(file: File) {
  return sharp(await file.arrayBuffer(), { limitInputPixels: 30_000_000 })
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer()
    .catch(() => null)
}
