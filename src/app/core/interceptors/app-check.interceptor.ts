import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AppCheck, getToken } from '@angular/fire/app-check';
import { from } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { isFirstPartyApiUrl } from '../utils/api-url.util';

export const appCheckInterceptor: HttpInterceptorFn = (req, next) => {
  const appCheck = inject(AppCheck, { optional: true });

  if (!appCheck || !isFirstPartyApiUrl(req.url)) {
    return next(req);
  }

  return from(getToken(appCheck, /* forceRefresh */ false).catch(() => null)).pipe(
    switchMap((tokenResult) => {
      if (tokenResult?.token) {
        const cloned = req.clone({
          setHeaders: {
            'X-Firebase-AppCheck': tokenResult.token
          }
        });
        return next(cloned);
      }
      return next(req);
    }),
    catchError(() => next(req))
  );
};
