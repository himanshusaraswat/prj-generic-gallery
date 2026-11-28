import { ApplicationConfig, ErrorHandler } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import {
  provideAnalytics,
  getAnalytics,
  ScreenTrackingService,
  UserTrackingService
} from '@angular/fire/analytics';
import { providePerformance, getPerformance } from '@angular/fire/performance';
import {
  provideAppCheck,
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  CustomProvider
} from '@angular/fire/app-check';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { environment } from '../environments/environment';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { appCheckInterceptor } from './core/interceptors/app-check.interceptor';
import { correlationInterceptor } from './core/interceptors/correlation.interceptor';
import { GlobalErrorHandler } from './core/services/global-error-handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withXhr(), withInterceptors([correlationInterceptor, appCheckInterceptor])),
    provideAnimationsAsync(),
    provideFirebaseApp(() => initializeApp(environment.firebaseConfig)),
    provideAuth(() => getAuth()),
    ...(environment.production && environment.analytics?.enabled
      ? [
          provideAnalytics(() => getAnalytics()),
          providePerformance(() => getPerformance()),
          ScreenTrackingService,
          UserTrackingService
        ]
      : []),
    ...(environment.appCheck?.enabled
      ? [
          provideAppCheck(() => {
            if (environment.production) {
              return initializeAppCheck(undefined, {
                provider: new ReCaptchaEnterpriseProvider(environment.appCheck.recaptchaSiteKey),
                isTokenAutoRefreshEnabled: environment.appCheck.isTokenAutoRefreshEnabled
              });
            } else {
              return initializeAppCheck(undefined, {
                provider: new CustomProvider({
                  getToken: () =>
                    Promise.resolve({
                      token: 'dev-debug-token',
                      expireTimeMillis: Date.now() + 3600000
                    })
                }),
                isTokenAutoRefreshEnabled: false
              });
            }
          })
        ]
      : []),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    { provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: { duration: 2500 } }
  ]
};
