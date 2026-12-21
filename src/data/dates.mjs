// Content dates (YYYY-MM-DD): JSON-LD dateModified and sitemap <lastmod>. Bump a page only when its content changes.
export const SITE_UPDATED = '2026-12-21';
export const PAGE_UPDATED = {};
export const pageUpdated = (path) => PAGE_UPDATED[path] || SITE_UPDATED;
