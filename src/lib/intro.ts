/**
 * Session flag for the home intro. Set once it has played, and whenever the
 * visitor moves between pages, so the intro only plays on a fresh opening
 * of the site.
 */
export const INTRO_PLAYED_KEY = "mova:intro-played";

export function markIntroPlayed() {
  try {
    sessionStorage.setItem(INTRO_PLAYED_KEY, "1");
  } catch {}
}
