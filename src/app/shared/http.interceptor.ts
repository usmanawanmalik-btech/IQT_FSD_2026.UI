import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { UiStateService } from '../services/ui-state.service';

export const appHttpInterceptor: HttpInterceptorFn = (req, next) => {
  const uiState = inject(UiStateService);
  uiState.showLoader();

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let customMsg = 'An unexpected system error occurred.';
      if (error.status === 404) customMsg = 'Requested resource not found.';
      if (error.status === 500) customMsg = 'Internal server failure.';
      uiState.showError(customMsg);
      return throwError(() => error);
    }),
    finalize(() => uiState.hideLoader()),
  );
};
