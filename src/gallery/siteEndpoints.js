/**
 * Static site pages under `public/` (outside React Router). Paths are relative
 * to Vite `BASE_URL` and must end with `/` when they resolve to a directory.
 *
 * @typedef {{ id: string, label: string, path: string }} SiteEndpoint
 */

/** @type {SiteEndpoint[]} */
export const siteEndpoints = [
  {
    id: 'feedback-units-8-9',
    label: 'Units 8–9 feedback',
    path: 'feedback/units-8-9/',
  },
];

/**
 * Absolute href for a static endpoint under the deployed base.
 *
 * @param {string} path
 * @returns {string}
 */
export function endpointHref(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
