import { environment } from '../../../environments/environment';

const EXTERNAL_CDN_HOSTS = ['espncdn.com', 'jsdelivr.net', 'googleapis.com'];

/**
 * Returns true if the URL points to a third-party external CDN that must never
 * receive first-party correlation or App Check credentials.
 */
export function isExternalCdnUrl(url: string): boolean {
  return EXTERNAL_CDN_HOSTS.some((host) => url.includes(host));
}

/**
 * Returns true only when the request targets our own Fastify microservice API.
 */
export function isFirstPartyApiUrl(url: string): boolean {
  if (isExternalCdnUrl(url)) {
    return false;
  }
  return (
    url.startsWith('/api/') || url.startsWith(environment.API_URL) || url.includes('/gallery/')
  );
}
