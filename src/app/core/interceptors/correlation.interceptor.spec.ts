import { HttpRequest, HttpResponse } from '@angular/common/http';
import { correlationInterceptor } from './correlation.interceptor';
import { of } from 'rxjs';
import { describe, it, expect } from 'vitest';

describe('correlationInterceptor', () => {
  it('should attach X-Request-Id header to first-party /api/ requests', async () => {
    const req = new HttpRequest('GET', '/api/gallery/marvel');

    await new Promise<void>((resolve) => {
      correlationInterceptor(req, (reqTransformed) => {
        const requestId = reqTransformed.headers.get('X-Request-Id');
        expect(requestId).toBeTruthy();
        expect(requestId!.length).toBeGreaterThan(8);
        resolve();
        return of(new HttpResponse({ status: 200 }));
      }).subscribe();
    });
  });

  it('should NOT attach X-Request-Id header to external CDN requests', async () => {
    const req = new HttpRequest(
      'GET',
      'https://cdn.jsdelivr.net/gh/akabab/superhero-api/ironman.jpg'
    );

    await new Promise<void>((resolve) => {
      correlationInterceptor(req, (reqTransformed) => {
        expect(reqTransformed.headers.has('X-Request-Id')).toBe(false);
        resolve();
        return of(new HttpResponse({ status: 200 }));
      }).subscribe();
    });
  });

  it('should preserve existing X-Request-Id if already provided', async () => {
    const req = new HttpRequest('GET', '/api/gallery/nfl').clone({
      setHeaders: { 'X-Request-Id': 'custom-trace-123' }
    });

    await new Promise<void>((resolve) => {
      correlationInterceptor(req, (reqTransformed) => {
        expect(reqTransformed.headers.get('X-Request-Id')).toBe('custom-trace-123');
        resolve();
        return of(new HttpResponse({ status: 200 }));
      }).subscribe();
    });
  });
});
