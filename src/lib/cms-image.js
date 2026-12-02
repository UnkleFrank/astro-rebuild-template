// Turns an image path saved by Pages CMS (e.g. "/src/assets/uploads/truck.jpg") into an
// Astro image, so pages can use <Image> and Astro resizes and compresses it at build time.
const files = import.meta.glob('/src/assets/uploads/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' });

export function cmsImage(path) {
  if (!path) return null;
  const img = files[path];
  // Fail the build rather than ship a broken image; Netlify keeps the last good deploy live.
  if (!img) throw new Error(`Image "${path}" is not in src/assets/uploads. Re-upload it in Pages CMS or clear the field.`);
  return img;
}
