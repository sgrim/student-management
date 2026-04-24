import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Ocurrió un error inesperado';
      if (error.error?.message) message = error.error.message;
      else if (error.status === 0) message = 'No se puede conectar con el servidor';
      else if (error.status === 404) message = 'Recurso no encontrado';
      else if (error.status === 409) message = error.error?.message ?? 'Conflicto de datos';
      else if (error.status === 400) message = 'Datos inválidos';
      return throwError(() => ({ ...error, userMessage: message }));
    })
  );
};
