import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { GlobalErrorHandler } from './global-error-handler';
import { AnalyticsService } from './analytics.service';
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('GlobalErrorHandler', () => {
  let handler: GlobalErrorHandler;
  let mockAnalytics: { logClientError: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockAnalytics = { logClientError: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        GlobalErrorHandler,
        { provide: AnalyticsService, useValue: mockAnalytics }
      ]
    });
    handler = TestBed.inject(GlobalErrorHandler);
  });

  it('should forward Error instances cleanly to AnalyticsService and console.error', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    handler.handleError(new Error('Circuit failure simulation'));

    expect(mockAnalytics.logClientError).toHaveBeenCalledWith(
      'Circuit failure simulation',
      expect.any(String)
    );
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });
});
