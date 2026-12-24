/** `Post` → `Post | Site`; leaves titles that already contain the site name. */
export function formatTitle(title: string | undefined, siteName: string) {
  if (!title) return siteName
  return title.includes(siteName) ? title : `${title} | ${siteName}`
}
