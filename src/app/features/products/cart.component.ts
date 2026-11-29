import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { CartService } from './cart.service';
import { ICartItem } from './interfaces/ICart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss',
})
export class CartComponent implements OnInit {

  readonly cartService = inject(CartService);

  ngOnInit(): void {
    this.cartService.loadCart();
  }

  changeQuantity(item: ICartItem, quantity: number): void {
    this.cartService.updateQuantity(item.id, quantity);
  }

  removeItem(item: ICartItem): void {
    this.cartService.removeItem(item.id);
  }

  deleteCart(): void {
    this.cartService.deleteCart();
  }

}