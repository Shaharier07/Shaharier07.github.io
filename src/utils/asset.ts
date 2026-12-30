/** Address of a file in /public, whatever folder the site is deployed in. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
