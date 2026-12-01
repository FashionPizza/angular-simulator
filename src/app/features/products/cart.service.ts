import { EMPTY, Observable, Subject } from 'rxjs';
import { catchError, concatMap, tap } from 'rxjs';
import { Injectable, computed, inject, signal } from '@angular/core';
import { LoaderService } from '../../loader.service';
import { MessageService } from '../../message.service';
import { ICart, ICartItem, ICartProductInput } from './interfaces/ICart';
import { IProduct } from './interfaces/IProduct';
import { CartApiService } from './cart-api.service';

const TAX_RATE = 0.2;
const CART_USER_ID = 1;

@Injectable({
  providedIn: 'root',
})
export class CartService {

  readonly items = signal<ICartItem[]>([]);

  readonly itemsCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.price * item.quantity, 0));
  readonly tax = computed(() => this.subtotal() * TAX_RATE);
  readonly total = computed(() => this.subtotal() + this.tax());

  private cartId = signal<number | null>(null);
  private syncQueue$ = new Subject<void>();

  private cartApiService = inject(CartApiService);
  private loaderService = inject(LoaderService);
  private messageService = inject(MessageService);

  constructor() {
    this.syncQueue$.pipe(concatMap(() => this.performSync()))
      .subscribe();
  }

  loadCart(): void {
    this.loaderService.showLoader();
    this.cartApiService.getUserCarts(CART_USER_ID).subscribe({
      next: (response) => this.applyCart(response.carts[0] ?? null),
      error: () => this.messageService.showError('Не удалось загрузить корзину'),
      complete: () => this.loaderService.hideLoader(),
    });
  }

  addProduct(product: IProduct, quantity = 1): void {
    this.items.update((items) => {
      const exists = items.some((item) => item.id === product.id);
      if (exists) {
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }

      return [
        ...items,
        { id: product.id, title: product.title, price: product.price, quantity, thumbnail: product.thumbnail },
      ];
    });

    this.messageService.showSuccess('Товар добавлен в корзину');
    this.syncWithServer();
  }

  updateQuantity(id: number, quantity: number): void {
    this.items.update((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item)),
    );
    this.syncWithServer();
  }

  removeItem(id: number): void {
    this.items.update((items) => items.filter((item) => item.id !== id));
    this.messageService.showSuccess('Товар удалён из корзины');
    this.syncWithServer();
  }

  deleteCart(): void {
    const cartId = this.cartId();

    if (cartId === null) {
      this.applyCart(null);
      return;
    }

    this.loaderService.showLoader();
    this.cartApiService.deleteCart(cartId).subscribe({
      next: () => {
        this.applyCart(null);
        this.messageService.showSuccess('Корзина удалена');
      },
      error: () => {
        // mock API может не сохранить корзину, локальное состояние сбрасываем в любом случае
        this.applyCart(null);
        this.messageService.showError('Не удалось удалить корзину на сервере');
      },
      complete: () => this.loaderService.hideLoader(),
    });
  }

  private applyCart(cart: ICart | null): void {
    this.cartId.set(cart?.id ?? null);
    this.items.set(
      cart
        ? cart.products.map((product) => ({
          id: product.id,
          title: product.title,
          price: product.price,
          quantity: product.quantity,
          thumbnail: product.thumbnail,
        }))
        : [],
    );
  }

  // HttpClient здесь не используется, весь обмен с сервером через CartApiService.
  // Локальное состояние обновляется сразу, а запрос подтверждает его на сервере:
  // без корзины создаём новую, с корзиной — полностью заменяем её состав (merge: false).
  private performSync(): Observable<ICart> {
    const products: ICartProductInput[] = this.items().map((item) => ({
      id: item.id,
      quantity: item.quantity,
    }));

    const cartId = this.cartId();

    const request$ =
      cartId === null
        ? this.cartApiService.createCart(CART_USER_ID, products)
        : this.cartApiService.updateCart(cartId, products);

    return request$.pipe(
      tap((cart) => this.cartId.set(cart.id)),
      catchError(() => {
        this.messageService.showError('Не удалось синхронизировать корзину');
        return EMPTY;
      }),
    );
  }

  private syncWithServer(): void {
    this.syncQueue$.next();
  }

}