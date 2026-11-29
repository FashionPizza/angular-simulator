import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { EMPTY } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  map,
  switchMap,
  tap,
} from 'rxjs/operators';
import { MessageService } from '../../message.service';
import { ICategory } from './interfaces/ICategory';
import { IProduct, ProductSortField, ProductSortOrder } from './interfaces/IProduct';
import { IProductQuery } from './interfaces/IProductQuery';
import { ProductApiService } from './product-api.service';

const SEARCH_DEBOUNCE_MS = 300;

function isSameQuery(a: IProductQuery, b: IProductQuery): boolean {
  return (
    a.search === b.search &&
    a.category === b.category &&
    a.skip === b.skip &&
    a.pageSize === b.pageSize &&
    a.sortField === b.sortField &&
    a.sortOrder === b.sortOrder
  );
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {

  products = signal<IProduct[]>([]);
  search = signal('');
  selectedCategory = signal<string | null>(null);
  page = signal(1);
  pageSize = signal(10);
  sortField = signal<ProductSortField>('title');
  sortOrder = signal<ProductSortOrder>('asc');
  total = signal(0);
  loading = signal(true);
  categories = signal<ICategory[]>([]);

  skip = computed(() => (this.page() - 1) * this.pageSize());

  private productApiService = inject(ProductApiService);
  private messageService = inject(MessageService);

  private query = computed<IProductQuery>(() => ({
    search: this.search().trim(),
    category: this.selectedCategory(),
    skip: this.skip(),
    pageSize: this.pageSize(),
    sortField: this.sortField(),
    sortOrder: this.sortOrder(),
  }));

  constructor() {
    this.listenQueryChanges();
  }

  loadCategories(): void {
    if (this.categories().length) {
      return;
    }

    this.productApiService.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.messageService.showError('Не удалось загрузить категории'),
    });
  }

  setSearch(value: string): void {
    this.search.set(value);
    if (value.trim()) {
      this.selectedCategory.set(null);
    }
    this.page.set(1);
  }

  setCategory(category: string | null): void {
    this.selectedCategory.set(category);
    this.search.set('');
    this.page.set(1);
  }

  setSortField(field: ProductSortField): void {
    this.sortField.set(field);
    this.page.set(1);
  }

  setSortOrder(order: ProductSortOrder): void {
    this.sortOrder.set(order);
    this.page.set(1);
  }

  onPageChange(page: number, pageSize: number): void {
    this.page.set(page);
    this.pageSize.set(pageSize);
  }

  // Единый поток загрузки: любое изменение состояния (поиск, категория, сортировка,
  // пагинация) само приводит к запросу актуальных данных, ручной синхронизации нет.
  // toObservable связывает Signals с RxJS, debounceTime задерживает запрос при вводе
  // поиска, switchMap отменяет предыдущий запрос при вводе нового значения.
  private listenQueryChanges(): void {
    toObservable(this.query)
      .pipe(
        debounceTime(SEARCH_DEBOUNCE_MS),
        distinctUntilChanged(isSameQuery),
        tap(() => this.loading.set(true)),
        switchMap((query) =>
          this.productApiService.getProducts(query).pipe(
            map((response) => ({ query, response })),
            catchError(() => {
              this.messageService.showError('Не удалось загрузить продукты');
              return EMPTY;
            }),
            finalize(() => this.loading.set(false)),
          ),
        ),
      )
      .subscribe(({ query, response }) => {
        if (isSameQuery(this.query(), query)) {
          this.products.set(response.products);
          this.total.set(response.total);
        }
      });
  }

}