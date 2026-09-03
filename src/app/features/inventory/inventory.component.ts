import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Product, StockStatus } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';

interface ProductFormValue {
  name: string;
  sku: string;
  category: string;
  sellingPrice: number;
  stockQuantity: number;
  minimumStock: number;
}

interface ProductDialogData {
  product?: Product;
}

@Component({
  selector: 'app-inventory',
  imports: [CurrencyPipe, MatButtonModule, MatCardModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <section class="page-heading">
      <div><span class="eyebrow">Products</span><h1>Inventory</h1><p>Manage products, pricing, and available stock.</p></div>
      <button mat-flat-button color="primary" (click)="openProductDialog()"><mat-icon>add</mat-icon>Add Product</button>
    </section>

    <mat-card class="inventory-card">
      <div class="card-toolbar">
        <div><h2>All Products</h2><span class="record-count">{{ filteredProducts().length }} products</span></div>
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search products</mat-label><mat-icon matPrefix>search</mat-icon>
          <input matInput placeholder="Name, SKU, or category" (input)="onSearch($event)" />
        </mat-form-field>
      </div>

      @if (filteredProducts().length > 0) {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th class="actions-heading">Actions</th></tr></thead>
            <tbody>
              @for (product of filteredProducts(); track product.id) {
                <tr>
                  <td class="product-name" data-label="Product">{{ product.name }}</td><td data-label="SKU">{{ product.sku }}</td><td data-label="Category">{{ product.category }}</td>
                  <td data-label="Price">{{ product.sellingPrice | currency:'INR':'symbol':'1.2-2' }}</td><td data-label="Stock">{{ product.stockQuantity }}</td>
                  <td data-label="Status"><span class="status" [class.status-low]="getStatus(product) === 'Low Stock'" [class.status-out]="getStatus(product) === 'Out of Stock'">{{ getStatus(product) }}</span></td>
                  <td class="actions" data-label="Actions"><button mat-icon-button aria-label="Edit product" matTooltip="Edit product" (click)="openProductDialog(product)"><mat-icon>edit</mat-icon></button><button mat-icon-button aria-label="Delete product" matTooltip="Delete product" (click)="deleteProduct(product)"><mat-icon>delete_outline</mat-icon></button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="empty-state"><mat-icon>inventory_2</mat-icon><strong>No products found</strong><span>Try a different search or add a new product.</span></div>
      }
    </mat-card>
  `,
  styles: `
    .inventory-card { margin-top: 28px; padding: 24px; border: 1px solid var(--border); box-shadow: none; }
    .card-toolbar { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; margin-bottom: 18px; } .record-count { display: block; margin-top: 6px; color: var(--muted); font-size: .82rem; }
    .search-field { width: min(100%, 320px); } .table-wrap { overflow: visible; } table { width: 100%; border-collapse: collapse; table-layout: fixed; } th { color: var(--muted); font-size: .72rem; font-weight: 700; letter-spacing: .05em; text-align: left; text-transform: uppercase; } th, td { padding: 15px 12px; border-bottom: 1px solid var(--border); overflow-wrap: anywhere; } th:first-child, td:first-child { padding-left: 0; } th:last-child, td:last-child { padding-right: 0; } td { color: var(--muted); font-size: .9rem; } .product-name { color: var(--ink); font-weight: 600; } .actions-heading, .actions { text-align: right; } .status { display: inline-flex; padding: 5px 9px; border-radius: 999px; color: var(--success); background: var(--accent-soft); font-size: .75rem; font-weight: 650; } .status-low { color: var(--warning); background: #fff0d9; } .status-out { color: #a33f3f; background: #fbe5e2; } .actions { min-width: 100px; } .actions button { color: var(--muted); } .actions button:last-child:hover { color: #a33f3f; } .empty-state { display: grid; place-items: center; gap: 8px; min-height: 240px; color: var(--muted); text-align: center; } .empty-state mat-icon { color: var(--accent); font-size: 32px; width: 32px; height: 32px; }
    @media (max-width: 620px) { .card-toolbar { flex-direction: column; } .search-field { width: 100%; } .table-wrap { overflow: visible; } table, tbody, tr, td { display: block; width: 100%; min-width: 0; } thead { display: none; } tr { margin-bottom: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); } td { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 8px 0; white-space: normal; text-align: right; } td::before { color: var(--muted); content: attr(data-label); font-size: .72rem; font-weight: 700; letter-spacing: .04em; text-align: left; text-transform: uppercase; } th:first-child, td:first-child, th:last-child, td:last-child { padding-left: 0; padding-right: 0; } .actions { justify-content: flex-end; } .actions::before { margin-right: auto; } }
  `,
})
export class InventoryComponent {
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly productService = inject(ProductService);
  private readonly searchTerm = signal('');
  protected readonly filteredProducts = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    return this.productService.products().filter((product) => !query || [product.name, product.sku, product.category].some((value) => value.toLowerCase().includes(query)));
  });

  protected onSearch(event: Event): void { this.searchTerm.set((event.target as HTMLInputElement).value); }
  protected getStatus(product: Product): StockStatus { return this.productService.getStatus(product); }

  protected openProductDialog(product?: Product): void {
    const dialogRef = this.dialog.open(ProductDialogComponent, { width: 'min(520px, calc(100vw - 32px))', data: { product } });
    dialogRef.afterClosed().subscribe((value: ProductFormValue | undefined) => {
      if (!value) return;
      if (this.productService.hasSku(value.sku, product?.id)) { this.snackBar.open('Product SKU already exists.', 'Dismiss', { duration: 3000 }); return; }
      if (product) { this.productService.updateProduct(product.id, value); this.snackBar.open('Product updated successfully.', 'Dismiss', { duration: 3000 }); }
      else { this.productService.addProduct(value); this.snackBar.open('Product added successfully.', 'Dismiss', { duration: 3000 }); }
    });
  }

  protected deleteProduct(product: Product): void {
    if (window.confirm(`Delete ${product.name}? This action cannot be undone.`)) {
      this.productService.deleteProduct(product.id);
      this.snackBar.open('Product deleted successfully.', 'Dismiss', { duration: 3000 });
    }
  }
}

@Component({
  selector: 'app-product-dialog',
  imports: [MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, ReactiveFormsModule],
  template: `
    <h2 mat-dialog-title>{{ data.product ? 'Edit Product' : 'Add Product' }}</h2>
    <mat-dialog-content><form [formGroup]="form" class="product-form">
      <mat-form-field appearance="outline"><mat-label>Product Name</mat-label><input matInput formControlName="name" />@if (form.controls.name.hasError('required')) { <mat-error>Product name is required.</mat-error> }</mat-form-field>
      <mat-form-field appearance="outline"><mat-label>SKU</mat-label><input matInput formControlName="sku" />@if (form.controls.sku.hasError('required')) { <mat-error>SKU is required.</mat-error> }</mat-form-field>
      <mat-form-field appearance="outline"><mat-label>Category</mat-label><mat-select formControlName="category">@for (category of categories; track category) { <mat-option [value]="category">{{ category }}</mat-option> }</mat-select>@if (form.controls.category.hasError('required')) { <mat-error>Category is required.</mat-error> }</mat-form-field>
      <div class="form-row"><mat-form-field appearance="outline"><mat-label>Selling Price</mat-label><input matInput type="number" min="0" formControlName="sellingPrice" />@if (form.controls.sellingPrice.hasError('min')) { <mat-error>Must be 0 or more.</mat-error> }</mat-form-field><mat-form-field appearance="outline"><mat-label>Stock Quantity</mat-label><input matInput type="number" min="0" step="1" formControlName="stockQuantity" />@if (form.controls.stockQuantity.hasError('min')) { <mat-error>Must be 0 or more.</mat-error> } @if (form.controls.stockQuantity.hasError('integer')) { <mat-error>Must be a whole number.</mat-error> }</mat-form-field></div>
      <mat-form-field appearance="outline"><mat-label>Minimum Stock Level</mat-label><input matInput type="number" min="0" step="1" formControlName="minimumStock" />@if (form.controls.minimumStock.hasError('min')) { <mat-error>Must be 0 or more.</mat-error> } @if (form.controls.minimumStock.hasError('integer')) { <mat-error>Must be a whole number.</mat-error> }</mat-form-field>
    </form></mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-button mat-dialog-close>Cancel</button><button mat-flat-button color="primary" (click)="save()">{{ data.product ? 'Save Changes' : 'Add Product' }}</button></mat-dialog-actions>
  `,
  styles: `.product-form { display: grid; gap: 4px; padding-top: 8px; } .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } mat-form-field { width: 100%; } @media (max-width: 480px) { .form-row { grid-template-columns: 1fr; gap: 4px; } }`,
})
export class ProductDialogComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ProductDialogComponent, ProductFormValue>);
  protected readonly data = inject<ProductDialogData>(MAT_DIALOG_DATA);
  protected readonly categories = ['Bakery', 'Beverages', 'Dairy', 'Groceries', 'Personal Care', 'Snacks'];
  protected readonly form = this.formBuilder.group({
    name: [this.data.product?.name ?? '', Validators.required], sku: [this.data.product?.sku ?? '', Validators.required], category: [this.data.product?.category ?? '', Validators.required],
    sellingPrice: [this.data.product?.sellingPrice ?? 0, [Validators.required, Validators.min(0)]], stockQuantity: [this.data.product?.stockQuantity ?? 0, [Validators.required, Validators.min(0)]], minimumStock: [this.data.product?.minimumStock ?? 0, [Validators.required, Validators.min(0)]],
  });

  protected save(): void {
    if (!Number.isInteger(this.form.controls.stockQuantity.value)) this.form.controls.stockQuantity.setErrors({ integer: true });
    if (!Number.isInteger(this.form.controls.minimumStock.value)) this.form.controls.minimumStock.setErrors({ integer: true });
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.dialogRef.close(this.form.getRawValue());
  }
}