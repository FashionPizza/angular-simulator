import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ICategory } from './interfaces/ICategory';
import { IProduct } from './interfaces/IProduct';
import { IProductQuery } from './interfaces/IProductQuery';
import { IProductResponse } from './interfaces/IProductResponse';

const PRODUCTS_URL = 'https://dummyjson.com/products';

@Injectable({
  providedIn: 'root',
})
export class ProductApiService {

  private http = inject(HttpClient);

  getProducts(query: IProductQuery): Observable<IProductResponse> {
    let params = new HttpParams()
      .set('limit', query.pageSize)
      .set('skip', query.skip)
      .set('sortBy', query.sortField)
      .set('order', query.sortOrder);

    if (query.search) {
      params = params.set('q', query.search);
    }

    const url = query.search
      ? `${ PRODUCTS_URL }/search`
      : query.category
        ? `${ PRODUCTS_URL }/category/${ query.category }`
        : PRODUCTS_URL;

    return this.http.get<IProductResponse>(url, { params });
  }

  getCategories(): Observable<ICategory[]> {
    return this.http.get<ICategory[]>(`${ PRODUCTS_URL }/categories`);
  }

  getProductById(id: number): Observable<IProduct> {
    return this.http.get<IProduct>(`${ PRODUCTS_URL }/${ id }`);
  }

}