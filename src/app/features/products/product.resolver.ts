import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { LoaderService } from '../../loader.service';
import { MessageService } from '../../message.service';
import { IProduct } from './interfaces/IProduct';
import { ProductApiService } from './product-api.service';

export const productResolver: ResolveFn<IProduct | null> = (route) => {
  const productApiService = inject(ProductApiService);
  const loaderService = inject(LoaderService);
  const messageService = inject(MessageService);
  const router = inject(Router);

  const id = Number(route.paramMap.get('id'));

  loaderService.showLoader();

  return productApiService.getProductById(id).pipe(
    catchError(() => {
      messageService.showError('Не удалось загрузить продукт');
      router.navigate(['/products']);
      return of(null);
    }),
    finalize(() => loaderService.hideLoader()),
  );
};