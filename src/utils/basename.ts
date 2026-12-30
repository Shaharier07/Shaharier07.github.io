/** The site's folder without its trailing slash. The server and browser must agree on it, or links would differ. */
export const basename = import.meta.env.BASE_URL.replace(/\/+$/, '');
