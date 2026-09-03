import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BillItem } from '../../core/models/bill-item.model';
import { Bill } from '../../core/models/bill.model';
import { Product } from '../../core/models/product.model';
import { BillingService } from '../../core/services/billing.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-billing',
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSnackBarModule, MatTooltipModule, ReactiveFormsModule],
  template: `
    <section class="page-heading"><div><span class="eyebrow">Point of sale</span><h1>Billing</h1><p>Create a bill quickly from available inventory.</p></div><span class="draft-status"><mat-icon>edit_note</mat-icon>New bill</span></section>
    <div class="billing-grid">
      <mat-card class="section-card product-panel">
        <div class="panel-heading"><div><h2>Select products</h2><span class="record-count">{{ availableProducts().length }} available</span></div><mat-form-field appearance="outline" class="search-field"><mat-label>Search products</mat-label><mat-icon matPrefix>search</mat-icon><input matInput placeholder="Name, SKU, or category" (input)="onSearch($event)" /></mat-form-field></div>
        @if (availableProducts().length > 0) { <div class="product-grid">@for (product of availableProducts(); track product.id) { <button class="product-option" [class.selected-product]="selectedProduct()?.id === product.id" (click)="selectProduct(product)" (dblclick)="quickAdd(product)"><span>{{ product.name }}</span><small>{{ product.sku }} · {{ product.stockQuantity }} in stock</small><strong>{{ product.sellingPrice | currency:'INR':'symbol':'1.2-2' }}</strong></button> }</div> } @else { <div class="empty-state"><mat-icon>search_off</mat-icon><strong>No products found</strong><span>Try a different search.</span></div> }
        @if (selectedProduct(); as product) { <div class="selection-box"><div><strong>{{ product.name }}</strong><span>{{ product.sellingPrice | currency:'INR':'symbol':'1.2-2' }} · {{ product.stockQuantity }} available</span></div><form [formGroup]="form" (ngSubmit)="addToBill()" class="add-form"><mat-form-field appearance="outline"><mat-label>Quantity</mat-label><input matInput type="number" min="1" [max]="product.stockQuantity" step="1" formControlName="quantity" /></mat-form-field><button mat-flat-button color="primary" type="submit"><mat-icon>add_shopping_cart</mat-icon>Add</button></form></div> }
      </mat-card>

      <mat-card class="section-card cart-panel"><div class="panel-heading"><div><h2>Current bill</h2><span class="record-count">{{ cart().length }} line items</span></div>@if (cart().length) { <button mat-button class="clear-button" (click)="clearCart()">Clear</button> }</div>
        @if (cart().length) { <div class="cart-list">@for (item of cart(); track item.productId) { <div class="cart-item"><div class="item-info"><strong>{{ item.productName }}</strong><span>{{ item.price | currency:'INR':'symbol':'1.2-2' }} each</span></div><div class="quantity-control"><button mat-icon-button aria-label="Decrease quantity" (click)="changeQuantity(item, -1)"><mat-icon>remove</mat-icon></button><span>{{ item.quantity }}</span><button mat-icon-button aria-label="Increase quantity" (click)="changeQuantity(item, 1)"><mat-icon>add</mat-icon></button></div><strong class="item-total">{{ item.total | currency:'INR':'symbol':'1.2-2' }}</strong><button mat-icon-button aria-label="Remove item" matTooltip="Remove item" (click)="removeItem(item)"><mat-icon>close</mat-icon></button></div> }</div> } @else { <div class="empty-state cart-empty"><mat-icon>shopping_cart</mat-icon><strong>Your cart is empty</strong><span>Select a product to begin.</span></div> }
        <div class="totals"><mat-form-field appearance="outline"><mat-label>Customer</mat-label><input matInput placeholder="Walk-in Customer" [value]="customerName()" (input)="onCustomerChange($event)" /></mat-form-field><div><span>Subtotal</span><strong>{{ totals().subtotal | currency:'INR':'symbol':'1.2-2' }}</strong></div><div class="adjustment"><mat-form-field appearance="outline"><mat-label>Discount</mat-label><input matInput type="number" min="0" [value]="discount()" (input)="onDiscountChange($event)" /></mat-form-field><mat-form-field appearance="outline"><mat-label>GST %</mat-label><input matInput type="number" min="0" [value]="gstPercentage()" (input)="onGstChange($event)" /></mat-form-field></div><div><span>GST ({{ totals().gstPercentage }}%)</span><strong>{{ totals().gstAmount | currency:'INR':'symbol':'1.2-2' }}</strong></div><div class="grand-total"><span>Grand Total</span><strong>{{ totals().grandTotal | currency:'INR':'symbol':'1.2-2' }}</strong></div></div>
        <button mat-flat-button color="primary" class="generate-button" [disabled]="!cart().length" (click)="generateDraft()"><mat-icon>receipt_long</mat-icon>Generate Bill</button>
      </mat-card>
    </div>
    @if (draftBill(); as bill) { <mat-card #invoiceCard class="invoice-card" id="invoice" tabindex="-1"><div class="invoice-heading"><div><span class="eyebrow">Invoice preview</span><h2>SMARTSHOP</h2><p>Inventory &amp; Billing Management</p></div><div class="invoice-meta"><span><strong>Bill No:</strong> {{ bill.billNumber }}</span><span><strong>Date:</strong> {{ bill.date | date:'dd/MM/yyyy' }}</span><span><strong>Customer:</strong> {{ bill.customerName }}</span></div></div><table class="invoice-table"><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>@for (item of bill.items; track item.productId) { <tr><td>{{ item.productName }}</td><td>{{ item.quantity }}</td><td>{{ item.price | currency:'INR':'symbol':'1.2-2' }}</td><td>{{ item.total | currency:'INR':'symbol':'1.2-2' }}</td></tr> }</tbody></table><div class="invoice-totals"><span>Subtotal <strong>{{ bill.subtotal | currency:'INR':'symbol':'1.2-2' }}</strong></span><span>Discount <strong>{{ bill.discount | currency:'INR':'symbol':'1.2-2' }}</strong></span><span>GST ({{ bill.gstPercentage }}%) <strong>{{ bill.gstAmount | currency:'INR':'symbol':'1.2-2' }}</strong></span><span class="invoice-grand-total">Grand Total <strong>{{ bill.grandTotal | currency:'INR':'symbol':'1.2-2' }}</strong></span></div><p class="invoice-thanks">Thank you for shopping!</p><div class="invoice-actions"><button mat-stroked-button type="button" (click)="printInvoice()"><mat-icon>print</mat-icon>Print Bill</button><button mat-flat-button color="primary" type="button" (click)="completeSale()"><mat-icon>check_circle</mat-icon>Complete Sale</button></div></mat-card> }
  `,
  styles: `
    .billing-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 16px; margin-top: 28px; } .section-card, .invoice-card { min-height: 520px; padding: 24px; border: 1px solid var(--border); box-shadow: none; } .panel-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; } .record-count { display: block; margin-top: 6px; color: var(--muted); font-size: .82rem; } .search-field { width: min(100%, 250px); } .product-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 22px; } .product-option { display: grid; gap: 7px; padding: 15px; border: 1px solid var(--border); border-radius: 8px; color: var(--ink); background: var(--surface); text-align: left; cursor: pointer; } .product-option:hover, .selected-product { border-color: var(--accent); background: var(--accent-soft); } .product-option span { font-weight: 650; } .product-option small, .selection-box span, .item-info span { color: var(--muted); font-size: .75rem; } .product-option strong { color: var(--accent); } .selection-box { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border); } .selection-box > div, .item-info { display: grid; gap: 5px; } .add-form { display: flex; align-items: center; gap: 8px; } .add-form mat-form-field { width: 105px; } .draft-status { display: flex; align-items: center; gap: 6px; color: var(--muted); } .draft-status mat-icon { color: var(--accent); } .clear-button { color: #a33f3f; } .cart-list { display: grid; margin-top: 22px; } .cart-item { display: grid; grid-template-columns: 1fr auto auto auto; align-items: center; gap: 8px; padding: 13px 0; border-bottom: 1px solid var(--border); } .quantity-control { display: flex; align-items: center; gap: 2px; } .quantity-control span { min-width: 22px; text-align: center; } .quantity-control button { width: 30px; height: 30px; padding: 3px; } .quantity-control mat-icon { font-size: 18px; } .item-total { min-width: 72px; text-align: right; } .totals { display: grid; gap: 12px; margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--border); } .totals > div:not(.adjustment) { display: flex; justify-content: space-between; color: var(--muted); font-size: .9rem; } .totals strong { color: var(--ink); } .adjustment { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .adjustment mat-form-field { width: 100%; } .grand-total { margin-top: 4px; padding-top: 14px; border-top: 1px solid var(--border); color: var(--ink) !important; font-size: 1.05rem !important; } .grand-total strong { color: var(--accent); font-size: 1.25rem; } .generate-button { width: 100%; margin-top: 20px; } .empty-state { display: grid; place-items: center; gap: 8px; min-height: 220px; color: var(--muted); text-align: center; } .empty-state mat-icon { color: var(--accent); font-size: 32px; width: 32px; height: 32px; } .cart-empty { min-height: 255px; }
    .invoice-card { min-height: auto; margin-top: 16px; } .invoice-heading { display: flex; justify-content: space-between; gap: 20px; padding-bottom: 24px; border-bottom: 2px solid var(--ink); } .invoice-heading h2 { margin-top: 8px; font-size: 1.35rem; letter-spacing: .06em; } .invoice-heading p { margin-top: 4px; color: var(--muted); font-size: .8rem; } .invoice-meta { display: grid; align-content: end; gap: 5px; color: var(--muted); font-size: .82rem; text-align: right; } .invoice-meta strong { color: var(--ink); } .invoice-table { width: 100%; margin-top: 20px; border-collapse: collapse; } .invoice-table th, .invoice-table td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; } .invoice-table th { color: var(--muted); font-size: .72rem; text-transform: uppercase; } .invoice-table th:not(:first-child), .invoice-table td:not(:first-child) { text-align: right; } .invoice-totals { display: grid; gap: 8px; max-width: 300px; margin: 20px 0 0 auto; color: var(--muted); font-size: .88rem; } .invoice-totals span { display: flex; justify-content: space-between; gap: 24px; } .invoice-totals strong { color: var(--ink); } .invoice-grand-total { margin-top: 4px; padding-top: 10px; border-top: 1px solid var(--ink); color: var(--ink) !important; font-size: 1rem; } .invoice-grand-total strong { color: var(--accent); font-size: 1.15rem; } .invoice-thanks { margin-top: 28px; color: var(--muted); text-align: center; } .invoice-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }
    @media (max-width: 1000px) { .billing-grid { grid-template-columns: 1fr; } .cart-panel { min-height: auto; } } @media (max-width: 620px) { .panel-heading, .selection-box, .invoice-heading { align-items: stretch; flex-direction: column; } .search-field { width: 100%; } .product-grid { grid-template-columns: 1fr; } .add-form { justify-content: space-between; } .add-form mat-form-field { flex: 1; } .cart-item { grid-template-columns: 1fr auto; } .item-total { text-align: left; } .invoice-meta { text-align: left; } .invoice-actions { flex-direction: column; } }
    .invoice-card { min-height: auto; margin-top: 16px; } .invoice-heading { display: flex; justify-content: space-between; gap: 20px; padding-bottom: 24px; border-bottom: 2px solid var(--ink); } .invoice-heading h2 { margin-top: 8px; font-size: 1.35rem; letter-spacing: .06em; } .invoice-heading p { margin-top: 4px; color: var(--muted); font-size: .8rem; } .invoice-meta { display: grid; align-content: end; gap: 5px; color: var(--muted); font-size: .82rem; text-align: right; } .invoice-meta strong { color: var(--ink); } .invoice-table { width: 100%; margin-top: 20px; border-collapse: collapse; } .invoice-table th, .invoice-table td { padding: 10px 8px; border-bottom: 1px solid var(--border); text-align: left; } .invoice-table th { color: var(--muted); font-size: .72rem; text-transform: uppercase; } .invoice-table th:not(:first-child), .invoice-table td:not(:first-child) { text-align: right; } .invoice-totals { display: grid; gap: 8px; max-width: 300px; margin: 20px 0 0 auto; color: var(--muted); font-size: .88rem; } .invoice-totals span { display: flex; justify-content: space-between; gap: 24px; } .invoice-totals strong { color: var(--ink); } .invoice-grand-total { margin-top: 4px; padding-top: 10px; border-top: 1px solid var(--ink); color: var(--ink) !important; font-size: 1rem; } .invoice-grand-total strong { color: var(--accent); font-size: 1.15rem; } .invoice-thanks { margin-top: 28px; color: var(--muted); text-align: center; } .invoice-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 24px; }
    @media (max-width: 1000px) { .billing-grid { grid-template-columns: 1fr; } .cart-panel { min-height: auto; } } @media (max-width: 620px) { .panel-heading, .selection-box, .invoice-heading { align-items: stretch; flex-direction: column; } .search-field { width: 100%; } .product-grid { grid-template-columns: 1fr; } .add-form { justify-content: space-between; } .add-form mat-form-field { flex: 1; } .cart-item { grid-template-columns: 1fr auto; } .item-total { text-align: left; } .invoice-meta { text-align: left; } .invoice-actions { flex-direction: column; } }
    @media print { .invoice-actions { display: none; } .invoice-card { margin: 0; border: 0; padding: 0; } }
  `,
})
export class BillingComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly productService = inject(ProductService);
  private readonly billingService = inject(BillingService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly searchTerm = signal('');
  protected readonly selectedProduct = signal<Product | undefined>(undefined);
  protected readonly cart = signal<BillItem[]>([]);
  protected readonly discount = signal(0);
  protected readonly gstPercentage = signal(5);
  protected readonly form = this.formBuilder.group({ quantity: [1, [Validators.required, Validators.min(1)]] });
  protected readonly customerName = signal('');
  protected readonly availableProducts = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.productService.products().filter((product) => product.stockQuantity > 0 && (!query || [product.name, product.sku, product.category].some((value) => value.toLowerCase().includes(query))));
  });
  protected readonly totals = computed(() => this.billingService.calculateTotals(this.cart(), this.discount(), this.gstPercentage()));
  protected readonly draftBill = signal<Bill | undefined>(undefined);
  @ViewChild('invoiceCard') private invoiceCard?: ElementRef<HTMLElement>;

  protected onSearch(event: Event): void { this.searchTerm.set((event.target as HTMLInputElement).value); }
  protected selectProduct(product: Product): void { this.selectedProduct.set(product); this.form.controls.quantity.setValue(1); }
  protected quickAdd(product: Product): void { this.selectProduct(product); this.addToBill(); }

  protected addToBill(): void {
    const product = this.selectedProduct();
    const quantity = this.form.controls.quantity.value;
    if (!product || !Number.isInteger(quantity) || quantity <= 0) { this.snackBar.open('Please enter a valid whole quantity.', 'Dismiss', { duration: 3000 }); return; }
    const existing = this.cart().find((item) => item.productId === product.id);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > product.stockQuantity) { this.snackBar.open(`Only ${product.stockQuantity} ${product.name} available.`, 'Dismiss', { duration: 3000 }); return; }
    const nextItem: BillItem = { productId: product.id, productName: product.name, price: product.sellingPrice, quantity: nextQuantity, total: this.billingService.round(product.sellingPrice * nextQuantity) };
    this.cart.update((items) => existing ? items.map((item) => item.productId === product.id ? nextItem : item) : [...items, nextItem]);
    this.discardDraft();
    this.form.controls.quantity.setValue(1);
    this.snackBar.open('Product added to bill.', 'Dismiss', { duration: 2000 });
  }

  protected changeQuantity(item: BillItem, change: number): void {
    const product = this.productService.products().find((entry) => entry.id === item.productId);
    const nextQuantity = item.quantity + change;
    if (nextQuantity <= 0) { this.removeItem(item); return; }
    if (!product || nextQuantity > product.stockQuantity) { this.snackBar.open('Insufficient stock.', 'Dismiss', { duration: 3000 }); return; }
    this.cart.update((items) => items.map((entry) => entry.productId === item.productId ? { ...entry, quantity: nextQuantity, total: this.billingService.round(entry.price * nextQuantity) } : entry));
    this.discardDraft();
  }

  protected removeItem(item: BillItem): void { this.cart.update((items) => items.filter((entry) => entry.productId !== item.productId)); this.discardDraft(); }
  protected clearCart(): void { this.cart.set([]); this.discardDraft(); }
  protected onDiscountChange(event: Event): void { this.discount.set(Math.max(Number((event.target as HTMLInputElement).value) || 0, 0)); this.discardDraft(); }
  protected onGstChange(event: Event): void { this.gstPercentage.set(Math.max(Number((event.target as HTMLInputElement).value) || 0, 0)); this.discardDraft(); }
  protected onCustomerChange(event: Event): void { this.customerName.set((event.target as HTMLInputElement).value); this.discardDraft(); }
  protected discardDraft(): void { this.draftBill.set(undefined); }
  protected generateDraft(): void { if (!this.cart().length) return; this.draftBill.set(this.billingService.createDraftBill(this.cart(), this.customerName(), this.discount(), this.gstPercentage())); setTimeout(() => requestAnimationFrame(() => { const invoice = this.invoiceCard?.nativeElement ?? document.getElementById('invoice'); invoice?.scrollIntoView({ behavior: 'smooth', block: 'start' }); invoice?.focus({ preventScroll: true }); }), 0); this.snackBar.open('Bill generated. Review and print the invoice.', 'Dismiss', { duration: 3000 }); }
  protected printInvoice(): void { document.body.classList.add('printing-invoice'); window.addEventListener('afterprint', () => document.body.classList.remove('printing-invoice'), { once: true }); window.print(); }
  protected completeSale(): void { const bill = this.draftBill(); if (!bill) return; if (!this.billingService.completeSale(bill)) { this.snackBar.open('Sale could not be completed. Stock may have changed.', 'Dismiss', { duration: 3500 }); return; } this.cart.set([]); this.draftBill.set(undefined); this.selectedProduct.set(undefined); this.customerName.set(''); this.form.reset({ quantity: 1 }); this.snackBar.open('Sale completed successfully.', 'Dismiss', { duration: 3000 }); }
}