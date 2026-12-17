import slugifyLib from 'slugify';

export const slugify = (text = '') => slugifyLib(text, { lower: true, strict: true, locale: 'vi', trim: true });

// Trả về slug chưa ai dùng: "abc" → "abc-2" → "abc-3"...
export async function uniqueSlug(Model, base, excludeId) {
  const root = slugify(base) || 'bai-viet';
  let slug = root;
  for (let i = 2; await Model.exists({ slug, _id: { $ne: excludeId } }); i += 1) slug = `${root}-${i}`;
  return slug;
}
