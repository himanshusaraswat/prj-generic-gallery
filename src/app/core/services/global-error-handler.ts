import { ErrorHandler, Injectable, inject } from '@angular/core';
import { AnalyticsService } from './analytics.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private analytics = inject(AnalyticsService, { optional: true });

  handleError(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error ?? 'Unknown error');
    const route =
      typeof globalThis.location?.pathname === 'string' ? globalThis.location.pathname : 'unknown';

    this.analytics?.logClientError(message, route);
    console.error('[GlobalErrorHandler]', error);
  }
}
