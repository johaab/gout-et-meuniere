// Public facts about the site, for search engines and link previews.
export const SITE_URL = 'https://goutetmeuniere.ch';
export const SITE_NAME = 'Goût&Meunière';
/** What people type to find us: the accent and the & are often left out. */
export const SITE_ALT_NAMES = ['Goût et Meunière', 'Gout et Meuniere', 'goutetmeuniere'];
/** Search title of the home page: the name alone says nothing about filets de perche. */
export const HOME_TITLE = `${SITE_NAME} · Filets de perche à Lausanne`;
export const DEFAULT_DESCRIPTION =
	'Des amis goûtent et notent les menus de filets de perche servis à midi autour de Lausanne.';

/** Pages listed in the sitemap: public and worth finding. */
export const PUBLIC_PATHS = ['/', '/rankings', '/restaurants', '/restaurants/suggest', '/contact'];
