import { HttpInterceptorFn } from '@angular/common/http';
import { isFirstPartyApiUrl } from '../utils/api-url.util';

function generateCorrelationId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Attaches X-Request-Id exclusively to first-party API calls so browser sessions
 * stitch cleanly to Cloud Run request logs without breaking CORS on external CDNs.
 */
export const correlationInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isFirstPartyApiUrl(req.url) || req.headers.has('X-Request-Id')) {
    return next(req);
  }

  const cloned = req.clone({
    setHeaders: {
      'X-Request-Id': generateCorrelationId()
    }
  });
  return next(cloned);
};
