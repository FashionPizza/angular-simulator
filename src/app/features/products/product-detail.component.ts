import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { CartService } from './cart.service';
import { IProduct } from './interfaces/IProduct';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputNumberModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss',
})
export class ProductDetailComponent {

  private cartService = inject(CartService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  product = signal<IProduct | null>(this.route.snapshot.data['product'] ?? null);
  quantity = signal(1);

  addToCart(): void {
    const product = this.product();
    if (!product) {
      return;
    }

    this.cartService.addProduct(product, this.quantity());
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

}