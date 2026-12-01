import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ICart, ICartProductInput, ICartsResponse } from './interfaces/ICart';

const CARTS_URL = 'https://dummyjson.com/carts';

@Injectable({
  providedIn: 'root',
})
export class CartApiService {

  private http = inject(HttpClient);

  getUserCarts(userId: number): Observable<ICartsResponse> {
    return this.http.get<ICartsResponse>(`${ CARTS_URL }/user/${ userId }`);
  }

  createCart(userId: number, products: ICartProductInput[]): Observable<ICart> {
    return this.http.post<ICart>(`${ CARTS_URL }/add`, { userId, products });
  }

  updateCart(id: number, products: ICartProductInput[]): Observable<ICart> {
    return this.http.put<ICart>(`${ CARTS_URL }/${ id }`, { merge: false, products });
  }

  deleteCart(id: number): Observable<ICart> {
    return this.http.delete<ICart>(`${ CARTS_URL }/${ id }`);
  }

}