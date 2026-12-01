import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { CartService } from './cart.service';
import { IProduct } from './interfaces/IProduct';
import { ProductSortField, ProductSortOrder } from './interfaces/IProduct';
import { ProductService } from './product.service';

interface IPageChangeEvent {
  first?: number;
  page?: number;
  rows?: number;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    PaginatorModule,
    SelectModule,
    SkeletonModule,
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent implements OnInit {

  readonly productService = inject(ProductService);
  private cartService = inject(CartService);
  private router = inject(Router);

  readonly sortFields: { label: string; value: ProductSortField }[] = [
    { label: 'Название', value: 'title' },
    { label: 'Цена', value: 'price' },
    { label: 'Рейтинг', value: 'rating' },
    { label: 'Наличие', value: 'stock' },
  ];

  readonly sortOrders: { label: string; value: ProductSortOrder }[] = [
    { label: 'По возрастанию', value: 'asc' },
    { label: 'По убыванию', value: 'desc' },
  ];

  readonly pageSizes = [10, 20, 30];

  readonly skeletons = [1, 2, 3, 4, 5, 6, 7, 8];

  ngOnInit(): void {
    this.productService.loadCategories();
  }

  onPageChange(event: IPageChangeEvent): void {
    this.productService.onPageChange((event.page ?? 0) + 1, event.rows ?? 10);
  }

  openProduct(product: IProduct): void {
    this.router.navigate(['/products', product.id]);
  }

  addToCart(product: IProduct, event: MouseEvent): void {
    event.stopPropagation();
    this.cartService.addProduct(product);
  }

  goToCart(): void {
    this.router.navigate(['/cart']);
  }

}