import { endpointHref, siteEndpoints } from './siteEndpoints.js';

/**
 * Main index nav: gallery + static public endpoints (covers stay in the card grid).
 */
export default function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Main">
      <ul className="site-nav__list">
        <li>
          <span className="site-nav__link site-nav__link--current" aria-current="page">
            Gallery
          </span>
        </li>
        {siteEndpoints.map((endpoint) => (
          <li key={endpoint.id}>
            <a className="site-nav__link" href={endpointHref(endpoint.path)}>
              {endpoint.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
