/**
 * Public author profile for Pdora.
 *
 * Fill these in ONLY with real, owner-approved information. While a field is
 * null nothing is rendered and no structured data is emitted, so the site never
 * shows invented credentials, experience or photos.
 */
export type SiteAuthor = {
  /** Real public name, e.g. the site owner's name. */
  name: string | null;
  /** Short role shown under the name, e.g. "Founder". Only if true. */
  role: string | null;
  /** Owner-written biography (plain text, 1-3 short paragraphs). */
  bio: string | null;
  /** Path under /public to an owner-approved photograph. */
  photo: string | null;
  /** Optional real profile links (LinkedIn, GitHub, etc.). */
  sameAs: string[];
};

export const siteAuthor: SiteAuthor = {
  name: null,
  role: null,
  bio: null,
  photo: null,
  sameAs: [],
};

export function hasPublicAuthor(author: SiteAuthor = siteAuthor): boolean {
  return Boolean(author.name && author.bio);
}
